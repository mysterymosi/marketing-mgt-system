"use client"

import * as React from "react"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"

import { useIsMobile } from "@/hooks/use-mobile"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/ui/toggle-group"
import type { DashboardChartPoint } from "@/lib/data/dashboard"

export const description = "An interactive area chart"

const chartConfig = {
  web: {
    label: "Digital",
    color: "var(--chart-1)",
  },
  retail: {
    label: "Retail",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig

const TIME_WINDOWS = [
  { label: "Last 90 days", value: "90d" },
  { label: "Last 30 days", value: "30d" },
  { label: "Last 7 days", value: "7d" },
] as const

type ChartAreaInteractiveProps = {
  data: DashboardChartPoint[]
}

export function ChartAreaInteractive({ data }: ChartAreaInteractiveProps) {
  const isMobile = useIsMobile()
  const [timeRange, setTimeRange] = React.useState<(typeof TIME_WINDOWS)[number]["value"]>(
    "30d",
  )

  React.useEffect(() => {
    if (isMobile) {
      setTimeRange("7d")
    }
  }, [isMobile])

  const filteredData = React.useMemo(() => {
    if (!data.length) return []

    const referenceDate = new Date(data.at(-1)!.date)
    const days = timeRange === "7d" ? 7 : timeRange === "30d" ? 30 : 90

    const startDate = new Date(referenceDate)
    startDate.setDate(startDate.getDate() - days)

    return data.filter((point) => {
      const pointDate = new Date(point.date)
      return pointDate >= startDate
    })
  }, [data, timeRange])

  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle>Channel traffic</CardTitle>
        <CardDescription>
          <span className="hidden @[540px]/card:block">
            Comparing digital and retail conversions
          </span>
          <span className="@[540px]/card:hidden">Web vs. retail conversions</span>
        </CardDescription>
        <CardAction>
          <ToggleGroup
            type="single"
            value={timeRange}
            onValueChange={(value) => value && setTimeRange(value as typeof timeRange)}
            variant="outline"
            className="hidden *:data-[slot=toggle-group-item]:!px-4 @[767px]/card:flex"
          >
            {TIME_WINDOWS.map((window) => (
              <ToggleGroupItem key={window.value} value={window.value}>
                {window.value}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <Select
            value={timeRange}
            onValueChange={(value) => setTimeRange(value as typeof timeRange)}
          >
            <SelectTrigger
              className="flex w-36 **:data-[slot=select-value]:block **:data-[slot=select-value]:truncate @[767px]/card:hidden"
              size="sm"
              aria-label="Select a time range"
            >
              <SelectValue placeholder="Time range" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              {TIME_WINDOWS.map((window) => (
                <SelectItem key={window.value} value={window.value} className="rounded-lg">
                  {window.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardAction>
      </CardHeader>
      <CardContent className="px-0 pb-2">
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <AreaChart
            accessibilityLayer
            data={filteredData}
            margin={{ left: 12, right: 12, top: 12, bottom: 0 }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={24}
            />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <Area
              dataKey="web"
              type="natural"
              fill="var(--color-web)"
              fillOpacity={0.4}
              stroke="var(--color-web)"
              strokeWidth={2}
            />
            <Area
              dataKey="retail"
              type="natural"
              fill="var(--color-retail)"
              fillOpacity={0.35}
              stroke="var(--color-retail)"
              strokeWidth={2}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
