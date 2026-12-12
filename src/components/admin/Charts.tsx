import { formatDate } from "@/lib/utils";

interface Point {
  day: Date;
  value: number;
}

const W = 600;
const H = 190;
const PAD = 26;

const niceMax = (values: number[]) => {
  const max = Math.max(4, ...values);
  const step = Math.pow(10, Math.floor(Math.log10(max)));
  return Math.ceil(max / step) * step;
};

const Grid = ({ max }: { max: number }) => (
  <>
    {[0, 0.25, 0.5, 0.75, 1].map((f) => {
      const y = H - 20 - f * (H - 34);
      return (
        <g key={f}>
          <line x1={PAD} x2={W} y1={y} y2={y} stroke="var(--border)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <text x="0" y={y + 3} fill="var(--muted-foreground)" fontSize="10">
            {Math.round(max * f)}
          </text>
        </g>
      );
    })}
  </>
);

const Axis = ({ data }: { data: Point[] }) => (
  <>
    <text x={PAD} y={H - 4} fill="var(--muted-foreground)" fontSize="10">
      {formatDate(data[0].day, { month: "short", day: "numeric" })}
    </text>
    <text x={W} y={H - 4} fill="var(--muted-foreground)" fontSize="10" textAnchor="end">
      {formatDate(data[data.length - 1].day, { month: "short", day: "numeric" })}
    </text>
  </>
);

export const BarChart = ({ data, label }: { data: Point[]; label: string }) => {
  const max = niceMax(data.map((d) => d.value));
  const bw = (W - PAD) / data.length;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-2.5 h-[190px] w-full text-primary" role="img" aria-label={label}>
      <Grid max={max} />
      {data.map((d, i) => {
        const h = (d.value / max) * (H - 34);
        return (
          <rect key={i} x={PAD + i * bw + 2} y={H - 20 - h} width={Math.max(1, bw - 4)} height={h} rx="3" fill="currentColor" opacity={i === data.length - 1 ? 1 : 0.75}>
            <title>{`${formatDate(d.day, { month: "short", day: "numeric" })}: ${d.value}`}</title>
          </rect>
        );
      })}
      <Axis data={data} />
    </svg>
  );
};

export const LineChart = ({ data, label }: { data: Point[]; label: string }) => {
  const max = niceMax(data.map((d) => d.value));
  const pts = data.map((d, i) => [PAD + (i * (W - PAD)) / (data.length - 1), H - 20 - (d.value / max) * (H - 34)]);
  const path = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  const last = pts[pts.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-2.5 h-[190px] w-full text-accent" role="img" aria-label={label}>
      <Grid max={max} />
      <path d={`${path} L${W} ${H - 20} L${PAD} ${H - 20}Z`} fill="currentColor" opacity="0.14" />
      <path d={path} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx={last[0] - 2} cy={last[1]} r="4" fill="currentColor" />
      <Axis data={data} />
    </svg>
  );
};
