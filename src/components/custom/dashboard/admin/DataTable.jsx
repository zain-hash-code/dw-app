"use client";

import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useNavigate } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";
import { DataTablePagination } from "@/components/ui/DataTablePagination";
import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const SkeletonDemo = ({ columnsCount, rowsCount }) => {
  return (
    <div className="w-full max-w-full overflow-hidden">
      <div className="space-y-4">
        {/* Desktop skeleton */}
        <div className="hidden md:block rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                {Array.from({ length: columnsCount }).map((_, index) => (
                  <TableHead key={index} className="h-12">
                    <Skeleton className="h-4 w-full" />
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: rowsCount }).map((_, rowIndex) => (
                <TableRow key={rowIndex}>
                  {Array.from({ length: columnsCount }).map((_, colIndex) => (
                    <TableCell key={colIndex} className="h-16">
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Mobile skeleton */}
        <div className="md:hidden space-y-3">
          {Array.from({ length: rowsCount }).map((_, rowIndex) => (
            <Card key={rowIndex} className="overflow-hidden">
              <CardContent className="p-4 space-y-3">
                {Array.from({ length: Math.min(4, columnsCount) }).map(
                  (_, colIndex) => (
                    <div key={colIndex} className="space-y-2">
                      <Skeleton className="h-3 w-20" />
                      <Skeleton className="h-4 w-full" />
                    </div>
                  ),
                )}
                <Separator className="my-3" />
                <div className="flex gap-2 flex-wrap">
                  <Skeleton className="h-8 w-16" />
                  <Skeleton className="h-8 w-16" />
                  <Skeleton className="h-8 w-16" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

const DataTable = ({ link, columns, data, loading, pageCount = 10 }) => {
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    defaultColumn: {
      minSize: 50,
      maxSize: 400,
    },
    enableColumnResizing: true,
    initialState: {
      expanded: true,
      pagination: {
        pageSize: isMobile ? Math.min(5, pageCount) : pageCount,
      },
    },
    enableExpanding: true,
  });

  const renderCellContent = (cell, isMobile) => {
    const content = flexRender(cell.column.columnDef.cell, cell.getContext());
    const header = cell.column.columnDef.header;

    // Special handling for different column types
    if (header === "Actions") {
      return (
        <div
          className={`flex gap-2 ${
            isMobile ? "flex-wrap justify-start" : "justify-end items-center"
          }`}
        >
          {content}
        </div>
      );
    }

    // Handle numeric values, dates, or status columns
    if (
      typeof content === "number" ||
      cell.column.columnDef.meta?.type === "number" ||
      header.toLowerCase().includes("date") ||
      header.toLowerCase().includes("amount") ||
      header.toLowerCase().includes("price")
    ) {
      return (
        <div className={isMobile ? "text-left" : "text-right"}>{content}</div>
      );
    }

    // Handle status or badge-like content
    if (
      header.toLowerCase().includes("status") ||
      header.toLowerCase().includes("type") ||
      header.toLowerCase().includes("method")
    ) {
      return (
        <div className={isMobile ? "text-left" : "text-center"}>{content}</div>
      );
    }

    // Default left alignment for text content
    return <div className="text-left">{content}</div>;
  };

  const renderMobileCard = (row, index) => {
    const cells = row.getVisibleCells();
    const actionCell = cells.find(
      (cell) => cell.column.columnDef.header === "Actions",
    );
    const dataCells = cells.filter(
      (cell) =>
        cell.column.columnDef.header !== "Actions" &&
        !cell.column.columnDef.meta?.hideOnMobile, // Filter out columns with hideOnMobile meta
    );

    return (
      <Card
        key={row.id}
        className="overflow-hidden transition-all duration-200 hover:shadow-md border-border/50 bg-card"
      >
        <CardContent className="p-0">
          {/* Main content area */}
          <div className="p-4 space-y-3">
            {dataCells.map((cell, cellIndex) => {
              const header = cell.column.columnDef.header;
              const content = flexRender(
                cell.column.columnDef.cell,
                cell.getContext(),
              );

              // Skip empty or N/A values for cleaner display
              if (!content || content === "N/A" || content === "") return null;

              return (
                <div key={cell.id} className="space-y-1">
                  <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    {header}
                  </div>
                  <div className="text-sm font-medium text-foreground break-words">
                    {renderCellContent(cell, true)}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Actions section */}
          {actionCell && (
            <>
              <Separator />
              <div className="p-4 bg-muted/20">
                <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
                  Actions
                </div>
                <div className="flex flex-wrap gap-2">
                  {renderCellContent(actionCell, true)}
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    );
  };

  if (loading) {
    return <SkeletonDemo columnsCount={columns.length} rowsCount={5} />;
  }

  return (
    <div className="w-full max-w-full overflow-hidden">
      <div className="space-y-4">
        {/* Desktop Table */}
        <div className="hidden md:block">
          <div className="rounded-lg border border-border overflow-x-auto bg-card">
            <Table className="min-w-full">
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow
                    key={headerGroup.id}
                    className="bg-muted/50 hover:bg-muted/50"
                  >
                    {headerGroup.headers.map((header) => (
                      <TableHead
                        key={header.id}
                        className={`
                          font-semibold text-muted-foreground whitespace-nowrap
                          ${
                            header.column.columnDef.header === "Actions"
                              ? "w-[1%] text-right px-4 py-3"
                              : header.column.columnDef.header ===
                                  "Session Date"
                                ? "text-left px-2 py-3"
                                : `px-4 py-3 ${getHeaderAlignment(header.column.columnDef)}`
                          }
                        `}
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows?.length ? (
                  table.getRowModel().rows.map((row, index) => (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() && "selected"}
                      className="hover:bg-muted/50 transition-colors border-b border-border/50 last:border-b-0"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          className={`
                            whitespace-nowrap
                            ${
                              cell.column.columnDef.header === "Actions"
                                ? "w-[1%] px-4 py-4"
                                : cell.column.columnDef.header ===
                                    "Session Date"
                                  ? "px-2 py-4"
                                  : "px-4 py-4"
                            }
                          `}
                        >
                          <div className="text-sm">
                            {renderCellContent(cell, false)}
                          </div>
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length}
                      className="h-32 text-center text-muted-foreground"
                    >
                      <div className="flex flex-col items-center justify-center space-y-2">
                        <div className="text-lg font-medium">
                          No results found
                        </div>
                        <div className="text-sm">
                          Try adjusting your search criteria
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden space-y-4">
          {table.getRowModel().rows?.length ? (
            table
              .getRowModel()
              .rows.map((row, index) => renderMobileCard(row, index))
          ) : (
            <Card className="overflow-hidden">
              <CardContent className="p-8 text-center">
                <div className="space-y-2">
                  <div className="text-lg font-medium text-muted-foreground">
                    No results found
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Try adjusting your search criteria
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Pagination */}
        <div className="flex justify-center pt-4">
          <DataTablePagination table={table} />
        </div>
      </div>
    </div>
  );
};

// Helper function to determine header alignment
const getHeaderAlignment = (columnDef) => {
  // Check if meta.align is explicitly set
  if (columnDef.meta?.align) {
    return `text-${columnDef.meta.align}`;
  }

  const header = columnDef.header.toLowerCase();
  if (
    typeof columnDef.cell === "number" ||
    columnDef.meta?.type === "number" ||
    header.includes("date") ||
    header.includes("amount") ||
    header.includes("price")
  ) {
    return "text-right";
  }
  if (
    header.includes("status") ||
    header.includes("type") ||
    header.includes("method")
  ) {
    return "text-center";
  }
  return "text-left";
};

export default DataTable;
