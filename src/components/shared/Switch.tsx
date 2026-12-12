"use client";

import { cn } from "@/lib/utils";

// Small segmented control
const Switch = ({ value, onChange, options, label }: { value: string; onChange: (value: string) => void; options: { value: string; label: string }[]; label: string }) => {
  return (
    <div role="tablist" aria-label={label} className="inline-flex gap-0.5 rounded-full border border-border bg-card p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn("h-[30px] rounded-full px-3.5 text-[13px] font-bold transition-colors", value === o.value ? "bg-grad" : "text-muted-foreground hover:text-foreground")}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
};

export default Switch;
