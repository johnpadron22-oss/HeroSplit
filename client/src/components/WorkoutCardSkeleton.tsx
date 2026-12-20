import { Skeleton } from "@/components/ui/skeleton";

// Mirrors the redesigned WorkoutCard: rounded-[26px] shell, tall art header,
// poster-title bar, meta row, and a 52px CTA — so the load→loaded swap doesn't jump.
export function WorkoutCardSkeleton() {
  return (
    <div className="relative overflow-hidden rounded-[26px] border border-white/5 bg-card shadow-lg flex flex-col">
      {/* Art header — matches the card's h-44 image/monogram region */}
      <div className="relative h-44 bg-white/[0.03] border-b border-white/5">
        {/* difficulty tag placeholder (bottom-left of the header) */}
        <Skeleton className="absolute bottom-4 left-5 h-6 w-24 rounded-full" />
        {/* lock/emoji chip placeholder (top-right) */}
        <Skeleton className="absolute top-4 right-4 h-8 w-8 rounded-full" />
      </div>

      {/* Body */}
      <div className="flex flex-col gap-3 p-5">
        {/* eyebrow */}
        <Skeleton className="h-3 w-28 rounded" />
        {/* poster title (two lines, oversized) */}
        <div className="space-y-2">
          <Skeleton className="h-7 w-5/6 rounded-lg" />
          <Skeleton className="h-7 w-1/2 rounded-lg" />
        </div>
        {/* description */}
        <div className="space-y-2">
          <Skeleton className="h-4 w-full rounded" />
          <Skeleton className="h-4 w-4/5 rounded" />
        </div>
        {/* meta row */}
        <div className="flex items-center gap-4 pt-1">
          <Skeleton className="h-4 w-16 rounded" />
          <Skeleton className="h-4 w-20 rounded" />
        </div>
        {/* CTA */}
        <Skeleton className="h-[52px] w-full rounded-2xl mt-1" />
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
