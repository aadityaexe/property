import { Skeleton } from "@/components/ui/skeleton"

export default function PropertiesLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12 lg:px-8">
      {/* Page Header */}
      <div className="mb-8 sm:mb-10 text-center">
        <Skeleton className="mx-auto h-10 w-64" />
        <Skeleton className="mx-auto mt-3 h-5 w-80" />
      </div>

      {/* Filter Bar */}
      <div className="mb-6 flex flex-col gap-4 rounded-xl border border-border bg-background p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <Skeleton className="h-[50px] flex-1 rounded-xl" />
          <div className="flex gap-3">
            <Skeleton className="h-[50px] w-[140px] rounded-xl" />
            <Skeleton className="h-[50px] w-[140px] rounded-xl" />
            <Skeleton className="h-[50px] w-[50px] rounded-xl" />
          </div>
        </div>
      </div>

      {/* Property Cards Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-border overflow-hidden shadow-sm">
            <Skeleton className="h-56 sm:h-64 w-full rounded-none" />
            <div className="p-6 space-y-3">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <div className="pt-3 flex gap-3">
                <Skeleton className="h-7 w-20 rounded-md" />
                <Skeleton className="h-7 w-20 rounded-md" />
                <Skeleton className="h-7 w-20 rounded-md" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
