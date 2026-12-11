use std::{hash::Hash, ops::RangeInclusive};

use ahash::AHashMap;

use crate::{
    card::{Card, Rank},
    game::GameState,
    hand::Hand,
    rules::{BlackjackPayout, Rules, SurrenderType},
    shoe::Shoe,
};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum PlayerAction {
    Hit,
    Stand,
    DoubleOrHit,
    DoubleOrStand,
    Split,
    Surrender,
}

#[derive(Clone, Copy)]
pub struct RoundEvs {
    pub hit: f64,
    pub stand: f64,
    pub double: f64,
    pub surrender: Option<f64>,
    pub split: Option<f64>,
}

impl RoundEvs {
    pub fn best(&self) -> (PlayerAction, f64) {
        let mut best_action = PlayerAction::Stand;
        let mut best_value = self.stand;

        if self.hit > best_value {
            best_value = self.hit;
            best_action = PlayerAction::Hit;
        }

        if self.double > best_value {
            best_value = self.double;
            if best_action == PlayerAction::Stand {
                best_action = PlayerAction::DoubleOrStand;
            } else {
                best_action = PlayerAction::DoubleOrHit;
            }
        }

        if let Some(split_val) = self.split {
            if split_val > best_value {
                best_value = split_val;
                best_action = PlayerAction::Split;
            }
        }

        if let Some(surrender_val) = self.surrender {
            if surrender_val > best_value {
                best_value = surrender_val;
                best_action = PlayerAction::Surrender;
            }
        }

        (best_action, best_value)
    }
}

#[derive(Clone, Copy, Default)]
pub struct DealerOdds {
    totals: [f64; 5],
    bust: f64,
    natural: f64,
}

impl DealerOdds {
    fn finished(rules: &Rules, hand: &Hand) -> Option<Self> {
        if hand.is_blackjack() {
            return Some(Self {
                natural: 1.0,
                ..Default::default()
            });
        } else if hand.is_bust() {
            return Some(Self {
                bust: 1.0,
                ..Default::default()
            });
        } else if rules.dealer_must_stand(hand) {
            let mut odds = DealerOdds::default();
            odds.totals[(hand.value() - 17) as usize] = 1.0;
            return Some(odds);
        } else {
            return None;
        }
    }

    fn add_weighted(&mut self, other: &Self, weight: f64) {
        for (total, other_total) in self.totals.iter_mut().zip(other.totals) {
            *total += weight * other_total;
        }
        self.bust += weight * other.bust;
        self.natural += weight * other.natural;
    }

    fn without_natural(mut self) -> Self {
        let remaining = 1.0 - self.natural;
        for total in self.totals.iter_mut() {
            *total /= remaining;
        }
        self.bust /= remaining;
        self.natural = 0.0;
        self
    }

    fn stand_ev(&self, value: u8) -> f64 {
        let mut ev = self.bust - self.natural;
        for (total, probability) in (17..=21).zip(self.totals) {
            if value > total {
                ev += probability;
            } else if value < total {
                ev -= probability;
            }
        }
        ev
    }

    fn dealer_odds<S: Shoe + Clone + Eq + Hash>(
        rules: &Rules,
        hand: Hand,
        shoe: &mut S,
        cache: &mut AHashMap<(Hand, S), DealerOdds>,
    ) -> DealerOdds {
        if let Some(odds) = DealerOdds::finished(rules, &hand) {
            return odds;
        }

        let key = (hand, shoe.clone());
        if let Some(cached) = cache.get(&key) {
            return *cached;
        }

        let mut odds = DealerOdds::default();
        for (card, probability) in shoe.get_draws() {
            if probability == 0.0 {
                continue;
            }
            let mut next = hand;
            next.add_card(&card);
            shoe.remove_card(&card);
            let next_odds = Self::dealer_odds(rules, next, shoe, cache);
            shoe.add_card(&card);
            odds.add_weighted(&next_odds, probability);
        }
        cache.insert(key, odds);
        odds
    }
}

#[derive(Clone, PartialEq, Eq, Hash)]
struct DrawKey<S> {
    value: u8,
    soft: bool,
    upcard: Card,
    shoe: S,
}

