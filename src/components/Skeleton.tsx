/**
 * Kerangka halaman yang tampil seketika saat data masih dimuat (ambang Doherty: balasan < 400ms).
 * Bentuknya meniru tata letak aslinya agar tidak ada lompatan saat konten datang.
 */
function Bar({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-[4px] bg-mist ${className}`} />;
}

export function GridSkeleton({ title = true, cards = 6 }: { title?: boolean; cards?: number }) {
  return (
    <div aria-busy="true" aria-label="Memuat">
      {title && (
        <div className="space-y-3 border-b border-line pb-8">
          <Bar className="h-3 w-24" />
          <Bar className="h-9 w-72" />
          <Bar className="h-4 w-full max-w-xl" />
        </div>
      )}
      <div className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: cards }, (_, i) => (
          <div key={i}>
            <Bar className="aspect-[4/5] w-full !rounded-[12px]" />
            <Bar className="mt-4 h-4 w-2/3" />
            <Bar className="mt-2 h-3 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div aria-busy="true" aria-label="Memuat" className="space-y-8">
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[12px] border border-line lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="space-y-2 p-5">
            <Bar className="h-3 w-20" />
            <Bar className="h-7 w-24" />
          </div>
        ))}
      </div>
      <div className="divide-y divide-line">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="space-y-2 py-4">
            <Bar className="h-4 w-1/2" />
            <Bar className="h-3 w-1/4" />
          </div>
        ))}
      </div>
    </div>
  );
}
