import { redirect } from "next/navigation"
import { getCachedSession } from "@/lib/auth-session"
import { ClientSubmitForm } from "@/components/client/client-submit-form"

export const dynamic = "force-dynamic"

export default async function ClientSubmitPage() {
  const session = await getCachedSession()

  if (!session) {
    redirect("/login?role=client&callbackUrl=/client/submit")
  }

  const user = session.user as { name?: string | null; email?: string | null }
  return <ClientSubmitForm defaultName={String(user.name || "")} />
}