impl<S: Shoe + Clone> From<&GameState<S>> for DrawKey<S> {
    fn from(state: &GameState<S>) -> Self {
        Self {
            value: state.player_hand.value(),
            soft: state.player_hand.is_soft(),
            upcard: state.dealer_upcard,
            shoe: state.shoe.clone(),
        }
    }
}
pub struct StrategyGenerator<S: Shoe> {
    rules: Rules,
    shoe: S,
    hit_cache: AHashMap<DrawKey<S>, f64>,
    double_cache: AHashMap<DrawKey<S>, f64>,
    split_cache: AHashMap<DrawKey<S>, f64>,
    dealer_cache: AHashMap<(Hand, S), DealerOdds>,
    dealer_odds_cache: AHashMap<(Card, S), DealerOdds>,
}

impl<S: Shoe + Clone + Eq + Hash> StrategyGenerator<S> {
    pub fn new(rules: Rules, shoe: S) -> Self {
        Self {
            rules,
            shoe,
            hit_cache: AHashMap::new(),
            double_cache: AHashMap::new(),
            split_cache: AHashMap::new(),
            dealer_cache: AHashMap::new(),
            dealer_odds_cache: AHashMap::new(),
        }
    }

    pub fn get_dealer_odds(&mut self, state: &mut GameState<S>) -> DealerOdds {
        let key = (state.dealer_upcard, state.shoe.clone());
        if let Some(cached) = self.dealer_odds_cache.get(&key) {
            return *cached;
        }

        let mut hand = Hand::new();
        hand.add_card(&state.dealer_upcard);
        self.dealer_cache.clear();
        let mut odds =
            DealerOdds::dealer_odds(&self.rules, hand, &mut state.shoe, &mut self.dealer_cache);
        if self.dealer_peeks(&state.dealer_upcard) {
            odds = odds.without_natural();
        }
        self.dealer_odds_cache.insert(key, odds);
        odds
    }

    fn dealer_peeks(&self, upcard: &Card) -> bool {
        self.rules.dealer_peek && upcard.rank.value() >= 10
    }

    fn dealer_natural_probability(&self, state: &mut GameState<S>) -> f64 {
        let mut hand = Hand::new();
        hand.add_card(&state.dealer_upcard);

        let mut natural = 0.0;
        let mut total_weight = 0.0;
        for (card, draw_weight) in state.shoe.get_draws() {
            hand.add_card(&card);
            if hand.is_blackjack() {
                natural += draw_weight;
            }
            total_weight += draw_weight;
            hand.remove_card(&card);
        }

        natural / total_weight
    }

    pub fn expected_value_stand(&mut self, state: &mut GameState<S>) -> f64 {
        let ev = if state.player_hand.is_bust() {
            -1.0
        } else {
            let odds = self.get_dealer_odds(state);
            if state.player_hand.is_blackjack() {
                let payout = match self.rules.blackjack_payout {
                    BlackjackPayout::Ratio3to2 => 1.5,
                    BlackjackPayout::Ratio6to5 => 1.2,
                };
                payout * (1.0 - odds.natural)
            } else {
                odds.stand_ev(state.player_hand.value())
            }
        };

        ev
    }

    pub fn expected_value_hit(&mut self, state: &mut GameState<S>, branch_weight: f64) -> f64 {
        let key = DrawKey::from(&*state);
        if let Some(item) = self.hit_cache.get(&key) {
            return *item;
        }
        let mut total_ev = 0.0;
        let mut total_weight = 0.0;

        for (card, draw_weight) in state.shoe.get_draws() {
            let weight = branch_weight * draw_weight;
            state.player_hand.add_card(&card);
            let ev = if state.player_hand.is_bust() {
                -1.0
            } else {
                state.shoe.remove_card(&card);
                let ev = if state.player_hand.value() == 21 {
                    self.expected_value_stand(state)
                } else {
                    let ev_hit = self.expected_value_hit(state, weight);
                    let ev_stand = self.expected_value_stand(state);
                    f64::max(ev_hit, ev_stand)
                };
                state.shoe.add_card(&card);
                ev
            };
            state.player_hand.remove_card(&card);

            total_ev += ev * draw_weight;
            total_weight += draw_weight;
        }

        let ev = total_ev / total_weight;
        self.hit_cache.insert(key, ev);
        ev
    }

