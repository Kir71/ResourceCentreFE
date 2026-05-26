'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import type { Pagination as PaginationType } from '@/store/rc/rcStore';

interface TablePaginationProps {
  pagination: PaginationType | null;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

export default function TablePagination({
  pagination,
  onPageChange,
  onLimitChange,
}: TablePaginationProps) {
  if (!pagination) return null;

  const { page, limit, total, totalPages } = pagination;

  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  return (
    <div className="flex items-center justify-end gap-4">
      <span className="text-xs text-slate-600 font-medium">
        {total === 0 ? '0 items' : `${startItem}–${endItem} of ${total}`}
      </span>

      <Select
        value={limit.toString()}
        onValueChange={(value) => onLimitChange(parseInt(value, 10))}
      >
        <SelectTrigger className="h-8 w-[112px] px-3 py-1 text-xs font-medium border border-slate-200 rounded text-slate-600 bg-white hover:bg-slate-50 transition-colors">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {[10, 25, 50, 100].map((size) => (
            <SelectItem key={size} value={size.toString()}>
              {size} per page
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="flex items-center gap-2">
        <button
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page === 1}
          className="px-3 py-1 text-xs font-medium border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Previous
        </button>
        <button
          onClick={() => onPageChange(page)}
          className={cn(
            'px-2 py-1 text-xs font-medium border rounded transition-colors',
            'bg-[#0f5dca] text-white border-[#0f5dca]'
          )}
        >
          {page}
        </button>
        <button
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
          className="px-3 py-1 text-xs font-medium border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Next
        </button>
      </div>
    </div>
  );
}
