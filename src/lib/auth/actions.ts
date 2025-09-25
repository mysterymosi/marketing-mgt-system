"use server"

import { faker } from "@faker-js/faker"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

import type { AuthFormState } from "./schema"
import { createSession, destroySession, getCurrentUser } from "./session"
import { createUser, findUserByEmail } from "./store"

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function loginAction(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  await sleep(faker.number.int({ min: 400, max: 900 }))

  const email = String(formData.get("email") ?? "").toLowerCase().trim()
  const password = String(formData.get("password") ?? "")

  if (!email || !email.includes("@")) {
    return {
      status: "error",
      message: "Please provide a valid email address.",
    }
  }

  if (!password || password.length < 6) {
    return {
      status: "error",
      message: "Password must be at least 6 characters long.",
    }
  }

  const user = findUserByEmail(email)

  if (!user || user.password !== password) {
    return {
      status: "error",
      message: "Invalid credentials. Try the demo account or register first.",
    }
  }

  const token = faker.string.uuid()

  await createSession(user, token)

  redirect("/")
}

export async function registerAction(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  await sleep(faker.number.int({ min: 500, max: 1100 }))

  const name = String(formData.get("name") ?? "").trim()
  const email = String(formData.get("email") ?? "").toLowerCase().trim()
  const password = String(formData.get("password") ?? "")
  const confirmPassword = String(formData.get("confirmPassword") ?? "")

  if (!name) {
    return {
      status: "error",
      message: "Add your full name to continue.",
    }
  }

  if (!email || !email.includes("@")) {
    return {
      status: "error",
      message: "Please provide a valid email address.",
    }
  }

  if (password.length < 6) {
    return {
      status: "error",
      message: "Password must be at least 6 characters long.",
    }
  }

  if (password !== confirmPassword) {
    return {
      status: "error",
      message: "Passwords do not match.",
    }
  }

  const existing = findUserByEmail(email)

  if (existing) {
    return {
      status: "error",
      message: "An account already exists for this email. Try logging in instead.",
    }
  }

  const newUser = createUser({ name, email, password })
  const token = faker.string.alphanumeric({ length: 32 })

  await createSession(newUser, token)

  redirect("/")
}

export async function logoutAction() {
  await sleep(faker.number.int({ min: 200, max: 400 }))
  await destroySession()
  redirect("/login")
}

export async function getRequestSummary() {
  const user = await getCurrentUser()
  const incomingHeaders = await headers()
  const userAgent = incomingHeaders.get("user-agent") ?? "unknown"

  return {
    user,
    userAgent,
  }
}