    pub fn expected_value_double(&mut self, state: &mut GameState<S>) -> f64 {
        let key = DrawKey::from(&*state);
        if let Some(item) = self.double_cache.get(&key) {
            return *item;
        }

        let mut total_ev = 0.0;
        let mut total_weight = 0.0;

        for (card, draw_weight) in state.shoe.get_draws() {
            state.player_hand.add_card(&card);
            state.shoe.remove_card(&card);
            let ev = self.expected_value_stand(state) * 2.0;
            state.shoe.add_card(&card);
            state.player_hand.remove_card(&card);

            total_ev += draw_weight * ev;
            total_weight += draw_weight;
        }

        let ev = total_ev / total_weight;
        self.double_cache.insert(key, ev);
        ev
    }

    pub fn expected_value_split(&mut self, state: &mut GameState<S>, branch_weight: f64) -> f64 {
        let key = DrawKey::from(&*state);
        if let Some(item) = self.split_cache.get(&key) {
            return *item;
        }

        let mut total_ev = 0.0;
        let mut total_weight = 0.0;

        state.player_hand.split();
        for (card, draw_weight) in state.shoe.get_draws() {
            let weight = branch_weight * draw_weight;
            let initial_value = state.player_hand.value();
            state.player_hand.add_card(&card);
            state.shoe.remove_card(&card);
            let mut ev = f64::max(
                self.expected_value_hit(state, weight),
                self.expected_value_stand(state),
            );
            if self.rules.double_after_split_allowed {
                ev = ev.max(self.expected_value_double(state))
            }
            if card.rank.value() == initial_value
                && state.player_hand.splits() < self.rules.max_splits
            {
                ev = ev.max(self.expected_value_split(state, weight))
            }
            state.shoe.add_card(&card);
            state.player_hand.remove_card(&card);

            total_ev += draw_weight * ev * 2.0;
            total_weight += draw_weight;
        }
        state.player_hand.unsplit();

        let ev = total_ev / total_weight;
        self.split_cache.insert(key, ev);
        ev
    }

    pub fn expected_value_surrender(&mut self, state: &mut GameState<S>) -> f64 {
        match self.rules.surrender {
            SurrenderType::Early => -0.5,
            SurrenderType::Late => {
                let mut hand = Hand::new();
                hand.add_card(&state.dealer_upcard);

                let mut total_ev = 0.0;
                let mut total_weight = 0.0;

                for (card, draw_weight) in state.shoe.get_draws() {
                    hand.add_card(&card);

                    let ev = if hand.is_blackjack() { -1.0 } else { -0.5 };
                    total_ev += draw_weight * ev;
                    total_weight += draw_weight;

                    hand.remove_card(&card);
                }

                total_ev / total_weight
            }
            SurrenderType::None => unreachable!(),
        }
    }

    pub fn eval_round(
        &mut self,
        player_hand: Hand,
        dealer_upcard: Card,
        is_pair: bool,
    ) -> RoundEvs {
        let mut state = GameState {
            dealer_upcard,
            player_hand,
            shoe: self.shoe.clone(),
        };

        state.shoe.remove_card(&dealer_upcard);

        let peeks = self.dealer_peeks(&dealer_upcard);
        let natural = if peeks {
            self.dealer_natural_probability(&mut state)
        } else {
            0.0
        };
        let unconditional = |ev: f64| (1.0 - natural) * ev - natural;

        let hit = self.expected_value_hit(&mut state, 1.0);
        let double = self.expected_value_double(&mut state);
        let split = if is_pair {
            Some(self.expected_value_split(&mut state, 1.0))
        } else {
            None
        };
        let stand = self.expected_value_stand(&mut state);
        let surrender = if self.rules.surrender != SurrenderType::None {
            Some(self.expected_value_surrender(&mut state))
        } else {
            None
        };

        let evs = if peeks {
            RoundEvs {
                hit: unconditional(hit),
                stand: if state.player_hand.is_blackjack() {
                    (1.0 - natural) * stand
                } else {
                    unconditional(stand)
                },
                double: unconditional(double),
                surrender,
                split: split.map(unconditional),
            }
        } else {
            RoundEvs {
                hit,
                stand,
                double,
                surrender,
                split,
            }
        };

        state.shoe.add_card(&dealer_upcard);

        evs
    }

