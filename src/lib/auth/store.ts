import { faker } from "@faker-js/faker"

type Role = "admin" | "manager" | "analyst"

export type MockUser = {
  id: string
  name: string
  email: string
  password: string
  role: Role
}

const userStore = new Map<string, MockUser>()

function seedUsers() {
  const seed = {
    id: faker.string.uuid(),
    name: "Demo Admin",
    email: "demo@udec.com",
    password: "password123",
    role: "admin" as Role,
  }

  userStore.set(seed.email, seed)

  faker.helpers.multiple(
    () => {
      const firstName = faker.person.firstName()
      const lastName = faker.person.lastName()
      const email = faker.internet.email({ firstName, lastName, provider: "udec.com" })

      const user: MockUser = {
        id: faker.string.uuid(),
        name: `${firstName} ${lastName}`,
        email: email.toLowerCase(),
        password: faker.internet.password({ length: 10 }),
        role: faker.helpers.arrayElement<Role>(["admin", "manager", "analyst"]),
      }

      userStore.set(user.email, user)
    },
    { count: 5 },
  )
}

seedUsers()

export function findUserByEmail(email: string) {
  return userStore.get(email.toLowerCase()) ?? null
}

export function upsertUser(user: MockUser) {
  userStore.set(user.email.toLowerCase(), user)
}

export function createUser({
  name,
  email,
  password,
}: {
  name: string
  email: string
  password: string
}) {
  const user: MockUser = {
    id: faker.string.uuid(),
    name,
    email: email.toLowerCase(),
    password,
    role: faker.helpers.arrayElement<Role>(["manager", "analyst"]),
  }

  upsertUser(user)

  return user
}
