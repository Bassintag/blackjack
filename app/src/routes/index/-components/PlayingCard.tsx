import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { type Card, rankSymbols, suits } from "@/lib/card";
import { cn } from "@/lib/cn";

const cardVariants = cva(
  "flex shrink-0 flex-col justify-between border border-ink p-2 leading-none select-none [--free:calc(100cqh-4.5rem)] motion-reduce:animate-none",
  {
    variants: {
      size: {
        dealer:
          "h-[min(8.5rem,var(--free)*0.432)] w-[min(6rem,var(--free)*0.305)] text-[length:min(3.25rem,var(--free)*0.165)] desktop:h-[min(10rem,var(--free)*0.432)] desktop:w-[min(7rem,var(--free)*0.302)] desktop:text-[length:min(3.75rem,var(--free)*0.162)]",
        player:
          "h-[min(11.25rem,var(--free)*0.568)] w-[min(8rem,var(--free)*0.404)] text-[length:min(4rem,var(--free)*0.202)] desktop:h-[min(12.5rem,var(--free)*0.568)] desktop:w-[min(9rem,var(--free)*0.409)] desktop:text-[length:min(4.5rem,var(--free)*0.205)]",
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
  VariantProps<typeof cardVariants> & { card: Card }) {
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
