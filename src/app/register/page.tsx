import { redirect } from "next/navigation"

import { RegisterForm } from "@/components/register-form"
import { getCurrentUser } from "@/lib/auth/session"

export default async function Page() {
  const session = await getCurrentUser()

  if (session) {
    redirect("/")
  }

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <RegisterForm />
      </div>
    </div>
  )
}
