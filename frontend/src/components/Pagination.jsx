import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

const LIMIT_OPTIONS = [10, 20, 50, 100];

/**
 * Server-side pagination bar.
 *
 * Props:
 *   page          - current page (1-indexed)
 *   totalPages    - total number of pages
 *   total         - total number of items across all pages
 *   limit         - items per page
 *   onPageChange  - (nextPage) => void
 *   onLimitChange - (nextLimit) => void, omit to hide the page-size selector
 *   itemLabel     - label for the item count text (default "data")
 */
export default function Pagination({
  page,
  totalPages,
  total,
  limit,
  onPageChange,
  onLimitChange,
  itemLabel = 'data',
}) {
  if (!total) return null;

  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  const pages = (() => {
    const set = new Set([1, totalPages]);
    for (let p = page - 1; p <= page + 1; p++) {
      if (p > 0 && p <= totalPages) set.add(p);
    }
    return [...set].sort((a, b) => a - b);
  })();

  const navBtnStyle = (disabled) => ({
    width: 30, height: 30, padding: 0,
    opacity: disabled ? 0.4 : 1,
  });

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: 12,
      padding: '6px 4px',
    }}>
      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
        Menampilkan <strong style={{ color: 'var(--text-primary)' }}>{start}</strong>
        {'–'}
        <strong style={{ color: 'var(--text-primary)' }}>{end}</strong> dari{' '}
        <strong style={{ color: 'var(--text-primary)' }}>{total}</strong> {itemLabel}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {onLimitChange && (
          <select
            className="form-select"
            style={{
              height: 32,
              padding: '4px 10px',
              fontSize: '0.8rem',
              lineHeight: 'normal',
              marginRight: totalPages > 1 ? 8 : 0,
            }}
            value={limit}
            onChange={e => onLimitChange(Number(e.target.value))}
          >
            {LIMIT_OPTIONS.map(o => (
              <option key={o} value={o}>{o} / halaman</option>
            ))}
          </select>
        )}

        {totalPages > 1 && (
          <>
            <button
              className="btn btn-ghost btn-icon btn-sm"
              disabled={page <= 1}
              onClick={() => onPageChange(1)}
              title="Halaman pertama"
              style={navBtnStyle(page <= 1)}
            >
              <ChevronsLeft size={14} />
            </button>
            <button
              className="btn btn-ghost btn-icon btn-sm"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              title="Sebelumnya"
              style={navBtnStyle(page <= 1)}
            >
              <ChevronLeft size={14} />
            </button>

            {pages.map((p, idx) => {
              const prev = pages[idx - 1];
              const showEllipsis = prev !== undefined && p - prev > 1;
              return (
                <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {showEllipsis && (
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', padding: '0 2px' }}>…</span>
                  )}
                  <button
                    className={`btn btn-sm ${p === page ? 'btn-primary' : 'btn-ghost'}`}
                    onClick={() => onPageChange(p)}
                    style={{ width: 30, height: 30, padding: 0, fontSize: '0.8rem' }}
                  >
                    {p}
                  </button>
                </div>
              );
            })}

            <button
              className="btn btn-ghost btn-icon btn-sm"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
              title="Berikutnya"
              style={navBtnStyle(page >= totalPages)}
            >
              <ChevronRight size={14} />
            </button>
            <button
              className="btn btn-ghost btn-icon btn-sm"
              disabled={page >= totalPages}
              onClick={() => onPageChange(totalPages)}
              title="Halaman terakhir"
              style={navBtnStyle(page >= totalPages)}
            >
              <ChevronsRight size={14} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
