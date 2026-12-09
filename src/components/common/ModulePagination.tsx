import { Pagination } from '@/components/common/Pagination'

interface ModulePaginationProps {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
}

export function ModulePagination({
  page,
  pageSize,
  total,
  onPageChange,
}: ModulePaginationProps) {
  return (
    <Pagination
      page={page}
      pageSize={pageSize}
      total={total}
      onPageChange={onPageChange}
      className="border-t border-border px-4 py-4 sm:px-6"
    />
  )
}