    pub fn hard_table(&mut self) -> StrategyTable {
        let mut table = StrategyTable::new(5, 21);

        for player_value in table.player_value_range() {
            for dealer_value in table.dealer_value_range() {
                let dealer_upcard = Card {
                    rank: Rank::from_value(dealer_value),
                };

                let player_hand = Hand::hard_from_value(player_value);

                let evs = self.eval_round(player_hand, dealer_upcard, false);
                let value = StrategyValue::from_evs(evs);

                table.set(player_value, dealer_value, value);
            }
        }

        table
    }

    pub fn soft_table(&mut self) -> StrategyTable {
        let mut table = StrategyTable::new(13, 21);

        for player_value in table.player_value_range() {
            for dealer_value in table.dealer_value_range() {
                let dealer_upcard = Card {
                    rank: Rank::from_value(dealer_value),
                };

                let player_hand = Hand::soft_from_value(player_value);

                let evs = self.eval_round(player_hand, dealer_upcard, false);
                let value = StrategyValue::from_evs(evs);

                table.set(player_value, dealer_value, value);
            }
        }

        table
    }

    pub fn pair_table(&mut self) -> StrategyTable {
        let mut table = StrategyTable::new(2, 11);

        for player_value in table.player_value_range() {
            for dealer_value in table.dealer_value_range() {
                let dealer_upcard = Card {
                    rank: Rank::from_value(dealer_value),
                };

                let player_hand = Hand::pair_from_single_value(player_value);

                let evs = self.eval_round(player_hand, dealer_upcard, true);
                let value = StrategyValue::from_evs(evs);

                table.set(player_value, dealer_value, value);
            }
        }

        table
    }
}

#[derive(Clone, Copy)]
pub struct StrategyValue {
    pub ev: f64,
    pub evs: RoundEvs,
    pub action: PlayerAction,
}

impl StrategyValue {
    fn from_evs(evs: RoundEvs) -> Self {
        let (action, ev) = evs.best();
        Self { action, ev, evs }
    }
}

pub struct StrategyTable {
    pub values: Vec<StrategyValue>,
    pub from: u8,
    pub to: u8,
}

impl StrategyTable {
    pub fn new(from: u8, to: u8) -> Self {
        let size = (to - from + 1) as usize * 10;
        Self {
            from,
            to,
            values: vec![
                StrategyValue {
                    action: PlayerAction::Hit,
                    ev: 0.0,
                    evs: RoundEvs {
                        hit: 0.0,
                        stand: 0.0,
                        double: 0.0,
                        surrender: None,
                        split: None,
                    }
                };
                size
            ],
        }
    }

    fn index(&self, player_value: u8, dealer_value: u8) -> usize {
        let x = (dealer_value - 2) as usize;
        let y = (player_value - self.from) as usize;
        return x + y * 10;
    }

    pub fn set(&mut self, player_value: u8, dealer_value: u8, value: StrategyValue) {
        let index = self.index(player_value, dealer_value);
        self.values[index] = value;
    }

    pub fn get(&self, player_value: u8, dealer_value: u8) -> &StrategyValue {
        let index = self.index(player_value, dealer_value);
        &self.values[index]
    }

    pub fn player_from(&self) -> u8 {
        return self.from;
    }

    pub fn player_to(&self) -> u8 {
        return self.to;
    }

    pub fn player_value_range(&self) -> RangeInclusive<u8> {
        self.from..=self.to
    }

