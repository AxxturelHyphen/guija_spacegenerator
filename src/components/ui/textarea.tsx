import * as React from "react"

import { cn } from "@/lib/utils"

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-20 w-full border border-white/14 bg-black/25 px-3 py-2 font-mono text-sm outline-none transition focus:border-[#d49653] disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}
