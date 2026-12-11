import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { type Card, rankSymbols, suits } from "@/lib/card";
import { cn } from "@/lib/cn";

const cardVariants = cva(
  "flex shrink-0 flex-col justify-between border border-ink p-2 select-none motion-reduce:animate-none",
  {
    variants: {
      size: {
        dealer:
          "h-34 w-24 text-card-sm desktop:h-40 desktop:w-28 desktop:text-card-md short:h-24 short:w-18 short:text-4xl",
        player:
          "h-45 w-32 text-card-lg desktop:h-50 desktop:w-36 desktop:text-card-xl short:h-34 short:w-24 short:text-card-sm",
      },
    },
    defaultVariants: { size: "player" },
  },
);

export function PlayingCard({
  card,
  size,
  className,
  ...props
}: Omit<ComponentProps<"div">, "children"> &
  VariantProps<typeof cardVariants> & { card?: Card }) {
  if (!card) {
    return (
      <div
        role="img"
        aria-label="Card back"
        className={cn(cardVariants({ size }), "bg-red", className)}
        {...props}
      />
    );
  }

  const suit = suits[card.suit];
  const rank = rankSymbols[card.rank];

  return (
    <div
      role="img"
      aria-label={`${rank} of ${suit.label}`}
      className={cn(
        cardVariants({ size }),
        "bg-white",
        suit.className,
        className,
      )}
      {...props}
    >
      <span className="font-black tracking-tighter">{rank}</span>
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className="size-[1em] self-end"
      >
        <path d={suit.path} />
      </svg>
    </div>
  );
}
