"use client"

import { usePageTheme } from "@/lib/theme"
import { Toaster as Sonner, ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  const theme = usePageTheme()

  return (
    <Sonner
      theme={theme}
      className="toaster group"
      position="bottom-center"
      mobileOffset={{ bottom: "calc(5rem + env(safe-area-inset-bottom))" }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
