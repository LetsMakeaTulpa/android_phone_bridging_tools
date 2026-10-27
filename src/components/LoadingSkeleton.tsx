interface LoadingSkeletonProps {
  lines?: number;
  className?: string;
}

export function LoadingSkeleton({ lines = 3, className = '' }: LoadingSkeletonProps) {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="h-4 bg-ink-800 rounded animate-pulse"
          style={{
            width: `${Math.random() * 40 + 60}%`,
            animationDelay: `${i * 100}ms`,
          }}
        />
      ))}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="border border-line bg-ink-850/80 p-4 rounded-lg">
      <div className="h-4 w-32 bg-ink-800 rounded animate-pulse mb-3" />
      <LoadingSkeleton lines={3} />
    </div>
  );
}

export function MetricSkeleton() {
  return (
    <div className="border border-line bg-ink-900/70 p-3 rounded-lg">
      <div className="h-3 w-20 bg-ink-800 rounded animate-pulse mb-2" />
      <div className="h-8 w-24 bg-ink-800 rounded animate-pulse" />
      <div className="h-3 w-16 bg-ink-800 rounded animate-pulse mt-2" />
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="border border-line bg-ink-900/50 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="flex gap-4 p-3 border-b border-line bg-ink-800/50">
        {Array.from({ length: cols }).map((_, i) => (
          <div key={i} className="h-4 flex-1 bg-ink-700 rounded animate-pulse" />
        ))}
      </div>
      {/* Rows */}
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <div key={rowIdx} className="flex gap-4 p-3 border-b border-line/50">
          {Array.from({ length: cols }).map((_, colIdx) => (
            <div
              key={colIdx}
              className="h-4 flex-1 bg-ink-800 rounded animate-pulse"
              style={{ animationDelay: `${(rowIdx * cols + colIdx) * 50}ms` }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
