import {
  ChevronLeftIcon,
  ChevronRightIcon,
  DoubleArrowLeftIcon,
  DoubleArrowRightIcon,
} from "@radix-ui/react-icons";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function ServerSidePagination({
  table,
  onPageChange = null,
  onPageSizeChange = null, // Add this new prop
  totalPages,
  currentPage,
  pageSize,
}) {
  const handlePageChange = (pageIndex) => {
    if (onPageChange) {
      onPageChange(pageIndex + 1); // Adjust for 0-based index
    } else {
      table.setPageIndex(pageIndex);
    }
  };

  const handlePageSizeChange = (newPageSize) => {
    if (onPageSizeChange) {
      onPageSizeChange(Number(newPageSize));
    } else {
      table.setPageSize(Number(newPageSize));
    }
    // Remove the handlePageChange(0) call from here
  };

  return (
    <div className="flex flex-col gap-4 px-2 md:flex-row md:items-center md:justify-between">
      {/* Selection info - Hidden on mobile to save space */}
      <div className="hidden md:flex flex-1 text-sm text-muted-foreground">
        {table.getFilteredSelectedRowModel().rows.length} of{" "}
        {table.getFilteredRowModel().rows.length} row(s) selected.
      </div>
      
      <div className="flex flex-col gap-4 w-full md:w-auto md:flex-row md:items-center md:space-x-6 lg:space-x-8">
        {/* Rows per page */}
        <div className="flex items-center justify-center space-x-2 md:justify-start">
          <p className="text-sm font-medium whitespace-nowrap">Rows per page</p>
          <Select value={`${pageSize}`} onValueChange={handlePageSizeChange}>
            <SelectTrigger className="h-8 w-[70px]">
              <SelectValue placeholder={pageSize} />
            </SelectTrigger>
            <SelectContent side="top">
              {[2, 10, 20, 30, 40, 50].map((size) => (
                <SelectItem key={size} value={`${size}`}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Page info and navigation */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
          {/* Page info */}
          <div className="flex items-center justify-center text-sm font-medium whitespace-nowrap">
            Page {currentPage} of {totalPages}
          </div>
          
          {/* Navigation buttons */}
          <div className="flex items-center justify-center space-x-1 md:space-x-2">
            <Button
              variant="outline"
              className="hidden h-8 w-8 p-0 lg:flex"
              onClick={() => handlePageChange(0)}
              disabled={currentPage <= 1}
              title="Go to first page"
            >
              <span className="sr-only">Go to first page</span>
              <DoubleArrowLeftIcon className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="h-8 w-8 p-0"
              onClick={() => handlePageChange(currentPage - 2)} // Adjusting for zero-based index
              disabled={currentPage <= 1}
              title="Go to previous page"
            >
              <span className="sr-only">Go to previous page</span>
              <ChevronLeftIcon className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="h-8 w-8 p-0"
              onClick={() => handlePageChange(currentPage)} // Adjusting for zero-based index
              disabled={currentPage >= totalPages}
              title="Go to next page"
            >
              <span className="sr-only">Go to next page</span>
              <ChevronRightIcon className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="hidden h-8 w-8 p-0 lg:flex"
              onClick={() => handlePageChange(totalPages - 1)}
              disabled={currentPage >= totalPages}
              title="Go to last page"
            >
              <span className="sr-only">Go to last page</span>
              <DoubleArrowRightIcon className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
