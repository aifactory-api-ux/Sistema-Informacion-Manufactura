import React from 'react';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

const Pagination: React.FC<PaginationProps> = ({ page, totalPages, onPageChange, className = '' }) => {
  if (totalPages <= 1) return null;

  // Show up to 5 page numbers, with ellipsis if needed
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (page <= 3) {
        pages.push(1, 2, 3, 4, '...', totalPages);
      } else if (page >= totalPages - 2) {
        pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', page - 1, page, page + 1, '...', totalPages);
      }
    }
    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <nav className={`flex justify-center mt-4 ${className}`} aria-label="Paginación">
      <ul className="inline-flex -space-x-px">
        <li>
          <button
            className="px-3 py-1 rounded-l border border-gray-300 bg-white text-gray-500 hover:bg-gray-100 disabled:opacity-50"
            onClick={() => onPageChange(page - 1)}
            disabled={page === 1}
            aria-label="Anterior"
            data-testid="pagination-prev"
          >
            &laquo;
          </button>
        </li>
        {pageNumbers.map((p, idx) => (
          <li key={idx}>
            {typeof p === 'number' ? (
              <button
                className={`px-3 py-1 border border-gray-300 bg-white text-gray-700 hover:bg-gray-100 ${
                  p === page ? 'font-bold bg-blue-50 text-blue-700 border-blue-300' : ''
                }`}
                onClick={() => onPageChange(p)}
                disabled={p === page}
                aria-current={p === page ? 'page' : undefined}
                data-testid={`pagination-page-${p}`}
              >
                {p}
              </button>
            ) : (
              <span className="px-2 py-1 text-gray-400 select-none">{p}</span>
            )}
          </li>
        ))}
        <li>
          <button
            className="px-3 py-1 rounded-r border border-gray-300 bg-white text-gray-500 hover:bg-gray-100 disabled:opacity-50"
            onClick={() => onPageChange(page + 1)}
            disabled={page === totalPages}
            aria-label="Siguiente"
            data-testid="pagination-next"
          >
            &raquo;
          </button>
        </li>
      </ul>
    </nav>
  );
};

export default Pagination;
