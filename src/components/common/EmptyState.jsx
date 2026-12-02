import React from "react";
import { BookOpen } from "lucide-react";

const EmptyState = ({
  icon = BookOpen,
  title = "Nothing here yet",
  description,
  action,
  className = "",
}) => {
  const IconComponent = icon;
  return (
    <div
      className={`rounded-xl border border-ink/10 bg-white/80 px-6 py-12 text-center ${className}`}
    >
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-paper-subtle text-ink-muted">
        <IconComponent size={22} aria-hidden="true" />
      </div>
      <h3 className="font-serif text-xl text-ink">{title}</h3>
      {description && (
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
          {description}
        </p>
      )}
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
};

export default EmptyState;
