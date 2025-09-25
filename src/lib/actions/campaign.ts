"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import {
  CAMPAIGN_REVIEWERS,
  CAMPAIGN_STATUSES,
  CAMPAIGN_TYPES,
} from "@/lib/data/campaign-constants";
import { addCampaign } from "@/lib/data/campaign-store";

export type CreateCampaignResult = {
  status: "success" | "error";
  message?: string;
};

const formSchema = z.object({
  name: z.string().min(3, "Campaign name must be at least 3 characters."),
  type: z.enum(CAMPAIGN_TYPES),
  status: z.enum(CAMPAIGN_STATUSES),
  target: z.coerce
    .number({ message: "Enter a numeric target." })
    .int()
    .positive("Target must be greater than zero."),
  limit: z.coerce
    .number({ message: "Enter a numeric limit." })
    .int()
    .positive("Limit must be greater than zero."),
  reviewer: z.enum(CAMPAIGN_REVIEWERS),
});

export async function createCampaignAction(
  formData: FormData
): Promise<CreateCampaignResult> {
  const parsed = formSchema.safeParse({
    name: formData.get("name"),
    type: formData.get("type"),
    status: formData.get("status"),
    target: formData.get("target"),
    limit: formData.get("limit"),
    reviewer: formData.get("reviewer"),
  });

  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Invalid campaign data.";
    return { status: "error", message };
  }

  const { limit, target, ...rest } = parsed.data;

  try {
    addCampaign({
      name: rest.name,
      type: rest.type,
      status: rest.status,
      reviewer: rest.reviewer,
      target,
      limit,
    });
  } catch (error) {
    console.error("Failed to create campaign", error);
    return { status: "error", message: "Unable to create campaign." };
  }

  revalidatePath("/campaigns");
  revalidatePath("/");

  return { status: "success" };
}
