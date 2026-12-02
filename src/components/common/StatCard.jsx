import React from "react";
import Card from "./Card";

const StatCard = ({ label, value, detail, icon }) => {
  const IconComponent = icon;
  return (
    <Card className="p-5 flex items-start justify-between gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-subtle">
          {label}
        </p>
        <p className="mt-2 font-serif text-3xl text-ink">{value}</p>
        {detail && <p className="mt-1 text-xs text-ink-muted">{detail}</p>}
      </div>
      {IconComponent && (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-paper text-terracotta border border-ink/10">
          <IconComponent size={18} aria-hidden="true" />
        </span>
      )}
    </Card>
  );
};

export default StatCard;
