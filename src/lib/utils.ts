import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// The type roles in globals.css (text-meta, text-body …) are font sizes. Without this, tailwind-merge reads them as
// colours and drops them when a colour such as text-ink-muted follows.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: ["page-title", "focus-title", "figure", "key-value", "list-title", "body", "meta", "section-label", "label"] }],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
