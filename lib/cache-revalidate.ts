import { revalidatePath } from "next/cache";

/**
 * Revalidates a Next.js ISR route safely, ignoring errors when invoked
 * outside a Next.js request context (such as unit tests).
 */
export function safeRevalidatePath(path: string, type?: "page" | "layout") {
  try {
    revalidatePath(path, type);
  } catch {
    // Ignore outside Next.js runtime (e.g. tsx unit tests)
  }
}
