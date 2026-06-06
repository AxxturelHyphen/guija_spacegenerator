import * as React from "react"

import { cn } from "@/lib/utils"

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  size?: "default" | "sm" | "icon-sm"
  variant?: "default" | "secondary" | "ghost" | "outline" | "destructive"
}

export function Button({
  className,
  size = "default",
  variant = "default",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-2 border font-mono text-xs font-semibold uppercase transition disabled:pointer-events-none disabled:opacity-45",
        variant === "default" && "border-[#d8cbb8] bg-[#d8cbb8] text-[#171514] hover:bg-[#d49653]",
        variant === "secondary" && "border-white/14 bg-white/[0.055] text-[#dfdad5] hover:bg-white/10",
        variant === "ghost" && "border-transparent bg-transparent text-[#dfdad5] hover:bg-white/10",
        variant === "outline" && "border-white/18 bg-transparent text-[#dfdad5] hover:bg-white/10",
        variant === "destructive" && "border-red-400/30 bg-red-500/10 text-red-100",
        size === "default" && "h-10 px-4",
        size === "sm" && "h-8 px-3 text-[0.68rem]",
        size === "icon-sm" && "h-8 w-8 p-0",
        className
      )}
      {...props}
    />
  )
}
