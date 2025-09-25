"use client"

import { usePathname } from "next/navigation"
import * as React from "react"

import { AdjustBudgetsSheet } from "@/components/dashboard/adjust-budgets-sheet"
import { CreateCampaignSheet } from "@/components/dashboard/create-campaign-sheet"
import { CreatePurchaseOrderSheet } from "@/components/dashboard/create-purchase-order-sheet"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import {
  exportCampaignsReportAction,
  exportChannelSummaryReportAction,
  exportInventoryReportAction,
  exportLeadFunnelReportAction,
  exportOverviewReportAction,
  syncCrmAction,
} from "@/lib/actions/export"
import { downloadTextFile } from "@/lib/download"
import { toast } from "sonner"

type HeaderActionId =
  | "export-overview"
  | "export-campaigns"
  | "sync-crm"
  | "download-funnel"
  | "export-channels"
  | "export-inventory"

type HeaderAction =
  | {
    kind: "action"
    id: HeaderActionId
    label: string
    variant?: "default" | "outline"
  }
  | {
    kind: "create-campaign"
    variant?: "default" | "outline"
  }
  | {
    kind: "component"
    key: string
    variant?: "default" | "outline"
    render: (props: { variant: "default" | "outline" }) => React.ReactNode
  }

type HeaderConfig = {
  title: string
  actions: HeaderAction[]
}

const headerConfig: Record<string, HeaderConfig> = {
  "/": {
    title: "Overview",
    actions: [
      { kind: "create-campaign" },
      { kind: "action", id: "export-overview", label: "Export report", variant: "outline" },
    ],
  },
  "/campaigns": {
    title: "Campaigns",
    actions: [
      { kind: "create-campaign" },
      { kind: "action", id: "export-campaigns", label: "Export CSV", variant: "outline" },
    ],
  },
  "/leads": {
    title: "Lead funnel",
    actions: [
      { kind: "action", id: "sync-crm", label: "Sync CRM" },
      { kind: "action", id: "download-funnel", label: "Download funnel", variant: "outline" },
    ],
  },
  "/channels": {
    title: "Channels",
    actions: [
      {
        kind: "component",
        key: "adjust-budgets",
        render: ({ variant }) => <AdjustBudgetsSheet triggerVariant={variant} />,
      },
      { kind: "action", id: "export-channels", label: "Export summary", variant: "outline" },
    ],
  },
  "/inventory": {
    title: "Inventory",
    actions: [
      {
        kind: "component",
        key: "purchase-order",
        render: ({ variant }) => <CreatePurchaseOrderSheet triggerVariant={variant} />,
      },
      { kind: "action", id: "export-inventory", label: "Export stock", variant: "outline" },
    ],
  },
}

export function SiteHeader() {
  const pathname = usePathname() || "/"
  const [pendingAction, setPendingAction] = React.useState<HeaderActionId | null>(null)
  const [isPending, startTransition] = React.useTransition()

  const basePath = pathname === "/" ? "/" : `/${pathname.split("/")[1]}`
  const currentConfig = headerConfig[basePath] ?? headerConfig["/"]

  const handleAction = React.useCallback((id: HeaderActionId) => {
    setPendingAction(id)
    startTransition(async () => {
      try {
        switch (id) {
          case "export-overview": {
            const csv = await exportOverviewReportAction()
            downloadTextFile("overview-report.csv", csv, "text/csv")
            toast.success("Overview report exported")
            break
          }
          case "export-campaigns": {
            const csv = await exportCampaignsReportAction()
            downloadTextFile("campaigns.csv", csv, "text/csv")
            toast.success("Campaign list exported")
            break
          }
          case "download-funnel": {
            const csv = await exportLeadFunnelReportAction()
            downloadTextFile("lead-funnel.csv", csv, "text/csv")
            toast.success("Lead funnel report downloaded")
            break
          }
          case "export-channels": {
            const csv = await exportChannelSummaryReportAction()
            downloadTextFile("channel-performance.csv", csv, "text/csv")
            toast.success("Channel performance exported")
            break
          }
          case "export-inventory": {
            const csv = await exportInventoryReportAction()
            downloadTextFile("inventory.csv", csv, "text/csv")
            toast.success("Inventory report exported")
            break
          }
          case "sync-crm": {
            const result = await syncCrmAction()
            toast.success(result.message)
            break
          }
          default:
            break
        }
      } catch (error) {
        console.error(error)
        toast.error("Something went wrong. Please try again.")
      } finally {
        setPendingAction(null)
      }
    })
  }, [])

  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mx-2 data-[orientation=vertical]:h-4"
        />
        <div className="flex flex-1 flex-col gap-0.5">
          <h1 className="text-base font-semibold">{currentConfig.title}</h1>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {currentConfig.actions.map((action, index) => {
            const variant = action.variant ?? (index === 0 ? "default" : "outline")

            if (action.kind === "create-campaign") {
              return (
                <CreateCampaignSheet
                  key="create-campaign"
                  triggerVariant={variant}
                />
              )
            }

            if (action.kind === "component") {
              return (
                <React.Fragment key={action.key}>
                  {action.render({ variant })}
                </React.Fragment>
              )
            }

            const disabled = isPending && pendingAction === action.id

            return (
              <Button
                key={action.id}
                size="sm"
                variant={variant}
                onClick={() => handleAction(action.id)}
                disabled={disabled}
              >
                {disabled ? "Working..." : action.label}
              </Button>
            )
          })}
        </div>
      </div>
    </header>
  )
}
