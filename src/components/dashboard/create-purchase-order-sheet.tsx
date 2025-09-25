"use client"

import * as React from "react"
import { useTransition } from "react"

import { createPurchaseOrderAction } from "@/lib/actions/export"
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

type CreatePurchaseOrderSheetProps = {
  triggerVariant?: "default" | "outline"
}

export function CreatePurchaseOrderSheet({ triggerVariant = "default" }: CreatePurchaseOrderSheetProps) {
  const [open, setOpen] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const formRef = React.useRef<HTMLFormElement>(null)

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)

    startTransition(async () => {
      const result = await createPurchaseOrderAction(formData)
      if (result.status === "success") {
        toast.success(result.message)
        setError(null)
        formRef.current?.reset()
        setOpen(false)
      } else {
        setError(result.message ?? "Unable to create purchase order.")
        toast.error(result.message ?? "Unable to create purchase order")
      }
    })
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button className="cursor-pointer" size="sm" variant={triggerVariant}>
          Create purchase order
        </Button>
      </SheetTrigger>
      <SheetContent className="space-y-6 sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Create purchase order</SheetTitle>
          <SheetDescription>
            Submit a simulated purchase order to replenish device inventory. This does not persist data.
          </SheetDescription>
        </SheetHeader>
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-4 px-4">
          <div className="space-y-2">
            <Label htmlFor="sku">SKU</Label>
            <Input id="sku" name="sku" placeholder="UDEC-1234" disabled={isPending} required />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity</Label>
              <Input id="quantity" name="quantity" type="number" min={1} placeholder="250" required disabled={isPending} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="destination">Destination</Label>
              <Input id="destination" name="destination" placeholder="Lagos Retail Hub" disabled={isPending} required />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Input id="notes" name="notes" placeholder="Include accessories" disabled={isPending} />
          </div>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <SheetFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Submitting..." : "Submit order"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
