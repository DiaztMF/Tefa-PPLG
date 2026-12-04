import { cache } from "react"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { ensureStudentForUser } from "@/lib/db/queries"

export const getCachedSession = cache(async () => {
  return auth.api
    .getSession({ headers: await headers() })
    .catch(() => null)
})

export const getCachedStudent = cache(
  async (id: string, email: string, name?: string | null) => {
    return ensureStudentForUser({ id, email, name })
  }
)
