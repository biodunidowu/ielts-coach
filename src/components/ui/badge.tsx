import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// Uxcel-style pills: category chips, timers, status tags.
const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap",
  {
    variants: {
      tone: {
        default: "bg-ink/5 text-ink/70",
        brand: "bg-brand text-white",
        lilac: "bg-lilac text-ink",
        sun: "bg-sun text-ink",
        peach: "bg-peach text-ink",
        sky: "bg-sky text-ink",
        mint: "bg-mint text-ink",
        rose: "bg-rose text-ink",
        ink: "bg-ink text-white",
        outline: "border border-ink/15 bg-white text-ink/70",
      },
    },
    defaultVariants: { tone: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
