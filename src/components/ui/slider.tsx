"use client"

import { cn } from "@/lib/utils"

type SliderProps = {
  "aria-label"?: string
  className?: string
  max?: number
  min?: number
  onValueChange?: (value: number[]) => void
  step?: number
  value?: number[]
}

export function Slider({
  className,
  max = 100,
  min = 0,
  onValueChange,
  step = 1,
  value = [min],
  ...props
}: SliderProps) {
  return (
    <input
      className={cn("h-4 w-full accent-[#d49653]", className)}
      max={max}
      min={min}
      step={step}
      type="range"
      value={value[0] ?? min}
      onChange={(event) => onValueChange?.([Number(event.target.value)])}
      {...props}
    />
  )
}
