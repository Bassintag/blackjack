import { PlayingCard } from "@/features/trainer/components/PlayingCard";
import { useTrainerState } from "@/features/trainer/hooks/useTrainerState";
import { TrainerButtons } from "../components/TrainerButtons";
import { TrainerStats } from "../components/TrainerStats";

const TrainerPage = () => {
  const { dealer, player } = useTrainerState();

  return (
    <div className="relative flex grow flex-col gap-3 p-3">
      <TrainerStats className="absolute top-2 right-3" />
      <div className="my-auto flex grow flex-col items-center justify-center gap-6">
        <div className="flex flex-col gap-1.5">
          <div className="text-center text-xl font-bold">Dealer</div>
          <PlayingCard value={dealer} />
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="text-center text-xl font-bold">Your hand</div>
          <div className="flex flex-row gap-3">
            {player.map((card, i) => (
              <PlayingCard key={i} value={card} />
            ))}
          </div>
        </div>
      </div>
      <TrainerButtons />
    </div>
  );
};

export const element = <TrainerPage />;
