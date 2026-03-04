import Skeleton from "@/components/ui/Skeleton";

export default function LeaderboardLoading() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-9 w-48" />
      <div className="flex gap-3">
        <Skeleton className="h-10 w-24 rounded-lg" />
        <Skeleton className="h-10 w-24 rounded-lg" />
        <Skeleton className="h-10 w-24 rounded-lg" />
      </div>
      <div className="bg-white rounded-xl p-6 space-y-1">
        {[...Array(10)].map((_, i) => (
          <div key={i} className="flex items-center justify-between py-3 border-b border-[#E8E4DF] last:border-0">
            <div className="flex items-center gap-4">
              <Skeleton className="h-6 w-8" />
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
            <Skeleton className="h-6 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}
