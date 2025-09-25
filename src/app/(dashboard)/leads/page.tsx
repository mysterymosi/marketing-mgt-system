import { Metadata } from "next"

import { IconTrendingDown, IconTrendingUp } from "@tabler/icons-react"

import { RefreshButton } from "@/components/dashboard/refresh-button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getLeadFunnelSnapshot } from "@/lib/data/dashboard"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Lead Funnel | UDEC Marketing Dashboard",
}

export default async function LeadsPage() {
  const stages = await getLeadFunnelSnapshot()

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <div className="px-4 lg:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <h2 className="text-3xl font-semibold tracking-tight">Lead funnel</h2>
            <p className="text-muted-foreground">
              Track conversion health across each stage to understand where UDEC can reduce drop-off.
            </p>
          </div>
          <RefreshButton />
        </div>
      </div>
      <div className="grid gap-4 px-4 lg:px-6 @md:grid-cols-2 @4xl:grid-cols-4">
        {stages.map((stage) => {
          const TrendIcon = stage.trend === "down" ? IconTrendingDown : IconTrendingUp

          return (
            <Card key={stage.stage} className="border-dashed">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">{stage.stage}</CardTitle>
                <CardDescription>
                  {stage.prospects.toLocaleString()} prospects in stage
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground">Conversion rate</p>
                  <p className="text-2xl font-semibold">
                    {stage.conversionRate}%
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className={cn(
                    "gap-1",
                    stage.trend === "down"
                      ? "border-destructive/40 text-destructive"
                      : "border-emerald-500/40 text-emerald-600 dark:text-emerald-400",
                  )}
                >
                  <TrendIcon className="size-4" />
                  {stage.delta}
                </Badge>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
