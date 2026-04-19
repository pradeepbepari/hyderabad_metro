// Skeleton Loading Component

interface SkeletonProps {
  className?: string;
}

export const Skeleton = ({ className = '' }: SkeletonProps) => {
  return (
    <div
      className={`animate-pulse bg-gray-200 rounded ${className}`}
    />
  );
};

export const TicketCardSkeleton = () => {
  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-100 p-5">
      <div className="flex items-start justify-between mb-4">
        <div className="space-y-2">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-4 w-32" />
        </div>
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex items-center">
          <Skeleton className="w-8 h-8 rounded-full mr-3" />
          <div className="space-y-1">
            <Skeleton className="h-2 w-10" />
            <Skeleton className="h-4 w-24" />
          </div>
        </div>
        <div className="flex items-center">
          <Skeleton className="w-8 h-8 rounded-full mr-3" />
          <div className="space-y-1">
            <Skeleton className="h-2 w-8" />
            <Skeleton className="h-4 w-28" />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="space-y-1">
          <Skeleton className="h-2 w-10" />
          <Skeleton className="h-5 w-16" />
        </div>
        <div className="space-y-1 text-right">
          <Skeleton className="h-2 w-16" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
    </div>
  );
};

export const StationSelectSkeleton = () => {
  return (
    <div className="space-y-1">
      <Skeleton className="h-4 w-20" />
      <Skeleton className="h-12 w-full rounded-lg" />
    </div>
  );
};

export const PageSkeleton = () => {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-48" />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <TicketCardSkeleton />
        <TicketCardSkeleton />
        <TicketCardSkeleton />
      </div>
    </div>
  );
};