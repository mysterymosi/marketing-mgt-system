"use client"

import * as React from "react"
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core"
import { restrictToVerticalAxis } from "@dnd-kit/modifiers"
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import {
  ColumnDef,
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  Row,
  SortingState,
  Table as ReactTableInstance,
  VisibilityState,
  useReactTable,
} from "@tanstack/react-table"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconGripVertical,
} from "@tabler/icons-react"

type DataTableToolbarContext<TData> = {
  table: ReactTableInstance<TData>
  isFiltered: boolean
  filteredRowCount: number
  totalRowCount: number
}

type DataTableProps<TData> = {
  columns: ColumnDef<TData, unknown>[]
  data: TData[]
  getRowId?: (row: TData, index: number) => UniqueIdentifier
  enableRowSelection?: boolean
  enableRowReordering?: boolean
  onReorder?: (rows: TData[]) => void
  renderToolbar?: (context: DataTableToolbarContext<TData>) => React.ReactNode
  emptyState?: React.ReactNode
  pageSizeOptions?: number[]
  initialSorting?: SortingState
  initialPageSize?: number
}

export function DataTable<TData>({
  columns,
  data: incomingData,
  getRowId,
  enableRowSelection = true,
  enableRowReordering = false,
  onReorder,
  renderToolbar,
  emptyState,
  pageSizeOptions = [10, 20, 30, 40, 50],
  initialSorting,
  initialPageSize,
}: DataTableProps<TData>) {
  const [data, setData] = React.useState(incomingData)
  const [rowSelection, setRowSelection] = React.useState({})
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [sorting, setSorting] = React.useState<SortingState>(initialSorting ?? [])
  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize: initialPageSize ?? pageSizeOptions[0],
  })

  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, {}),
  )

  const dndContextId = React.useId()

  React.useEffect(() => {
    setData(incomingData)
  }, [incomingData])

  React.useEffect(() => {
    if (initialSorting) {
      setSorting(initialSorting)
    }
  }, [initialSorting])

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      pagination,
    },
    getRowId: (row, index) => {
      if (getRowId) {
        return String(getRowId(row, index))
      }
      const fallback = (row as { id?: UniqueIdentifier }).id ?? index
      return String(fallback)
    },
    enableRowSelection,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  const handleDragEnd = React.useCallback(
    (event: DragEndEvent) => {
      if (!enableRowReordering) return
      const { active, over } = event
      if (!over || active.id === over.id) return

      const rowIds = table.getRowModel().rows.map((row) => row.id)
      const oldIndex = rowIds.indexOf(String(active.id))
      const newIndex = rowIds.indexOf(String(over.id))

      if (oldIndex === -1 || newIndex === -1) return

      setData((current) => {
        const updated = arrayMove(current, oldIndex, newIndex)
        onReorder?.(updated)
        return updated
      })
    },
    [enableRowReordering, onReorder, table],
  )

  const toolbarContext = React.useMemo<DataTableToolbarContext<TData>>(
    () => ({
      table,
      isFiltered: table.getState().columnFilters.length > 0,
      filteredRowCount: table.getFilteredRowModel().rows.length,
      totalRowCount: table.getPreFilteredRowModel().rows.length,
    }),
    [table],
  )

  const paginationOptions = pageSizeOptions.map((option) => ({
    label: option,
    value: option,
  }))

  const rows = table.getRowModel().rows
  const hasData = rows.length > 0

  return (
    <div className="flex w-full flex-col gap-6">
      {renderToolbar ? <div className="px-4 lg:px-6">{renderToolbar(toolbarContext)}</div> : null}
      <div className="relative flex flex-col gap-4 overflow-auto px-4 lg:px-6">
        <div className="overflow-hidden rounded-lg border">
          {enableRowReordering ? (
            <DndContext
              id={dndContextId}
              collisionDetection={closestCenter}
              modifiers={[restrictToVerticalAxis]}
              sensors={sensors}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={rows.map((row) => row.id)}
                strategy={verticalListSortingStrategy}
              >
                <DataTableContent table={table} enableRowReordering />
              </SortableContext>
            </DndContext>
          ) : (
            <DataTableContent table={table} />
          )}
          {!hasData ? (
            <div className="p-6 text-center text-sm text-muted-foreground">
              {emptyState ?? "No results."}
            </div>
          ) : null}
        </div>
        <div className="flex items-center justify-between px-4">
          {enableRowSelection ? (
            <div className="text-muted-foreground hidden flex-1 text-sm lg:flex">
              {table.getFilteredSelectedRowModel().rows.length} of {toolbarContext.filteredRowCount} row(s) selected.
            </div>
          ) : (
            <span className="hidden flex-1 lg:block" />
          )}
          <div className="flex w-full items-center gap-8 lg:w-fit">
            <div className="hidden items-center gap-2 lg:flex">
              <span className="text-sm font-medium">Rows per page</span>
              <Select
                value={`${table.getState().pagination.pageSize}`}
                onValueChange={(value) => table.setPageSize(Number(value))}
              >
                <SelectTrigger size="sm" className="w-20">
                  <SelectValue placeholder={table.getState().pagination.pageSize} />
                </SelectTrigger>
                <SelectContent side="top">
                  {paginationOptions.map((option) => (
                    <SelectItem key={option.value} value={`${option.value}`}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex w-fit items-center justify-center text-sm font-medium">
              Page {table.getState().pagination.pageIndex + 1} of {Math.max(table.getPageCount(), 1)}
            </div>
            <div className="ml-auto flex items-center gap-2 lg:ml-0">
              <Button
                variant="outline"
                className="hidden h-8 w-8 p-0 lg:flex"
                onClick={() => table.setPageIndex(0)}
                disabled={!table.getCanPreviousPage()}
              >
                <span className="sr-only">Go to first page</span>
                <IconChevronsLeft />
              </Button>
              <Button
                variant="outline"
                className="size-8"
                size="icon"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                <span className="sr-only">Go to previous page</span>
                <IconChevronLeft />
              </Button>
              <Button
                variant="outline"
                className="size-8"
                size="icon"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                <span className="sr-only">Go to next page</span>
                <IconChevronRight />
              </Button>
              <Button
                variant="outline"
                className="hidden size-8 lg:flex"
                size="icon"
                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                disabled={!table.getCanNextPage()}
              >
                <span className="sr-only">Go to last page</span>
                <IconChevronsRight />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

type DataTableContentProps<TData> = {
  table: ReactTableInstance<TData>
  enableRowReordering?: boolean
}

function DataTableContent<TData>({ table, enableRowReordering }: DataTableContentProps<TData>) {
  const rows = table.getRowModel().rows

  return (
    <Table>
      <TableHeader className="bg-muted sticky top-0 z-10">
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <TableHead key={header.id} colSpan={header.colSpan}>
                {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
              </TableHead>
            ))}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody className="**:data-[slot=table-cell]:first:w-8">
        {rows.length ? (
          enableRowReordering ? (
            rows.map((row) => <ReorderableRow key={row.id} row={row} />)
          ) : (
            rows.map((row) => <StaticRow key={row.id} row={row} />)
          )
        ) : null}
      </TableBody>
    </Table>
  )
}

type DataTableRowProps<TData> = {
  row: Row<TData>
}

function ReorderableRow<TData>({ row }: DataTableRowProps<TData>) {
  const { transform, transition, setNodeRef, setActivatorNodeRef, listeners, attributes, isDragging } = useSortable({
    id: row.id,
  })

  return (
    <TableRow
      ref={setNodeRef}
      data-state={row.getIsSelected() && "selected"}
      data-dragging={isDragging}
      className="relative z-0 data-[dragging=true]:z-10 data-[dragging=true]:opacity-80"
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      {row.getVisibleCells().map((cell) => (
        <TableCell key={cell.id} data-slot="table-cell">
          {cell.column.id === "drag" ? (
            <Button
              {...attributes}
              {...listeners}
              ref={setActivatorNodeRef}
              variant="ghost"
              size="icon"
              className="text-muted-foreground size-7 hover:bg-transparent"
            >
              <IconGripVertical className="text-muted-foreground size-3" />
              <span className="sr-only">Drag to reorder</span>
            </Button>
          ) : (
            flexRender(cell.column.columnDef.cell, cell.getContext())
          )}
        </TableCell>
      ))}
    </TableRow>
  )
}

function StaticRow<TData>({ row }: DataTableRowProps<TData>) {
  return (
    <TableRow data-state={row.getIsSelected() && "selected"}>
      {row.getVisibleCells().map((cell) => (
        <TableCell key={cell.id} data-slot="table-cell">
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </TableCell>
      ))}
    </TableRow>
  )
}
