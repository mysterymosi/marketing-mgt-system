import { IconTrendingDown, IconTrendingUp } from "@tabler/icons-react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { DashboardKpi } from "@/lib/data/dashboard"

type SectionCardsProps = {
  items: DashboardKpi[]
}

export function SectionCards({ items }: SectionCardsProps) {
  return (
    <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
      {items.map((item) => {
        const TrendIcon = item.trend === "down" ? IconTrendingDown : IconTrendingUp

        return (
          <Card key={item.label} className="@container/card">
            <CardHeader>
              <CardDescription>{item.label}</CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {item.value}
              </CardTitle>
              <CardAction>
                <Badge
                  variant="outline"
                  className={item.trend === "down" ? "text-destructive" : undefined}
                >
                  <TrendIcon />
                  {item.delta}
                </Badge>
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-col items-start gap-1.5 text-sm">
              <div className="line-clamp-1 flex gap-2 font-medium">
                {item.helper}
              </div>
              <div className="text-muted-foreground">Synthetic data generated with Faker.</div>
            </CardFooter>
          </Card>
        )
      })}
    </div>
  )
}
