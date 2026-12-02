import React from "react";
import { Link } from "react-router-dom";

const VARIANT_CLASSES = {
  primary:
    "bg-terracotta text-white hover:bg-terracotta-hover border border-transparent shadow-xs",
  secondary:
    "bg-ink text-paper hover:bg-ink/90 border border-transparent",
  outline:
    "bg-transparent text-ink border border-ink/25 hover:border-ink hover:bg-ink/5",
  "outline-light":
    "bg-white/10 text-paper border border-paper/45 hover:bg-paper/20 backdrop-blur-xs",
  ghost:
    "bg-transparent text-ink-muted hover:text-ink hover:bg-ink/5 border border-transparent",
};

const SIZE_CLASSES = {
  sm: "px-4 py-2 text-xs font-medium min-h-9",
  md: "px-6 py-2.5 text-sm font-medium min-h-11",
  lg: "px-7 py-3.5 text-sm sm:text-base font-medium min-h-12",
};

const Button = ({
  children,
  to,
  href,
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  ...props
}) => {
  const classes = `inline-flex items-center justify-center gap-2 rounded-full transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
  } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
};

export default Button;
