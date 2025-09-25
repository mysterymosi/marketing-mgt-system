import { faker } from "@faker-js/faker"

import {
  CAMPAIGN_REVIEWERS,
  CAMPAIGN_STATUSES,
  CAMPAIGN_TYPES,
  type CampaignReviewer,
  type CampaignStatus,
  type CampaignType,
} from "@/lib/data/campaign-constants"
import { campaignRowSchema, type CampaignRow } from "@/lib/schemas/campaign"

let campaigns: CampaignRow[] = Array.from({ length: 16 }, generateCampaign)

function generateCampaign(): CampaignRow {
  const type = faker.helpers.arrayElement(CAMPAIGN_TYPES)
  const status = faker.helpers.arrayElement(CAMPAIGN_STATUSES)
  const reviewer = faker.helpers.arrayElement(CAMPAIGN_REVIEWERS)

  return campaignRowSchema.parse({
    id: faker.number.int({ min: 1000, max: 9999 }),
    header: faker.company.catchPhrase(),
    type,
    status,
    target: faker.number.int({ min: 1500, max: 6000 }).toString(),
    limit: faker.number.int({ min: 1200, max: 5800 }).toString(),
    reviewer,
  })
}

export function listCampaigns() {
  return [...campaigns]
}

export function addCampaign({
  name,
  type,
  status,
  target,
  limit,
  reviewer,
}: {
  name: string
  type: CampaignType
  status: CampaignStatus
  target: number
  limit: number
  reviewer: CampaignReviewer
}) {
  const newCampaign = campaignRowSchema.parse({
    id: faker.number.int({ min: 1000, max: 9999 }),
    header: name,
    type,
    status,
    target: Math.max(target, 0).toString(),
    limit: Math.max(limit, 0).toString(),
    reviewer,
  })

  campaigns = [newCampaign, ...campaigns]
  return newCampaign
}

export function resetCampaigns() {
  campaigns = Array.from({ length: 16 }, generateCampaign)
}

export const campaignDefaults = {
  types: CAMPAIGN_TYPES,
  statuses: CAMPAIGN_STATUSES,
  reviewers: CAMPAIGN_REVIEWERS,
}
