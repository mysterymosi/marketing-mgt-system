"use server"

import { revalidatePath } from "next/cache"

import { requireUser } from "@/lib/auth/session"
import { listCampaigns } from "@/lib/data/campaign-store"
import {
  getChannelPerformance,
  getDashboardSnapshot,
  getInventorySnapshot,
  getLeadFunnelSnapshot,
} from "@/lib/data/dashboard"

function toCsv(rows: (string | number)[][]) {
  return rows
    .map((row) =>
      row
        .map((value) => {
          const stringValue = String(value ?? "")
          if (stringValue.includes(",") || stringValue.includes("\"")) {
            return `"${stringValue.replace(/"/g, '""')}"`
          }
          return stringValue
        })
        .join(","),
    )
    .join("\n")
}

export async function exportOverviewReportAction() {
  await requireUser()
  const snapshot = await getDashboardSnapshot()

  const kpiRows: (string | number)[][] = [["Metric", "Value", "Delta"]]
  snapshot.kpis.forEach((kpi) => {
    kpiRows.push([kpi.label, kpi.value, kpi.delta])
  })

  const chartRows: (string | number)[][] = [["Date", "Digital", "Retail"]]
  snapshot.chartSeries.forEach((point) => {
    chartRows.push([point.date, point.web, point.retail])
  })

  const campaignsRows: (string | number)[][] = [["Name", "Type", "Status", "Target", "Current", "Reviewer"]]
  snapshot.campaigns.forEach((campaign) => {
    campaignsRows.push([
      campaign.header,
      campaign.type,
      campaign.status,
      campaign.target,
      campaign.limit,
      campaign.reviewer,
    ])
  })

  const csvSections = [
    toCsv(kpiRows),
    "",
    toCsv(chartRows),
    "",
    toCsv(campaignsRows),
  ]

  return csvSections.join("\n")
}

export async function exportCampaignsReportAction() {
  await requireUser()
  const campaigns = listCampaigns()
  const rows: (string | number)[][] = [["Name", "Type", "Status", "Target", "Current", "Reviewer"]]
  campaigns.forEach((campaign) => {
    rows.push([
      campaign.header,
      campaign.type,
      campaign.status,
      campaign.target,
      campaign.limit,
      campaign.reviewer,
    ])
  })
  return toCsv(rows)
}

export async function exportLeadFunnelReportAction() {
  await requireUser()
  const stages = await getLeadFunnelSnapshot()
  const rows: (string | number)[][] = [["Stage", "Prospects", "Conversion Rate", "Delta", "Trend"]]
  stages.forEach((stage) => {
    rows.push([stage.stage, stage.prospects, `${stage.conversionRate}%`, stage.delta, stage.trend])
  })
  return toCsv(rows)
}

export async function exportChannelSummaryReportAction() {
  await requireUser()
  const channels = await getChannelPerformance()
  const rows: (string | number)[][] = [["Channel", "Spend", "Leads", "CPA", "Trend"]]
  channels.forEach((channel) => {
    rows.push([
      channel.name,
      channel.spend,
      channel.leads,
      channel.cpa,
      channel.trend,
    ])
  })
  return toCsv(rows)
}

export async function exportInventoryReportAction() {
  await requireUser()
  const stock = await getInventorySnapshot()
  const rows: (string | number)[][] = [[
    "SKU",
    "Product",
    "Location",
    "On Hand",
    "Safety Stock",
    "Status",
    "Next Replenishment",
  ]]
  stock.forEach((item) => {
    rows.push([
      item.sku,
      item.product,
      item.location,
      item.stockOnHand,
      item.safetyStock,
      item.status,
      item.replenishmentEta,
    ])
  })
  return toCsv(rows)
}

export async function syncCrmAction() {
  await requireUser()
  await new Promise((resolve) => setTimeout(resolve, 900))
  revalidatePath("/leads")
  return { status: "success", message: "CRM synced. Lead funnel refreshed." }
}

export async function adjustBudgetsAction(formData: FormData) {
  await requireUser()
  await new Promise((resolve) => setTimeout(resolve, 900))
  revalidatePath("/channels")
  revalidatePath("/")
  const channelEntry = formData.get("channel")
  const channel = typeof channelEntry === "string" && channelEntry.trim().length > 0 ? channelEntry : "Channel"
  return { status: "success", message: `${channel} budgets updated.` }
}

export async function createPurchaseOrderAction(formData: FormData) {
  await requireUser()
  await new Promise((resolve) => setTimeout(resolve, 900))
  revalidatePath("/inventory")
  const skuEntry = formData.get("sku")
  const sku = typeof skuEntry === "string" ? skuEntry : ""
  return {
    status: "success",
    message: sku ? `Purchase order created for ${sku}.` : "Purchase order created.",
  }
}
