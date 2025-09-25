"use client"

import * as React from "react"
import { useTransition } from "react"

import { adjustBudgetsAction } from "@/lib/actions/export"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { toast } from "sonner"

type AdjustBudgetsSheetProps = {
  triggerVariant?: "default" | "outline"
}

export function AdjustBudgetsSheet({ triggerVariant = "default" }: AdjustBudgetsSheetProps) {
  const [open, setOpen] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const formRef = React.useRef<HTMLFormElement>(null)

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)

    startTransition(async () => {
      const result = await adjustBudgetsAction(formData)
      if (result.status === "success") {
        toast.success(result.message)
        setError(null)
        formRef.current?.reset()
        setOpen(false)
      } else {
        setError(result.message ?? "Unable to adjust budgets.")
        toast.error(result.message ?? "Unable to adjust budgets")
      }
    })
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button className="cursor-pointer" size="sm" variant={triggerVariant}>
          Adjust budgets
        </Button>
      </SheetTrigger>
      <SheetContent className="space-y-6 sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Adjust channel budgets</SheetTitle>
          <SheetDescription>
            Reallocate spend for priority marketing channels. These changes are mocked and reset on refresh.
          </SheetDescription>
        </SheetHeader>
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-4 px-4">
          <div className="space-y-2">
            <Label htmlFor="channel">Channel</Label>
            <Input id="channel" name="channel" placeholder="Paid Social" disabled={isPending} required />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="currentBudget">Current budget ($)</Label>
              <Input
                id="currentBudget"
                name="currentBudget"
                type="number"
                min={0}
                placeholder="12000"
                disabled={isPending}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="newBudget">Proposed budget ($)</Label>
              <Input
                id="newBudget"
                name="newBudget"
                type="number"
                min={0}
                placeholder="15000"
                disabled={isPending}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Input id="notes" name="notes" placeholder="Focus on flagship launch" disabled={isPending} />
          </div>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <SheetFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : "Save adjustments"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
