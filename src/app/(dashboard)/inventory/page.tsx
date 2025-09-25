import { Metadata } from "next"

import { InventoryTable } from "@/components/dashboard/inventory-table"
import { RefreshButton } from "@/components/dashboard/refresh-button"
import { getInventorySnapshot } from "@/lib/data/dashboard"

export const metadata: Metadata = {
  title: "Inventory | UDEC Marketing Dashboard",
}

export default async function InventoryPage() {
  const stock = await getInventorySnapshot()

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <div className="px-4 lg:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <h2 className="text-3xl font-semibold tracking-tight">Device inventory</h2>
            <p className="text-muted-foreground">
              Monitor stock levels across warehouses and retail hubs to anticipate replenishment needs.
            </p>
          </div>
          <RefreshButton />
        </div>
      </div>
      <div className="px-4 lg:px-6">
        <InventoryTable stock={stock} />
      </div>
    </div>
  )
}
