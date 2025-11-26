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
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DataTablePagination } from "@/components/ui/DataTablePagination";
import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const SkeletonDemo = ({ columnsCount, rowsCount }) => {
  return (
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
                )
              )}
              <Separator className="my-3" />
              <div className="flex gap-2">
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-8 w-16" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

const DataTable = ({ link, columns, data, loading }) => {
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
  });

  const renderMobileCard = (row) => {
    const cells = row.getVisibleCells();
    const actionCell = cells.find(
      (cell) => cell.column.columnDef.header === "Actions"
    );
    const dataCells = cells.filter(
      (cell) => cell.column.columnDef.header !== "Actions"
    );

    return (
      <Card className="overflow-hidden transition-all duration-200 hover:shadow-md border-border/50 bg-card">
        <CardContent className="p-0">
          {/* Main content area */}
          <div className="p-4 space-y-3">
            {dataCells.map((cell) => {
              const header = cell.column.columnDef.header;
              const content = flexRender(
                cell.column.columnDef.cell,
                cell.getContext()
              );

              if (!content || content === "N/A" || content === "") return null;

              return (
                <div key={cell.id} className="space-y-1">
                  <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    {header}
                  </div>
                  <div className="text-sm font-medium text-foreground">
                    {content}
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
                  {flexRender(
                    actionCell.column.columnDef.cell,
                    actionCell.getContext()
                  )}
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-4">
      {loading ? (
        <SkeletonDemo columnsCount={columns.length} rowsCount={5} />
      ) : (
        <>
          {/* Desktop View */}
          <div className="hidden md:block rounded-lg border border-border overflow-hidden bg-card">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow
                    key={headerGroup.id}
                    className="bg-muted/50 hover:bg-muted/50"
                  >
                    {headerGroup.headers.map((header) => (
                      <TableHead
                        key={header.id}
                        className="px-4 py-3 font-semibold text-muted-foreground"
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows?.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      className="hover:bg-muted/50 transition-colors border-b border-border/50 last:border-b-0"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className="px-4 py-4">
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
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

          {/* Mobile View */}
          <div className="md:hidden space-y-4">
            {table.getRowModel().rows?.length ? (
              table
                .getRowModel()
                .rows.map((row) => (
                  <div key={row.id}>{renderMobileCard(row)}</div>
                ))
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

          <div className="flex justify-center pt-4 overflow-x-auto">
            <div className="w-full max-w-full">
              <DataTablePagination table={table} />
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default DataTable;
