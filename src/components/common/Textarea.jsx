import React, { useId } from "react";

const Textarea = ({
  label,
  id,
  hint,
  error,
  required = false,
  rows = 4,
  className = "",
  textareaClassName = "",
  ...props
}) => {
  const generatedId = useId();
  const controlId = id || generatedId;
  const hintId = hint ? `${controlId}-hint` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={controlId}
          className="mb-1.5 block text-sm font-medium text-ink"
        >
          {label}
          {required && (
            <span className="ml-1 text-terracotta" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {hint && (
        <p id={hintId} className="mb-1.5 text-xs text-ink-subtle">
          {hint}
        </p>
      )}
      <textarea
        id={controlId}
        rows={rows}
        required={required}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={describedBy}
        className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-base sm:text-sm text-ink placeholder:text-ink-subtle transition-colors disabled:bg-paper-subtle ${
          error
            ? "border-terracotta focus:border-terracotta"
            : "border-ink/20 focus:border-terracotta"
        } ${textareaClassName}`}
        {...props}
      />
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-medium text-terracotta-hover">
          {error}
        </p>
      )}
    </div>
  );
};

export default Textarea;
