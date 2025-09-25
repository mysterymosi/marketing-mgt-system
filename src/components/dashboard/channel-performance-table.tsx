"use client"

import * as React from "react"
import { ColumnDef } from "@tanstack/react-table"
import { IconTrendingDown, IconTrendingUp } from "@tabler/icons-react"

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
import type { ChannelPerformance } from "@/lib/data/dashboard"

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})

const cpaFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
})

type TrendFilter = "all" | "up" | "down"
type SortKey = "spend" | "leads" | "cpa"

type ChannelPerformanceTableProps = {
  channels: ChannelPerformance[]
}

const columns: ColumnDef<ChannelPerformance>[] = [
  {
    accessorKey: "name",
    header: "Channel",
    cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
    filterFn: (row, columnId, value) => {
      if (!value) return true
      return row
        .getValue<string>(columnId)
        .toLowerCase()
        .includes(String(value).toLowerCase())
    },
  },
  {
    accessorKey: "spend",
    header: "Spend",
    cell: ({ row }) => currencyFormatter.format(row.original.spend),
  },
  {
    accessorKey: "leads",
    header: "Leads",
    cell: ({ row }) => row.original.leads.toLocaleString(),
  },
  {
    accessorKey: "cpa",
    header: "Cost per acquisition",
    cell: ({ row }) => cpaFormatter.format(row.original.cpa),
  },
  {
    accessorKey: "trend",
    header: "Trend",
    cell: ({ row }) => {
      const TrendIcon = row.original.trend === "down" ? IconTrendingDown : IconTrendingUp
      return (
        <div className="flex">
          <Badge
            variant="outline"
            className={cn(
              "inline-flex items-center gap-1",
              row.original.trend === "down"
                ? "border-destructive/40 text-destructive"
                : "border-emerald-500/40 text-emerald-600 dark:text-emerald-400",
            )}
          >
            <TrendIcon className="size-4" />
            {row.original.trend === "down" ? "Needs attention" : "Improving"}
          </Badge>
        </div>
      )
    },
    filterFn: (row, columnId, value) => {
      if (!value || value === "all") return true
      return row.getValue<string>(columnId) === value
    },
  },
]

export function ChannelPerformanceTable({ channels }: ChannelPerformanceTableProps) {
  const [trendFilter, setTrendFilter] = React.useState<TrendFilter>("all")
  const [sortKey, setSortKey] = React.useState<SortKey>("spend")
  const [searchValue, setSearchValue] = React.useState("")

  return (
    <DataTable
      data={channels}
      columns={columns}
      getRowId={(row) => row.name}
      enableRowSelection={false}
      initialSorting={[{ id: "spend", desc: true }]}
      renderToolbar={({ table, isFiltered, filteredRowCount, totalRowCount }) => (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 @xl:flex-row @xl:items-center @xl:justify-between">
            <div className="flex flex-1 min-w-[200px]">
              <Input
                id="channel-search"
                placeholder="Search channels..."
                value={searchValue}
                onChange={(event) => {
                  const value = event.target.value
                  setSearchValue(value)
                  table.getColumn("name")?.setFilterValue(value)
                }}
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Select
                value={trendFilter}
                onValueChange={(value) => {
                  const next = value as TrendFilter
                  setTrendFilter(next)
                  table.getColumn("trend")?.setFilterValue(next === "all" ? undefined : next)
                }}
              >
                <SelectTrigger className="w-[160px]" size="sm">
                  <SelectValue placeholder="Trend" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All channels</SelectItem>
                  <SelectItem value="up">Improving</SelectItem>
                  <SelectItem value="down">Needs attention</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={sortKey}
                onValueChange={(value) => {
                  const key = value as SortKey
                  setSortKey(key)
                  table.setSorting([
                    {
                      id: key,
                      desc: key === "cpa" ? false : true,
                    },
                  ])
                }}
              >
                <SelectTrigger className="w-[180px]" size="sm">
                  <SelectValue placeholder="Sort" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="spend">Sort by spend</SelectItem>
                  <SelectItem value="leads">Sort by leads</SelectItem>
                  <SelectItem value="cpa">Sort by CPA</SelectItem>
                </SelectContent>
              </Select>
              {isFiltered || searchValue ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setTrendFilter("all")
                    setSortKey("spend")
                    setSearchValue("")
                    table.resetColumnFilters()
                    table.setSorting([{ id: "spend", desc: true }])
                  }}
                >
                  Clear filters
                </Button>
              ) : null}
            </div>
          </div>
          <span className="text-sm text-muted-foreground">
            Showing {filteredRowCount} of {totalRowCount} channel{totalRowCount === 1 ? "" : "s"}
          </span>
        </div>
      )}
    />
  )
}
