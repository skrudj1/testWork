export function TableSkeleton() {
  return (
    <div className="card table-skeleton fade-in" aria-hidden="true">
      <div className="table-skeleton__header">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="skeleton skeleton--text" />
        ))}
      </div>
      {Array.from({ length: 5 }).map((_, rowIndex) => (
        <div
          key={rowIndex}
          className="table-skeleton__row fade-in-up"
          style={{ animationDelay: `${rowIndex * 80}ms` }}
        >
          {Array.from({ length: 6 }).map((_, colIndex) => (
            <div
              key={colIndex}
              className="skeleton skeleton--cell"
              style={{ animationDelay: `${rowIndex * 80 + colIndex * 40}ms` }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
