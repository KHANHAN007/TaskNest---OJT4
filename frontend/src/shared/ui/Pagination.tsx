export function Pagination({
  page,
  total,
  onChange,
  size = 20,
}: {
  page: number;
  total: number;
  size?: number;
  onChange: (page: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / size));
  return (
    <nav
      aria-label="Phân trang"
      className="flex items-center justify-between gap-3 border-t border-line p-4 text-xs text-muted"
    >
      <span>
        {total} kết quả · Trang {page + 1}/{pages}
      </span>
      <div className="flex gap-3">
        <button
          disabled={page === 0}
          onClick={() => onChange(page - 1)}
          className="rounded-lg border border-line px-3 py-1.5 disabled:opacity-40"
        >
          Trước
        </button>
        <button
          disabled={page + 1 >= pages}
          onClick={() => onChange(page + 1)}
          className="rounded-lg border border-line px-3 py-1.5 disabled:opacity-40"
        >
          Sau
        </button>
      </div>
    </nav>
  );
}
