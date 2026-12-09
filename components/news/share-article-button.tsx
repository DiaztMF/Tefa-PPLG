"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ShareArticleButtonProps {
  title: string;
}

export function ShareArticleButton({ title }: ShareArticleButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
    } catch {
      // Fallback to clipboard copy if user cancels or share fails
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleShare}
      className="h-8 rounded-full px-3 text-xs"
    >
      {copied ? (
        <>
          <Check className="mr-1.5 h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
          Tautan Disalin
        </>
      ) : (
        <>
          <Share2 className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
          Bagikan
        </>
      )}
    </Button>
  );
}
