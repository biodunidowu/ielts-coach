"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

// Animated skill ring — the IELTS answer to Uxcel's skill radar.
export function SkillRing({
  value,
  max = 9,
  size = 120,
  stroke = 11,
  track = "rgba(20,19,26,0.08)",
  bar = "var(--brand)",
  children,
  className,
}: {
  value: number | null;
  max?: number;
  size?: number;
  stroke?: number;
  track?: string;
  bar?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const frac = value === null ? 0 : Math.min(1, Math.max(0, value / max));

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={bar}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          whileInView={{ strokeDashoffset: c * (1 - frac) }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}
