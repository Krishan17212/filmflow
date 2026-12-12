import Link from "next/link";
import { SearchX } from "lucide-react";

const EmptyState = ({ title, text, href, cta, icon }: { title: string; text: string; href?: string; cta?: string; icon?: React.ReactNode }) => {
  return (
    <div className="grid justify-items-center gap-2.5 px-4 py-12 text-center">
      <span className="grid size-[70px] place-items-center rounded-full bg-secondary text-link [&_svg]:size-[30px]">{icon || <SearchX />}</span>
      <h3 className="mt-1 text-xl font-extrabold">{title}</h3>
      <p className="max-w-md text-muted-foreground">{text}</p>
      {href && cta && (
        <Link href={href} className="btn btn-primary btn-sm mt-2">
          {cta}
        </Link>
      )}
    </div>
  );
};

export default EmptyState;
