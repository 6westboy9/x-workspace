import { useComponentLocale } from "../../lib/component-locale";
import type { CSSProperties } from "react";
import { Toaster as Sonner, toast, type ToasterProps } from "sonner";
export function Toaster({
  theme = "system",
  toastOptions,
  ...props
}: ToasterProps) {
  const { t } = useComponentLocale();
  return (
    <Sonner
      theme={theme}
      containerAriaLabel={t("Notifications")}
      toastOptions={{ closeButtonAriaLabel: t("Close toast"), ...toastOptions }}
      className="toaster group"
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
        } as CSSProperties
      }
      {...props}
    />
  );
}
export { toast };
