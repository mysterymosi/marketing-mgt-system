"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { createCampaignAction } from "@/lib/actions/campaign"
import {
  CAMPAIGN_REVIEWERS,
  CAMPAIGN_STATUSES,
  CAMPAIGN_TYPES,
} from "@/lib/data/campaign-constants"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

export function CreateCampaignSheet({
  triggerLabel = "New campaign",
  triggerVariant = "default",
}: {
  triggerLabel?: string
  triggerVariant?: "default" | "outline"
}) {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [isPending, startTransition] = React.useTransition()
  const formRef = React.useRef<HTMLFormElement>(null)

  const handleSubmit = React.useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      const formData = new FormData(event.currentTarget)

      startTransition(async () => {
        const result = await createCampaignAction(formData)

        if (result.status === "success") {
          toast.success("Campaign created")
          setError(null)
          formRef.current?.reset()
          setOpen(false)
          router.refresh()
        } else {
          const message = result.message ?? "Unable to create campaign."
          setError(message)
          toast.error(message)
        }
      })
    },
    [router],
  )

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button className="cursor-pointer" size="sm" variant={triggerVariant}>
          {triggerLabel}
        </Button>
      </SheetTrigger>
      <SheetContent className="space-y-6 sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Create campaign</SheetTitle>
          <SheetDescription>
            Define the basics of the marketing push. You can edit the record later from the campaign list.
          </SheetDescription>
        </SheetHeader>
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-5 px-4">
          <div className="space-y-2">
            <Label htmlFor="name">Campaign name</Label>
            <Input id="name" name="name" placeholder="Q4 Flagship Launch" required disabled={isPending} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="type">Type</Label>
              <Select name="type" defaultValue={CAMPAIGN_TYPES[0]} disabled={isPending}>
                <SelectTrigger id="type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {CAMPAIGN_TYPES.map((type) => (
                    <SelectItem key={type} value={type} className="rounded-lg">
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select name="status" defaultValue={CAMPAIGN_STATUSES[0]} disabled={isPending}>
                <SelectTrigger id="status">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {CAMPAIGN_STATUSES.map((status) => (
                    <SelectItem key={status} value={status} className="rounded-lg">
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="target">Target (units)</Label>
              <Input
                id="target"
                name="target"
                type="number"
                min={0}
                placeholder="4000"
                required
                disabled={isPending}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="limit">Current performance (units)</Label>
              <Input
                id="limit"
                name="limit"
                type="number"
                min={0}
                placeholder="3500"
                required
                disabled={isPending}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="reviewer">Reviewer</Label>
            <Select name="reviewer" defaultValue={CAMPAIGN_REVIEWERS[0]} disabled={isPending}>
              <SelectTrigger id="reviewer">
                <SelectValue placeholder="Select reviewer" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                {CAMPAIGN_REVIEWERS.map((reviewer) => (
                  <SelectItem key={reviewer} value={reviewer} className="rounded-lg">
                    {reviewer}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <SheetFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Creating..." : "Create campaign"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
