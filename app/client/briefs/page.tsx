import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { getBriefsByUser } from "@/lib/db/queries"
import { ClientBriefsView } from "@/components/client/client-briefs-view"

export const dynamic = "force-dynamic"

export default async function ClientBriefsPage() {
  const session = await auth.api
    .getSession({ headers: await headers() })
    .catch(() => null)

  if (!session) {
    redirect("/login?role=client&callbackUrl=/client/briefs")
  }

  const user = session.user as { id: string }
  const briefs = await getBriefsByUser(String(user.id))
  const whatsappNumber =
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "6281234567890"

  return (
    <ClientBriefsView
      initialBriefs={briefs}
      whatsappNumber={whatsappNumber}
    />
  )
}
