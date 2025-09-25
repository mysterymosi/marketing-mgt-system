"use client"

import * as React from "react"
import { ColumnDef } from "@tanstack/react-table"

import { DataTable } from "@/components/data-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import type { InventoryStatus } from "@/lib/data/dashboard"

type StatusFilter = "all" | "Healthy" | "Low" | "Critical"
type SortKey = "stockOnHand" | "gap"

type InventoryTableProps = {
  stock: InventoryStatus[]
}

const columns: ColumnDef<InventoryStatus>[] = [
  {
    accessorKey: "sku",
    header: "SKU",
    cell: ({ row }) => (
      <span className="font-mono text-xs uppercase text-muted-foreground">
        {row.original.sku}
      </span>
    ),
  },
  {
    accessorKey: "product",
    header: "Product",
    cell: ({ row }) => <span className="font-medium">{row.original.product}</span>,
    filterFn: (row, columnId, value) => {
      if (!value) return true
      return row
        .getValue<string>(columnId)
        .toLowerCase()
        .includes(String(value).toLowerCase())
    },
  },
  {
    accessorKey: "location",
    header: "Location",
  },
  {
    accessorKey: "stockOnHand",
    header: () => <div className="text-right">On hand</div>,
    cell: ({ row }) => <span className="flex justify-end">{row.original.stockOnHand}</span>,
  },
  {
    accessorKey: "safetyStock",
    header: () => <div className="text-right">Safety stock</div>,
    cell: ({ row }) => <span className="flex justify-end">{row.original.safetyStock}</span>,
  },
  {
    id: "gap",
    header: () => <div className="text-right">Stock gap</div>,
    accessorFn: (row) => row.stockOnHand - row.safetyStock,
    cell: ({ row }) => {
      const gap = row.original.stockOnHand - row.original.safetyStock
      const formatted = gap > 0 ? `+${gap}` : `${gap}`
      return (
        <span
          className={cn(
            "flex justify-end",
            gap < 0 ? "text-destructive" : gap === 0 ? "text-muted-foreground" : "text-emerald-600 dark:text-emerald-400",
          )}
        >
          {formatted}
        </span>
      )
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge
        variant="outline"
        className={cn(
          row.original.status === "Critical"
            ? "border-destructive/40 text-destructive"
            : row.original.status === "Low"
              ? "border-amber-500/40 text-amber-600 dark:text-amber-400"
              : "border-emerald-500/40 text-emerald-600 dark:text-emerald-400",
        )}
      >
        {row.original.status}
      </Badge>
    ),
    filterFn: (row, columnId, value) => {
      if (!value || value === "all") return true
      return row.getValue<string>(columnId) === value
    },
  },
  {
    accessorKey: "replenishmentEta",
    header: "Next replenishment",
  },
]

export function InventoryTable({ stock }: InventoryTableProps) {
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("all")
  const [sortKey, setSortKey] = React.useState<SortKey>("stockOnHand")
  const [searchValue, setSearchValue] = React.useState("")

  return (
    <DataTable
      data={stock}
      columns={columns}
      getRowId={(row) => `${row.sku}-${row.location}`}
      enableRowSelection={false}
      renderToolbar={({ table, isFiltered, filteredRowCount, totalRowCount }) => (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 @xl:flex-row @xl:items-center @xl:justify-between">
            <div className="flex flex-1 min-w-[200px]">
              <Input
                id="inventory-search"
                placeholder="Search inventory..."
                value={searchValue}
                onChange={(event) => {
                  const value = event.target.value
                  setSearchValue(value)
                  table.getColumn("product")?.setFilterValue(value)
                }}
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Select
                value={statusFilter}
                onValueChange={(value) => {
                  const next = value as StatusFilter
                  setStatusFilter(next)
                  table.getColumn("status")?.setFilterValue(next === "all" ? undefined : next)
                }}
              >
                <SelectTrigger className="w-[170px]" size="sm">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="Healthy">Healthy</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Critical">Critical</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={sortKey}
                onValueChange={(value) => {
                  const key = value as SortKey
                  setSortKey(key)
                  table.setSorting([
                    {
                      id: key === "gap" ? "gap" : "stockOnHand",
                      desc: key === "stockOnHand",
                    },
                  ])
                }}
              >
                <SelectTrigger className="w-[180px]" size="sm">
                  <SelectValue placeholder="Sort" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="stockOnHand">Sort by on hand</SelectItem>
                  <SelectItem value="gap">Sort by stock gap</SelectItem>
                </SelectContent>
              </Select>
              {isFiltered || searchValue ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSearchValue("")
                    setStatusFilter("all")
                    setSortKey("stockOnHand")
                    table.resetColumnFilters()
                    table.setSorting([{ id: "stockOnHand", desc: true }])
                  }}
                >
                  Clear filters
                </Button>
              ) : null}
            </div>
          </div>
          <span className="text-sm text-muted-foreground">
            Showing {filteredRowCount} of {totalRowCount} record{totalRowCount === 1 ? "" : "s"}
          </span>
        </div>
      )}
      initialSorting={[{ id: "stockOnHand", desc: true }]}
    />
  )
}
