"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

// Long bios get a "Read more"
const ExpandText = ({ text, className, limit = 600 }: { text: string; className?: string; limit?: number }) => {
  const [open, setOpen] = useState(false);
  const long = text.length > limit;

  return (
    <div className={className}>
      <p className="leading-relaxed whitespace-pre-line">{open || !long ? text : `${text.slice(0, limit).trimEnd()}…`}</p>
      {long && (
        <button type="button" onClick={() => setOpen(!open)} className={cn("mt-1.5 text-sm font-semibold text-link")}>
          {open ? "Show less" : "Read more"}
        </button>
      )}
    </div>
  );
};

export default ExpandText;
