"use client";

import { useState } from "react";
import TitleCard from "@/components/title/TitleCard";
import Switch from "@/components/shared/Switch";
import type { Item } from "@/lib/tmdb";

// Row with a Today / This week style switch, both lists come from the server
const TabbedRow = ({ title, sub, tabs }: { title: string; sub?: string; tabs: { value: string; label: string; items: Item[] }[] }) => {
  const [tab, setTab] = useState(tabs[0].value);
  const items = tabs.find((t) => t.value === tab)?.items || [];

  return (
    <section className="mt-11">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="section-title">{title}</h2>
          {sub && <p className="text-[13.5px] text-muted-foreground">{sub}</p>}
        </div>
        <Switch value={tab} onChange={setTab} options={tabs.map(({ value, label }) => ({ value, label }))} label={title} />
      </div>
      <div className="row-track">
        {items.map((item, index) => (
          <TitleCard key={`${item.type}-${item.id}`} item={item} priority={index < 2} />
        ))}
      </div>
    </section>
  );
};

export default TabbedRow;
