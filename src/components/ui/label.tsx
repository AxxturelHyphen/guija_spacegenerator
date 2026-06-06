import * as React from "react"

import { cn } from "@/lib/utils"

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn("block text-sm font-medium leading-none text-[#dfdad5]", className)}
      {...props}
    />
  )
}
