"use client"

import * as React from "react"
import { IconRefresh } from "@tabler/icons-react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"

export function RefreshButton({
  label = "Refresh data",
  size = "sm",
}: {
  label?: string
  size?: "default" | "sm" | "lg" | "icon"
}) {
  const router = useRouter()
  const [isPending, startTransition] = React.useTransition()

  const handleRefresh = React.useCallback(() => {
    startTransition(() => {
      router.refresh()
    })
  }, [router])

  return (
    <Button
      type="button"
      onClick={handleRefresh}
      size={size}
      variant="outline"
      className="gap-2"
      disabled={isPending}
    >
      <IconRefresh
        className={isPending ? "animate-spin" : undefined}
        aria-hidden="true"
      />
      {label}
    </Button>
  )
}
