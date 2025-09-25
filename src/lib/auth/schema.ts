export type AuthFormState = {
  status: "idle" | "error"
  message?: string
}

export const INITIAL_AUTH_STATE: AuthFormState = {
  status: "idle",
}
