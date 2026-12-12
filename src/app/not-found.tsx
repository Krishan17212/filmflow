import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap grid min-h-[60vh] place-items-center py-16 text-center">
      <div className="grid justify-items-center">
        <b className="text-grad text-[clamp(90px,16vw,140px)] leading-none font-extrabold">404</b>
        <h1 className="mt-2 text-2xl font-extrabold">This page took a wrong turn</h1>
        <p className="mt-2 mb-6 text-muted-foreground">The page you&apos;re looking for doesn&apos;t exist or was moved.</p>
        <div className="flex gap-2.5">
          <Link href="/" className="btn btn-primary">
            Back home
          </Link>
          <Link href="/explore/movie" className="btn btn-ghost">
            Explore
          </Link>
        </div>
      </div>
    </main>
  );
}
