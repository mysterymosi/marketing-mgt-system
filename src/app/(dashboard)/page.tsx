import { faker } from "@faker-js/faker"

import { ChartAreaInteractive } from "@/components/chart-area-interactive"
import { CampaignTable } from "@/components/dashboard/campaign-table"
import { RefreshButton } from "@/components/dashboard/refresh-button"
import { SectionCards } from "@/components/section-cards"
import { getDashboardSnapshot } from "@/lib/data/dashboard"
import { requireUser } from "@/lib/auth/session"

export default async function DashboardPage() {
  const user = await requireUser()
  const firstName = user.name.split(" ")[0] ?? user.name

  const greeting = faker.helpers.arrayElement([
    "Campaign performance looks solid",
    "Lead quality is trending up",
    "Inventory signals are within threshold",
  ])

  const snapshot = await getDashboardSnapshot()

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <div className="px-4 lg:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <h2 className="text-3xl font-semibold tracking-tight">Performance at a glance</h2>
            <p className="text-muted-foreground">
              {greeting}, {firstName}. These dashboards simulate live marketing insights for UDEC.
            </p>
          </div>
          <RefreshButton label="Regenerate snapshot" />
        </div>
      </div>
      <SectionCards items={snapshot.kpis} />
      <div className="px-4 lg:px-6">
        <ChartAreaInteractive data={snapshot.chartSeries} />
      </div>
      <CampaignTable data={snapshot.campaigns} />
    </div>
  )
}
