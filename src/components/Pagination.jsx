import React from 'react';
import Button from './Button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const Pagination = ({ 
  currentPage = 1, 
  totalPages = 1, 
  onPageChange,
  hasNext = false,
  hasPrev = false
}) => {
  if (totalPages <= 1 && !hasNext && !hasPrev) return null;

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center', 
      marginTop: '2rem',
      paddingTop: '1rem',
      borderTop: '1px solid var(--border-color)'
    }}>
      <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
        Showing page <span style={{ fontWeight: '600', color: 'var(--text-color)' }}>{currentPage}</span>
        {totalPages > 0 && <span> of <span style={{ fontWeight: '600', color: 'var(--text-color)' }}>{totalPages}</span></span>}
      </div>
      
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <Button 
          variant="outline" 
          size="sm" 
          disabled={!hasPrev && currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          icon={ChevronLeft}
        >
          Previous
        </Button>
        <Button 
          variant="outline" 
          size="sm" 
          disabled={!hasNext && currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Next <ChevronRight size={18} style={{ marginLeft: '6px' }} />
        </Button>
      </div>
    </div>
  );
};

export default Pagination;
