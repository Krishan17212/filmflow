import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Row from "@/components/home/Row";
import ExpandText from "@/components/shared/ExpandText";
import { Skeleton } from "@/components/ui/skeleton";
import { getPerson, img } from "@/lib/tmdb";
import { formatDate, initials } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/person/[id]">): Promise<Metadata> {
  const { id } = await params;
  const p = await getPerson(Number(id)).catch(() => null);
  return p ? { title: p.name, description: p.bio.slice(0, 160) } : { title: "Not found" };
}

const age = (from: string, to?: string | null) => {
  const a = new Date(from);
  const b = to ? new Date(to) : new Date();
  return b.getFullYear() - a.getFullYear() - (b < new Date(b.getFullYear(), a.getMonth(), a.getDate()) ? 1 : 0);
};

const PersonContent = async ({ params }: { params: PageProps<"/person/[id]">["params"] }) => {
  const { id } = await params;
  const p = Number.isInteger(Number(id)) ? await getPerson(Number(id)) : null;
  if (!p) notFound();

  const facts = [
    { label: "Known for", value: p.department },
    p.birthday && { label: "Born", value: `${formatDate(p.birthday)}${p.deathday ? "" : ` (${age(p.birthday)})`}` },
    p.deathday && { label: "Died", value: formatDate(p.deathday) },
    p.place && { label: "From", value: p.place },
    { label: "Credits", value: String(p.credits) },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <>
      <section className="person_head grid gap-7 pt-8 sm:grid-cols-[200px_minmax(0,1fr)] md:grid-cols-[240px_minmax(0,1fr)] md:gap-9">
        <div className="relative grid aspect-[4/5] w-[180px] place-items-center overflow-hidden rounded-2xl bg-secondary text-6xl font-extrabold text-muted-foreground sm:w-full">
          {p.photo ? <Image src={img(p.photo, "w500")!} alt={p.name} fill priority sizes="240px" className="object-cover" /> : initials(p.name)}
        </div>
        <div className="min-w-0">
          <span className="badge">{p.department}</span>
          <h1 className="display mt-2.5 text-[clamp(32px,5vw,54px)]">{p.name}</h1>
          {p.bio ? <ExpandText text={p.bio} className="mt-3.5 max-w-[700px]" /> : <p className="mt-3.5 text-muted-foreground">No biography on TMDB yet.</p>}
          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {facts.map((f) => (
              <div key={f.label} className="surface min-w-0 p-3.5">
                <span className="block text-xs font-bold tracking-[0.06em] text-muted-foreground uppercase">{f.label}</span>
                <b className="block truncate text-[15px]" title={f.value}>
                  {f.value}
                </b>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Row title="Known for" items={p.knownFor} />

      {p.timeline.length > 0 && (
        <section className="mt-11">
          <h2 className="section-title mb-4">Credits</h2>
          <div className="surface px-4 py-1.5">
            {p.timeline.map((c) => (
              <div key={`${c.type}-${c.id}-${c.role}`} className="grid grid-cols-[52px_minmax(0,1fr)] items-center gap-3.5 border-b border-border py-3 text-[14.5px] last:border-b-0 sm:grid-cols-[70px_minmax(0,1fr)_auto]">
                <b className="text-muted-foreground tabular-nums">{c.year}</b>
                <div className="min-w-0">
                  <Link href={`/${c.type}/${c.id}`} className="font-bold hover:underline">
                    {c.name}
                  </Link>
                  {c.role && <span className="text-muted-foreground"> as {c.role}</span>}
                </div>
                <span className="badge hidden sm:inline-flex">{c.type === "tv" ? "TV" : "Movie"}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
};

export default function PersonPage({ params }: PageProps<"/person/[id]">) {
  return (
    <main className="wrap">
      <Suspense
        fallback={
          <div className="grid gap-7 pt-8 sm:grid-cols-[200px_minmax(0,1fr)] md:grid-cols-[240px_minmax(0,1fr)]">
            <Skeleton className="aspect-[4/5] w-[180px] rounded-2xl sm:w-full" />
            <div>
              <Skeleton className="h-12 w-2/3" />
              <Skeleton className="mt-4 h-28 w-full" />
            </div>
          </div>
        }
      >
        <PersonContent params={params} />
      </Suspense>
    </main>
  );
}
