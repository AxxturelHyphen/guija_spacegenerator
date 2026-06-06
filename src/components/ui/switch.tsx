"use client"

import { cn } from "@/lib/utils"

type SwitchProps = {
  "aria-label"?: string
  checked: boolean
  className?: string
  disabled?: boolean
  onCheckedChange?: (checked: boolean) => void
}

export function Switch({
  checked,
  className,
  disabled,
  onCheckedChange,
  ...props
}: SwitchProps) {
  return (
    <button
      aria-checked={checked}
      className={cn(
        "relative h-5 w-9 border border-white/14 bg-white/10 transition disabled:opacity-45",
        checked && "bg-[#d8cbb8]",
        className
      )}
      disabled={disabled}
      role="switch"
      type="button"
      onClick={() => onCheckedChange?.(!checked)}
      {...props}
    >
      <span
        className={cn(
          "absolute left-0.5 top-0.5 h-3.5 w-3.5 bg-[#dfdad5] transition",
          checked && "translate-x-4 bg-[#171514]"
        )}
      />
    </button>
  )
}
