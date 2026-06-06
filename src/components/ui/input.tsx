import * as React from "react"

import { cn } from "@/lib/utils"

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-10 w-full min-w-0 border border-white/14 bg-black/25 px-3 py-1 font-mono text-sm outline-none transition focus:border-[#d49653] disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}
