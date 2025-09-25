import { Metadata } from "next"
import { RefreshButton } from "@/components/dashboard/refresh-button"
import { ChannelPerformanceTable } from "@/components/dashboard/channel-performance-table"
import { getChannelPerformance } from "@/lib/data/dashboard"

export const metadata: Metadata = {
  title: "Channels | UDEC Marketing Dashboard",
}

export default async function ChannelsPage() {
  const channels = await getChannelPerformance()

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <div className="px-4 lg:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <h2 className="text-3xl font-semibold tracking-tight">Channel performance</h2>
            <p className="text-muted-foreground">
              Spend efficiency across digital and offline touchpoints to guide budget shifts.
            </p>
          </div>
          <RefreshButton />
        </div>
      </div>
      <ChannelPerformanceTable channels={channels} />
    </div>
  )
}
