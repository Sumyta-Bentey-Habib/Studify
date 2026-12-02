import React from "react";

const Card = ({ children, className = "", as = "div", ...props }) => {
  const Tag = as;
  return (
    <Tag
      className={`rounded-xl border border-ink/10 bg-white transition-colors duration-200 ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
};

export default Card;
