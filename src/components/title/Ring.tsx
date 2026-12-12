import { cn } from "@/lib/utils";

// Circle rating like the old FilmFlow card
const Ring = ({ value, className, size = 40 }: { value: number; className?: string; size?: number }) => {
  const color = value >= 7 ? "#22c55e" : value >= 5 ? "#f59e0b" : "#ef4444";
  const dash = ((value / 10) * 88).toFixed(1);

  return (
    <span role="img" aria-label={value ? `Rated ${value.toFixed(1)} out of 10` : "Not rated yet"} className={cn("relative grid shrink-0 place-items-center", className)} style={{ width: size, height: size }}>
      <svg viewBox="0 0 36 36" className="absolute inset-0 size-full" aria-hidden="true">
        <circle cx="18" cy="18" r="16" fill="var(--ring-bg)" stroke="var(--ring-bg)" strokeWidth="4" />
        {value > 0 && <circle cx="18" cy="18" r="14" fill="none" stroke={color} strokeWidth="3.2" strokeLinecap="round" strokeDasharray={`${dash} 88`} transform="rotate(-90 18 18)" />}
      </svg>
      <b className="relative text-[11.5px] font-extrabold tabular-nums">{value ? value.toFixed(1) : "NR"}</b>
    </span>
  );
};

export default Ring;
