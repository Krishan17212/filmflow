import TitleCard from "@/components/title/TitleCard";
import type { Item } from "@/lib/tmdb";

const Row = ({ title, sub, items, right }: { title: string; sub?: string; items: Item[]; right?: React.ReactNode }) => {
  if (!items.length) return null;

  return (
    <section className="mt-11">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="section-title">{title}</h2>
          {sub && <p className="text-[13.5px] text-muted-foreground">{sub}</p>}
        </div>
        {right}
      </div>
      <div className="row-track">
        {items.map((item) => (
          <TitleCard key={`${item.type}-${item.id}`} item={item} />
        ))}
      </div>
    </section>
  );
};

export default Row;
