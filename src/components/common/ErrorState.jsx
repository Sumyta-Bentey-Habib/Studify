import React from "react";
import { AlertCircle, RotateCcw } from "lucide-react";
import Button from "./Button";

const ErrorState = ({
  title = "Unable to load content",
  description = "Please check your connection and try again.",
  onRetry,
  action,
  className = "",
}) => {
  return (
    <div
      role="alert"
      className={`rounded-xl border border-terracotta/25 bg-terracotta-soft/50 px-6 py-10 text-center ${className}`}
    >
      <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-terracotta-soft text-terracotta-hover">
        <AlertCircle size={22} aria-hidden="true" />
      </div>
      <h3 className="font-serif text-xl text-ink">{title}</h3>
      {description && (
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
          {description}
        </p>
      )}
      {(onRetry || action) && (
        <div className="mt-5 flex justify-center gap-3">
          {onRetry && (
            <Button variant="outline" size="sm" onClick={onRetry}>
              <RotateCcw size={14} aria-hidden="true" />
              Try again
            </Button>
          )}
          {action}
        </div>
      )}
    </div>
  );
};

export default ErrorState;
