import { type ComponentProps, type ReactNode, useEffect, useRef } from "react";
import { Button } from "@/components/Button";
import { EvList, type Evs } from "@/components/EvList";
import { cn } from "@/lib/cn";

export function Verdict({
  correct,
  sentence,
  situation,
  evs,
  onNext,
  overlay,
  className,
  children,
  ...props
}: ComponentProps<"div"> & {
  correct: boolean;
  sentence: ReactNode;
  situation: ReactNode;
  evs: Evs;
  onNext: () => void;
  overlay?: boolean;
}) {
  const nextButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    nextButton.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div
      role="status"
      className={cn(
        "inset-0 flex animate-rise flex-col gap-4 overflow-x-hidden overflow-y-auto px-4 pt-8 pb-4 text-white motion-reduce:animate-none desktop:px-6",
        correct ? "bg-green" : "bg-red",
        overlay ? "fixed z-10 desktop:absolute" : "absolute",
        className,
      )}
      {...props}
    >
      <div className="animate-slam text-verdict font-black tracking-tighter motion-reduce:animate-none">
        {correct ? "Yes." : "No."}
      </div>
      <div className="text-4xl font-black">{sentence}</div>
      <div>{situation}</div>
      {children}
      <div className="mt-auto">
        <div className="pb-2 text-xs font-bold">
          Expected value per unit bet
        </div>
        <EvList evs={evs} />
      </div>
      <Button
        variant="plain"
        size="block"
        ref={nextButton}
        onClick={onNext}
        className={cn(
          "h-18 shrink-0 justify-center bg-white text-4xl",
          correct ? "text-green" : "text-red",
        )}
      >
        Next hand
      </Button>
    </div>
  );
}
