import React from "react";

const LoadingState = ({ label = "Loading content...", variant = "cards", count = 3 }) => {
  if (variant === "inline") {
    return (
      <div className="flex items-center justify-center gap-3 py-10 text-sm text-ink-muted" role="status">
        <span className="h-4 w-4 rounded-full border-2 border-ink/20 border-t-terracotta animate-spin" />
        <span>{label}</span>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label={label}>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="rounded-xl border border-ink/10 bg-white p-6 space-y-4"
        >
          <div className="h-4 w-24 rounded-full animate-shimmer" />
          <div className="h-6 w-3/4 rounded-md animate-shimmer" />
          <div className="space-y-2">
            <div className="h-4 w-full rounded-md animate-shimmer" />
            <div className="h-4 w-5/6 rounded-md animate-shimmer" />
          </div>
          <div className="pt-4 border-t border-ink/10 flex justify-between">
            <div className="h-4 w-20 rounded-md animate-shimmer" />
            <div className="h-4 w-16 rounded-md animate-shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
};

export default LoadingState;
