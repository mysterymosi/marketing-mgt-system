export const CAMPAIGN_TYPES = [
  "Product Launch",
  "Retention",
  "B2B",
  "Field Marketing",
  "Digital",
  "Seasonal",
  "Acquisition",
] as const

export const CAMPAIGN_STATUSES = ["In Process", "Done"] as const

export const CAMPAIGN_REVIEWERS = [
  "Assign reviewer",
  "Ada Mensah",
  "Ken Adu",
  "Salma Ibeh",
  "Nina Clarke",
  "George Abah",
  "Yara Sule",
] as const

export type CampaignType = (typeof CAMPAIGN_TYPES)[number]
export type CampaignStatus = (typeof CAMPAIGN_STATUSES)[number]
export type CampaignReviewer = (typeof CAMPAIGN_REVIEWERS)[number]
