import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { cache } from "react"

import type { MockUser } from "./store"

export const SESSION_COOKIE = "udec-session"

export type SessionUser = {
  userId: string
  name: string
  email: string
  role: string
  token: string
}

export async function createSession(user: MockUser, token: string) {
  const cookieStore = await cookies()

  cookieStore.set(SESSION_COOKIE, JSON.stringify({
    userId: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    token,
  }), {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 8, // 8 hours
  })
}

export async function destroySession() {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE)
}

export const getCurrentUser = cache(async () => {
  const cookieStore = await cookies()
  const raw = cookieStore.get(SESSION_COOKIE)?.value

  if (!raw) {
    return null
  }

  try {
    return JSON.parse(raw) as SessionUser
  } catch (error) {
    console.error("Failed to parse session cookie", error)
    await destroySession()
    return null
  }
})

export async function requireUser() {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/login")
  }

  return user
}
