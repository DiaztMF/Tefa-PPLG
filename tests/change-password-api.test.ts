import test, { mock } from "node:test"
import assert from "node:assert/strict"
import { NextRequest } from "next/server"

let currentSession: { user: { id: string; email: string } } | null = null
let changePasswordCalled = false
let updatedMustChangePassword: boolean | undefined
let rateLimited = false

mock.module("@/lib/auth", {
  namedExports: {
    auth: {
      api: {
        getSession: async () => currentSession,
        changePassword: async () => {
          changePasswordCalled = true
        },
      },
    },
  },
})

mock.module("@/lib/rate-limit", {
  namedExports: {
    isRateLimited: async () => rateLimited,
  },
})

mock.module("@/lib/db", {
  namedExports: {
    isDatabaseConfigured: () => true,
    db: {
      update: () => ({
        set: (values: { mustChangePassword?: boolean }) => {
          updatedMustChangePassword = values.mustChangePassword
          return {
            where: async () => [],
          }
        },
      }),
    },
  },
})

mock.module("@/lib/db/schema", {
  namedExports: {
    user: { id: "id" },
  },
})

const { POST } = await import("../app/api/account/change-password/route")

function makeRequest(body: Record<string, unknown>) {
  return new NextRequest("http://localhost:3000/api/account/change-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
}

test("POST /api/account/change-password rejects unauthenticated user with 401", async () => {
  currentSession = null
  rateLimited = false
  const res = await POST(
    makeRequest({ currentPassword: "password", newPassword: "newpassword123" })
  )
  assert.equal(res.status, 401)
})

test("POST /api/account/change-password returns 429 when rate limited", async () => {
  currentSession = { user: { id: "u1", email: "a@b.com" } }
  rateLimited = true
  const res = await POST(
    makeRequest({ currentPassword: "password", newPassword: "newpassword123" })
  )
  assert.equal(res.status, 429)
  rateLimited = false
})

test("POST /api/account/change-password rejects short password with 400", async () => {
  currentSession = { user: { id: "u1", email: "a@b.com" } }
  const res = await POST(
    makeRequest({ currentPassword: "password", newPassword: "short" })
  )
  assert.equal(res.status, 400)
})

test("POST /api/account/change-password rejects identical password with 400", async () => {
  currentSession = { user: { id: "u1", email: "a@b.com" } }
  const res = await POST(
    makeRequest({ currentPassword: "password", newPassword: "password" })
  )
  assert.equal(res.status, 400)
})

test("POST /api/account/change-password updates password and clears mustChangePassword", async () => {
  currentSession = { user: { id: "u1", email: "a@b.com" } }
  changePasswordCalled = false
  updatedMustChangePassword = undefined

  const res = await POST(
    makeRequest({ currentPassword: "password", newPassword: "PasswordBaru123" })
  )
  assert.equal(res.status, 200)
  assert.equal(changePasswordCalled, true)
  assert.equal(updatedMustChangePassword, false)
})
