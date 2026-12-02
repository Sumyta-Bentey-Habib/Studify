import React from "react";

const SectionHeading = ({
  eyebrow,
  title,
  description,
  align = "left",
  theme = "light",
  className = "",
}) => {
  const isCentered = align === "center";
  const isDark = theme === "dark";

  return (
    <div
      className={`${
        isCentered ? "mx-auto max-w-2xl text-center" : "max-w-2xl text-left"
      } ${className}`}
    >
      {eyebrow && (
        <p
          className={`mb-3 text-xs font-semibold uppercase tracking-[0.18em] ${
            isDark ? "text-sand" : "text-terracotta"
          }`}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className={`font-serif text-3xl leading-[1.15] tracking-[-0.02em] sm:text-4xl ${
          isDark ? "text-paper" : "text-ink"
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`mt-4 text-base leading-relaxed sm:text-lg ${
            isDark ? "text-paper/80" : "text-ink-muted"
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
};

export default SectionHeading;
