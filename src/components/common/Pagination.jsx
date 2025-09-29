import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { motion } from 'framer-motion';
import Button from './Button';

const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
  siblingCount = 1,
  pageSize,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50, 100],
  className = '',
}) => {
  // Generate page numbers to display
  const generatePageNumbers = () => {
    // Always show first page
    const pageNumbers = [1];
    
    // Calculate range around current page
    const leftSibling = Math.max(2, currentPage - siblingCount);
    const rightSibling = Math.min(totalPages - 1, currentPage + siblingCount);
    
    // Add dots indicator if needed
    if (leftSibling > 2) {
      pageNumbers.push('...');
    }
    
    // Add pages around current page
    for (let i = leftSibling; i <= rightSibling; i++) {
      pageNumbers.push(i);
    }
    
    // Add dots indicator if needed
    if (rightSibling < totalPages - 1) {
      pageNumbers.push('...');
    }
    
    // Always show last page
    if (totalPages > 1) {
      pageNumbers.push(totalPages);
    }
    
    return pageNumbers;
  };

  const pages = generatePageNumbers();

  return (
    <div className={`flex flex-col sm:flex-row items-center justify-between gap-4 py-4 ${className}`}>
      {/* Page size selector */}
      {pageSize && onPageSizeChange && (
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-400">Items per page:</span>
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="cosmic-button text-sm px-2 py-1 bg-space-medium"
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Pagination buttons */}
      <div className="flex items-center space-x-2">
        {/* First page button */}
        <Button
          variant="ghost"
          size="small"
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
          icon={<ChevronsLeft size={16} />}
          aria-label="First page"
        />

        {/* Previous page button */}
        <Button
          variant="ghost"
          size="small"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          icon={<ChevronLeft size={16} />}
          aria-label="Previous page"
        />

        {/* Page numbers */}
        <div className="flex items-center space-x-2">
          {pages.map((page, index) => {
            if (page === '...') {
              return (
                <span key={`ellipsis-${index}`} className="px-2 text-gray-400">
                  ...
                </span>
              );
            }

            return (
              <motion.button
                key={page}
                className={`inline-flex items-center justify-center h-8 w-8 rounded-full ${
                  currentPage === page
                    ? 'bg-gradient-to-r from-cosmic-blue to-cosmic-purple text-white'
                    : 'bg-space-medium text-gray-400 hover:bg-space-light'
                }`}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => onPageChange(page)}
              >
                {page}
              </motion.button>
            );
          })}
        </div>

        {/* Next page button */}
        <Button
          variant="ghost"
          size="small"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          icon={<ChevronRight size={16} />}
          aria-label="Next page"
        />

        {/* Last page button */}
        <Button
          variant="ghost"
          size="small"
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
          icon={<ChevronsRight size={16} />}
          aria-label="Last page"
        />
      </div>
    </div>
  );
};

export default Pagination;