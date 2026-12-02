import assert from "node:assert/strict"
import { mock, test } from "node:test"
import { NextRequest } from "next/server"

let databaseConfigured = true
let session: { user: { id: string; role: string; email: string; name?: string } } | null = null
let briefRow: {
  id: string
  name: string
  org: string | null
  whatsapp: string
  service: string
  budget: string
  briefText: string
  trackingToken: string
  status: string
  userId: string | null
  createdAt: Date
} | null = null

const signUpBodies: Record<string, unknown>[] = []
const updatedStudentPayloads: Record<string, unknown>[] = []

mock.module("@/lib/auth", {
  namedExports: {
    auth: {
      api: {
        getSession: async () => session,
        signUpEmail: async ({ body }: { body: Record<string, unknown> }) => {
          signUpBodies.push(body)
          return { user: { id: "new-client-1", ...body } }
        },
      },
    },
  },
})

mock.module("@/lib/rate-limit", {
  namedExports: {
    isRateLimited: async () => false,
    getClientIp: () => "127.0.0.1",
  },
})

mock.module("@/lib/db/queries", {
  namedExports: {
    ensureStudentForUser: async () => ({
      id: "std-01",
      name: "Siswa Demo",
      avatar: "",
      bio: "",
      entryYear: 2025,
      email: "siswa@tefa.sch.id",
      skills: [],
    }),
  },
})

mock.module("@/lib/db", {
  namedExports: {
    isDatabaseConfigured: () => databaseConfigured,
    db: {
      select: () => ({
        from: () => ({
          where: () => ({
            limit: async () => (briefRow ? [briefRow] : []),
          }),
        }),
      }),
      update: () => ({
        set: (values: Record<string, unknown>) => {
          updatedStudentPayloads.push(values)
          return {
            where: async () => {},
          }
        },
      }),
    },
  },
})

const { POST: registerClient } = await import("../app/api/client/register/route")
const { POST: claimBrief } = await import("../app/api/client/briefs/claim/route")
const { DELETE: deleteBrief } = await import("../app/api/brief/[id]/route")
const { PATCH: patchStudentProfile } = await import("../app/api/student/profile/route")

test("client register forces role to klien and validates password length", async () => {
  databaseConfigured = true
  signUpBodies.length = 0

  const badRes = await registerClient(
    new NextRequest("http://localhost/api/client/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Klien", email: "klien@test.com", password: "short" }),
    })
  )
  assert.equal(badRes.status, 400)

  const okRes = await registerClient(
    new NextRequest("http://localhost/api/client/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Klien",
        email: "KLIEN@test.com",
        password: "password123",
        role: "admin",
      }),
    })
  )
  assert.equal(okRes.status, 200)
  assert.equal(signUpBodies[0]?.role, "klien")
  assert.equal(signUpBodies[0]?.email, "klien@test.com")
})

test("client brief claim rejects briefs owned by another user", async () => {
  databaseConfigured = true
  session = { user: { id: "client-1", role: "klien", email: "c1@test.com" } }
  briefRow = {
    id: "brief-1",
    name: "Other",
    org: null,
    whatsapp: "08123",
    service: "Web Development",
    budget: "5 - 15 Juta",
    briefText: "Test",
    trackingToken: "tok-123",
    status: "Baru",
    userId: "client-2",
    createdAt: new Date("2026-12-01T00:00:00Z"),
  }

  const res = await claimBrief(
    new NextRequest("http://localhost/api/client/briefs/claim", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ trackingToken: "tok-123" }),
    })
  )
  assert.equal(res.status, 403)
})

test("student profile PATCH updates complementary fields only", async () => {
  databaseConfigured = true
  session = { user: { id: "siswa-1", role: "siswa", email: "s1@test.com" } }
  updatedStudentPayloads.length = 0

  const res = await patchStudentProfile(
    new NextRequest("http://localhost/api/student/profile", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Hacked Name",
        entryYear: 1999,
        bio: "Fullstack developer",
        skills: ["Next.js", "PostgreSQL"],
        github: "https://github.com/siswa",
      }),
    })
  )

  assert.equal(res.status, 200)
  assert.equal(updatedStudentPayloads[0]?.bio, "Fullstack developer")
  assert.equal("name" in (updatedStudentPayloads[0] ?? {}), false)
  assert.equal("entryYear" in (updatedStudentPayloads[0] ?? {}), false)
})

test("DELETE /api/brief/[id] rejects non-owner client with 403", async () => {
  databaseConfigured = true
  session = { user: { id: "client-1", role: "klien", email: "c1@test.com" } }
  briefRow = {
    id: "brief-1",
    name: "Other",
    org: null,
    whatsapp: "08123",
    service: "Web Development",
    budget: "5 - 15 Juta",
    briefText: "Test",
    trackingToken: "tok-123",
    status: "Baru",
    userId: "client-2",
    createdAt: new Date("2026-12-01T00:00:00Z"),
  }

  const res = await deleteBrief(
    new NextRequest("http://localhost/api/brief/brief-1", { method: "DELETE" }),
    { params: Promise.resolve({ id: "brief-1" }) }
  )
  assert.equal(res.status, 403)
})

test("DELETE /api/brief/[id] rejects non-Baru brief for owner with 403", async () => {
  databaseConfigured = true
  session = { user: { id: "client-1", role: "klien", email: "c1@test.com" } }
  briefRow = {
    id: "brief-1",
    name: "Mine",
    org: null,
    whatsapp: "08123",
    service: "Web Development",
    budget: "5 - 15 Juta",
    briefText: "Test",
    trackingToken: "tok-123",
    status: "Diproses",
    userId: "client-1",
    createdAt: new Date("2026-12-01T00:00:00Z"),
  }

  const res = await deleteBrief(
    new NextRequest("http://localhost/api/brief/brief-1", { method: "DELETE" }),
    { params: Promise.resolve({ id: "brief-1" }) }
  )
  assert.equal(res.status, 403)
})
