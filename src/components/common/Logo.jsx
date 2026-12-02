import React from "react";
import logoMark from "../../assets/logo/logo-mark.png";
import { BRAND } from "../../utils/utils";

const Logo = ({ tone = "dark", className = "" }) => {
  const textTone = tone === "light" ? "text-paper" : "text-ink";
  const accentTone = tone === "light" ? "text-sand" : "text-terracotta";

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <img
        src={logoMark}
        alt=""
        width={32}
        height={32}
        className="h-8 w-8 rounded-lg object-contain"
      />
      <span className={`font-serif text-2xl tracking-tight ${textTone}`}>
        {BRAND.shortName.slice(0, 5)}
        <span className={accentTone}>{BRAND.shortName.slice(5)}</span>
      </span>
    </span>
  );
};

export default Logo;
