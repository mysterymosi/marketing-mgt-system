"use server"

import { faker } from "@faker-js/faker"

import { requireUser } from "@/lib/auth/session"
import { listCampaigns } from "@/lib/data/campaign-store"
import inventoryData from "@/lib/data/inventory.json"

type TrendDirection = "up" | "down"

export type DashboardKpi = {
  label: string
  value: string
  delta: string
  trend: TrendDirection
  helper: string
}

export type DashboardChartPoint = {
  date: string
  web: number
  retail: number
}

export type LeadStage = {
  stage: string
  prospects: number
  conversionRate: number
  delta: string
  trend: TrendDirection
}

export type ChannelPerformance = {
  name: string
  spend: number
  leads: number
  cpa: number
  trend: TrendDirection
}

export type InventoryStatus = {
  sku: string
  product: string
  location: string
  stockOnHand: number
  safetyStock: number
  status: "Healthy" | "Low" | "Critical"
  replenishmentEta: string
}

function generateTrend(): TrendDirection {
  return faker.helpers.arrayElement<TrendDirection>(["up", "down"])
}

export async function getDashboardSnapshot() {
  await requireUser()

  const kpis: DashboardKpi[] = [
    {
      label: "Marketing Qualified Leads",
      value: faker.number.int({ min: 1800, max: 5200 }).toLocaleString(),
      delta: `+${faker.number.float({ min: 6, max: 18, fractionDigits: 1 })}%`,
      trend: "up",
      helper: "Lead volume continues to rise from paid social.",
    },
    {
      label: "Active Campaigns",
      value: faker.number.int({ min: 6, max: 18 }).toString(),
      delta: `+${faker.number.int({ min: 1, max: 3 })}`,
      trend: "up",
      helper: "Two new partner pushes launched this week.",
    },
    {
      label: "Average CAC",
      value: `$${faker.number.float({ min: 35, max: 52, fractionDigits: 2 })}`,
      delta: `-${faker.number.float({ min: 3, max: 9, fractionDigits: 1 })}%`,
      trend: "down",
      helper: "Retargeting efficiencies lower acquisition costs.",
    },
    {
      label: "Sell-through Rate",
      value: `${faker.number.float({ min: 58, max: 78, fractionDigits: 1 })}%`,
      delta: `+${faker.number.float({ min: 1, max: 4, fractionDigits: 1 })}%`,
      trend: "up",
      helper: "Retail partners are replenishing faster than forecast.",
    },
  ]

  const today = new Date()
  const chartSeries: DashboardChartPoint[] = Array.from({ length: 30 }).map(
    (_, index) => {
      const date = new Date(today)
      date.setDate(today.getDate() - (29 - index))
      const web = faker.number.int({ min: 2400, max: 5200 })
      const retail = faker.number.int({ min: 1200, max: web })

      return {
        date: date.toISOString().slice(0, 10),
        web,
        retail,
      }
    },
  )

  return {
    kpis,
    chartSeries,
    campaigns: listCampaigns().slice(0, 12),
  }
}

export async function getCampaignPerformance(count = 24) {
  await requireUser()
  const campaigns = listCampaigns()
  return campaigns.slice(0, count)
}

export async function getLeadFunnelSnapshot(): Promise<LeadStage[]> {
  await requireUser()

  const base = faker.number.int({ min: 1500, max: 4000 })

  const stages: LeadStage[] = [
    {
      stage: "Awareness",
      prospects: base,
      conversionRate: faker.number.float({ min: 35, max: 55, fractionDigits: 1 }),
      delta: `+${faker.number.float({ min: 2, max: 8, fractionDigits: 1 })}%`,
      trend: "up",
    },
    {
      stage: "Consideration",
      prospects: Math.round(base * faker.number.float({ min: 0.5, max: 0.7 })),
      conversionRate: faker.number.float({ min: 25, max: 45, fractionDigits: 1 }),
      delta: `${faker.number.float({ min: -5, max: 5, fractionDigits: 1 })}%`,
      trend: generateTrend(),
    },
    {
      stage: "Evaluation",
      prospects: Math.round(base * faker.number.float({ min: 0.25, max: 0.35 })),
      conversionRate: faker.number.float({ min: 18, max: 36, fractionDigits: 1 }),
      delta: `${faker.number.float({ min: -4, max: 6, fractionDigits: 1 })}%`,
      trend: generateTrend(),
    },
    {
      stage: "Purchase",
      prospects: Math.round(base * faker.number.float({ min: 0.12, max: 0.18 })),
      conversionRate: faker.number.float({ min: 40, max: 62, fractionDigits: 1 }),
      delta: `+${faker.number.float({ min: 1, max: 5, fractionDigits: 1 })}%`,
      trend: "up",
    },
  ]

  return stages
}

export async function getChannelPerformance(): Promise<ChannelPerformance[]> {
  await requireUser()

  const channels = [
    "Paid Search",
    "Paid Social",
    "Email",
    "Retail POP",
    "Influencer",
    "SMS",
  ]

  return channels.map((name) => {
    const spend = faker.number.int({ min: 8000, max: 35000 })
    const leads = faker.number.int({ min: 140, max: 1200 })
    const cpa = spend / leads

    return {
      name,
      spend,
      leads,
      cpa: Number(cpa.toFixed(2)),
      trend: generateTrend(),
    }
  })
}

export async function getInventorySnapshot(): Promise<InventoryStatus[]> {
  await requireUser()

  const products = [...inventoryData.phones, ...inventoryData.accessories]

  return faker.helpers.multiple(
    () => {
      const product = faker.helpers.arrayElement(products)
      const stockOnHand = faker.number.int(
        product.skuPrefix ? { min: 50, max: 900 } : { min: 50, max: 600 },
      )
      const safetyStock = faker.number.int({ min: 100, max: 350 })
      const status =
        stockOnHand >= safetyStock
          ? "Healthy"
          : stockOnHand >= Math.round(safetyStock * 0.6)
            ? "Low"
            : "Critical"
      const replenishmentEta = status === "Healthy"
        ? faker.date.soon({ days: 30 })
        : faker.date.soon({ days: 10 })

      const location = faker.helpers.arrayElement([
        "HQ Warehouse",
        "Lagos Retail Hub",
        "Abuja Distribution",
        "Accra Warehouse",
        "Kumasi Hub",
      ])

      const formattedProduct = product.name

      return {
        sku: `${product.skuPrefix}-${faker.number.int({ min: 1000, max: 9999 })}`,
        product: formattedProduct,
        location,
        stockOnHand,
        safetyStock,
        status,
        replenishmentEta: replenishmentEta.toISOString().slice(0, 10),
      } satisfies InventoryStatus
    },
    { count: 14 },
  )
}
