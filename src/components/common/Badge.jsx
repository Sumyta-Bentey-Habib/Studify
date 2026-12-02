import React from "react";

const TONES = {
  neutral: "bg-paper-subtle text-ink-muted border-ink/10",
  terracotta: "bg-terracotta-soft text-terracotta-hover border-terracotta/25",
  sage: "bg-sage/65 text-ink border-sage-strong/25",
  sand: "bg-sand-soft text-ink border-sand",
  success: "bg-emerald-50 text-emerald-800 border-emerald-200",
  warning: "bg-amber-50 text-amber-800 border-amber-200",
  danger: "bg-red-50 text-red-800 border-red-200",
};

const Badge = ({ children, tone = "neutral", className = "" }) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium tracking-wide ${
        TONES[tone] || TONES.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
