import { Skeleton } from "@/components/ui/skeleton";

export function WorkoutCardSkeleton() {
  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/5 bg-card shadow-lg">
      {/* emblem panel, same slanted edge as WorkoutCard */}
      <Skeleton
        className="h-56 shrink-0 rounded-none"
        style={{ clipPath: "polygon(0 0, 100% 0, 100% 80%, 0 100%)" }}
      />

      <div className="flex flex-1 flex-col px-5 pb-5 pt-3">
        {/* series */}
        <Skeleton className="mb-2 h-4 w-24 rounded" />

        {/* title */}
        <Skeleton className="mb-3 h-8 w-3/4 rounded-lg" />

        {/* description */}
        <div className="mb-4 flex-1 space-y-2">
          <Skeleton className="h-4 w-full rounded" />
          <Skeleton className="h-4 w-full rounded" />
          <Skeleton className="h-4 w-5/6 rounded" />
        </div>

        {/* meta row */}
        <div className="mb-5 flex items-center gap-5">
          <Skeleton className="h-4 w-16 rounded" />
          <Skeleton className="h-4 w-20 rounded" />
        </div>

        {/* CTA button */}
        <Skeleton className="h-[52px] w-full rounded-xl" />
      </div>
    </div>
  );
}

export function WorkoutGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }, (_, i) => (
        <WorkoutCardSkeleton key={i} />
      ))}
    </div>
  );
}