    pub fn dealer_value_range(&self) -> RangeInclusive<u8> {
        2..=11
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::{rules::Soft17Rule, shoe::InfiniteShoe};

    const DRAWS: [(u8, f64); 10] = [
        (2, 1.0 / 13.0),
        (3, 1.0 / 13.0),
        (4, 1.0 / 13.0),
        (5, 1.0 / 13.0),
        (6, 1.0 / 13.0),
        (7, 1.0 / 13.0),
        (8, 1.0 / 13.0),
        (9, 1.0 / 13.0),
        (10, 4.0 / 13.0),
        (11, 1.0 / 13.0),
    ];
    const BUST: usize = 5;
    const NATURAL: usize = 6;

    fn draw(value: u8, soft_aces: u8, card: u8) -> (u8, u8) {
        let mut value = value + card;
        let mut soft_aces = soft_aces + u8::from(card == 11);
        while value > 21 && soft_aces > 0 {
            value -= 10;
            soft_aces -= 1;
        }
        (value, soft_aces)
    }

    fn dealer_outcomes(value: u8, soft_aces: u8, size: u8, weight: f64, outcomes: &mut [f64; 7]) {
        if size == 2 && value == 21 {
            outcomes[NATURAL] += weight;
        } else if value > 21 {
            outcomes[BUST] += weight;
        } else if value >= 17 {
            outcomes[(value - 17) as usize] += weight;
        } else {
            for (card, probability) in DRAWS {
                let (value, soft_aces) = draw(value, soft_aces, card);
                dealer_outcomes(value, soft_aces, size + 1, weight * probability, outcomes);
            }
        }
    }

    struct Reference {
        dealer: [f64; 7],
        natural: f64,
        hit: [[Option<f64>; 2]; 22],
    }

    impl Reference {
        fn new(upcard: u8, peek: bool) -> Self {
            let mut dealer = [0.0; 7];
            dealer_outcomes(upcard, u8::from(upcard == 11), 1, 1.0, &mut dealer);
            let mut natural = 0.0;
            if peek && upcard >= 10 {
                natural = dealer[NATURAL];
                for probability in dealer.iter_mut() {
                    *probability /= 1.0 - natural;
                }
                dealer[NATURAL] = 0.0;
            }
            Self {
                dealer,
                natural,
                hit: [[None; 2]; 22],
            }
        }

        fn overall(&self, ev: f64) -> f64 {
            (1.0 - self.natural) * ev - self.natural
        }

        fn stand(&self, value: u8, natural: bool) -> f64 {
            if value > 21 {
                return -1.0;
            }
            if natural {
                return 1.5 * (1.0 - self.dealer[NATURAL]);
            }
            let mut ev = self.dealer[BUST] - self.dealer[NATURAL];
            for total in 17..=21 {
                let probability = self.dealer[(total - 17) as usize];
                if value > total {
                    ev += probability;
                } else if value < total {
                    ev -= probability;
                }
            }
            ev
        }

        fn hit(&mut self, value: u8, soft_aces: u8) -> f64 {
            if let Some(ev) = self.hit[value as usize][soft_aces as usize] {
                return ev;
            }
            let mut ev = 0.0;
            for (card, probability) in DRAWS {
                let (next_value, next_soft_aces) = draw(value, soft_aces, card);
                ev += probability
                    * if next_value > 21 {
                        -1.0
                    } else if next_value == 21 {
                        self.stand(21, false)
                    } else {
                        f64::max(
                            self.hit(next_value, next_soft_aces),
                            self.stand(next_value, false),
                        )
                    };
            }
            self.hit[value as usize][soft_aces as usize] = Some(ev);
            ev
        }

        fn double(&self, value: u8, soft_aces: u8) -> f64 {
            DRAWS
                .iter()
                .map(|&(card, probability)| {
                    let (value, _) = draw(value, soft_aces, card);
                    probability * 2.0 * self.stand(value, false)
                })
                .sum()
        }
    }

    fn upcard(value: u8) -> Card {
        Card::from_rank(Rank::from_value(value))
    }

    fn check_table(
        label: &str,
        values: RangeInclusive<u8>,
        soft_aces: u8,
        hand: fn(u8) -> Hand,
        peek: bool,
    ) {
        let rules = Rules {
            dealer_peek: peek,
            ..Rules::default()
        };
        let mut generator = StrategyGenerator::new(rules, InfiniteShoe::new());
        let mut failures = Vec::new();

        for value in values {
            for dealer in 2..=11 {
                let mut reference = Reference::new(dealer, peek);
                let evs = generator.eval_round(hand(value), upcard(dealer), false);
                let natural = soft_aces > 0 && value == 21;
                let stand = if natural {
                    (1.0 - reference.natural) * reference.stand(value, true)
                } else {
                    reference.overall(reference.stand(value, false))
                };
                let hit = reference.hit(value, soft_aces);
                let double = reference.double(value, soft_aces);
                let checks = [
                    ("stand", evs.stand, stand),
                    ("hit", evs.hit, reference.overall(hit)),
                    ("double", evs.double, reference.overall(double)),
                ];

                for (action, actual, expected) in checks {
                    if (actual - expected).abs() > 1e-9 || actual.is_nan() {
                        failures.push(format!(
                            "{label} {value} vs {dealer} {action}: {actual:.6}, expected {expected:.6}"
                        ));
                    }
                }
            }
        }

        assert!(
            failures.is_empty(),
            "{} wrong values:\n{}",
            failures.len(),
            failures.join("\n")
        );
    }

    #[test]
    fn hard_hands_match_exact_values() {
        check_table("hard", 5..=21, 0, Hand::hard_from_value, true);
    }

    #[test]
    fn soft_hands_match_exact_values() {
        check_table("soft", 13..=21, 1, Hand::soft_from_value, true);
    }

    #[test]
    fn hard_hands_match_exact_values_without_peek() {
        check_table("hard", 5..=21, 0, Hand::hard_from_value, false);
    }

    #[test]
    fn soft_hands_match_exact_values_without_peek() {
        check_table("soft", 13..=21, 1, Hand::soft_from_value, false);
    }

    fn best_action(
        hand: Hand,
        dealer: u8,
        is_pair: bool,
        dealer_soft_17: Soft17Rule,
        dealer_peek: bool,
    ) -> PlayerAction {
        let rules = Rules {
            dealer_soft_17,
            dealer_peek,
            double_after_split_allowed: true,
            ..Rules::default()
        };
        let mut generator = StrategyGenerator::new(rules, InfiniteShoe::new());
        generator.eval_round(hand, upcard(dealer), is_pair).best().0
    }

    #[test]
    fn eights_are_split_against_ten_and_ace_with_peek() {
        for dealer in [10, 11] {
            let action = best_action(
                Hand::pair_from_single_value(8),
                dealer,
                true,
                Soft17Rule::Stand,
                true,
            );
            assert_eq!(action, PlayerAction::Split, "8,8 vs {dealer}");
        }
    }

    #[test]
    fn eights_are_not_split_against_ten_without_peek() {
        let action = best_action(
            Hand::pair_from_single_value(8),
            10,
            true,
            Soft17Rule::Stand,
            false,
        );
        assert_ne!(action, PlayerAction::Split);
    }

    #[test]
    fn eleven_is_doubled_against_ace_when_dealer_hits_soft_17() {
        let action = best_action(Hand::hard_from_value(11), 11, false, Soft17Rule::Hit, true);
        assert_eq!(action, PlayerAction::DoubleOrHit);
    }

    fn split_ev(pair: u8, blackjack_payout: BlackjackPayout) -> f64 {
        let rules = Rules {
            blackjack_payout,
            ..Rules::default()
        };
        let mut generator = StrategyGenerator::new(rules, InfiniteShoe::new());
        let evs = generator.eval_round(Hand::pair_from_single_value(pair), upcard(6), true);
        evs.split.unwrap()
    }

    fn assert_split_ignores_payout(pair: u8) {
        let paid_3_to_2 = split_ev(pair, BlackjackPayout::Ratio3to2);
        let paid_6_to_5 = split_ev(pair, BlackjackPayout::Ratio6to5);
        assert!(
            (paid_3_to_2 - paid_6_to_5).abs() < 1e-9,
            "split ev depends on the blackjack payout: {paid_3_to_2} with 3:2, {paid_6_to_5} with 6:5"
        );
    }

    #[test]
    fn split_tens_making_21_is_not_paid_as_blackjack() {
        assert_split_ignores_payout(10);
    }

    #[test]
    fn split_aces_making_21_is_not_paid_as_blackjack() {
        assert_split_ignores_payout(11);
    }
}
