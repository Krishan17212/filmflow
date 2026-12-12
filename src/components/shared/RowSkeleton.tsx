import { Skeleton } from "@/components/ui/skeleton";

export const CardSkeleton = () => (
  <div aria-hidden="true">
    <Skeleton className="aspect-[2/3] w-full rounded-[10px]" />
    <Skeleton className="mt-3 h-3 w-4/5" />
    <Skeleton className="mt-2 h-3 w-1/2" />
  </div>
);

const RowSkeleton = ({ title = true }: { title?: boolean }) => {
  return (
    <section className="mt-11" aria-busy="true" aria-label="Loading">
      {title && <Skeleton className="mb-4 h-6 w-44" />}
      <div className="row-track overflow-hidden">
        {Array.from({ length: 7 }, (_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    </section>
  );
};

export const GridSkeleton = ({ count = 12 }: { count?: number }) => (
  <div className="title-grid" aria-busy="true" aria-label="Loading">
    {Array.from({ length: count }, (_, i) => (
      <CardSkeleton key={i} />
    ))}
  </div>
);

export default RowSkeleton;
