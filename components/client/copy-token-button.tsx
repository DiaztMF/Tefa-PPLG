"use client"

import { useState } from "react"
import { Check, Copy } from "lucide-react"
import { Button } from "@/components/ui/button"

interface CopyTokenButtonProps {
  token: string
}

export function CopyTokenButton({ token }: CopyTokenButtonProps) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(token)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleCopy}
      className="h-7 rounded-full px-2.5 text-[11px]"
    >
      {copied ? (
        <>
          <Check className="mr-1 h-3 w-3 text-emerald-600" />
          Disalin
        </>
      ) : (
        <>
          <Copy className="mr-1 h-3 w-3" />
          Salin
        </>
      )}
    </Button>
  )
}
