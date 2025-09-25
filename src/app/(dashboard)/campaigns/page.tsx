import { Metadata } from "next"

import { CampaignTable } from "@/components/dashboard/campaign-table"
import { RefreshButton } from "@/components/dashboard/refresh-button"
import { getCampaignPerformance } from "@/lib/data/dashboard"

export const metadata: Metadata = {
  title: "Campaigns | UDEC Marketing Dashboard",
}

export default async function CampaignsPage() {
  const campaigns = await getCampaignPerformance()

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <div className="px-4 lg:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <h2 className="text-3xl font-semibold tracking-tight">Active campaigns</h2>
            <p className="text-muted-foreground">
              View the current marketing pushes, upcoming launch assets, and reviewer ownership.
            </p>
          </div>
          <RefreshButton />
        </div>
      </div>
      <CampaignTable data={campaigns} />
    </div>
  )
}
