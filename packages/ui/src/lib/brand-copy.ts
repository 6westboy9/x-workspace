export const poweredBy = (brand: string, locale: "zh-CN" | "en") =>
  locale === "en" ? `Powered by ${brand}` : `由 ${brand} 提供支持`;
