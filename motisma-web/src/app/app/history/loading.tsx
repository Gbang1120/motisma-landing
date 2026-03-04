import Skeleton from "@/components/ui/Skeleton";

export default function HistoryLoading() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-9 w-48" />
      <div className="bg-white rounded-xl p-6 space-y-1">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="flex items-center justify-between py-3 border-b border-[#E8E4DF] last:border-0">
            <div className="flex items-center gap-3">
              <Skeleton className="h-8 w-8 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Skeleton className="h-5 w-14 rounded-full" />
              <Skeleton className="h-4 w-10" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
