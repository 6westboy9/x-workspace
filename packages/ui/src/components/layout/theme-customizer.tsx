import { useComponentLocale } from "../../lib/component-locale";
import {
  PaletteIcon,
  RefreshCcwIcon,
  CircleHelpIcon,
  BanIcon,
} from "lucide-react";
import { Button } from "../ui/button";
import { Popover, PopoverTrigger, PopoverContent } from "../ui/popover";
import { Label } from "../ui/label";
import { ScrollArea } from "../ui/scroll-area";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectLabel,
  SelectItem,
} from "../ui/select";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { useId, useState } from "react";
import {
  themeDocumentationURL,
  type ThemeConfiguration,
} from "../../lib/theme-settings";
import { Tooltip, TooltipTrigger, TooltipContent } from "../ui/tooltip";
export type { ThemeConfiguration } from "../../lib/theme-settings";
export interface ThemeCustomizerProps {
  settings: ThemeConfiguration;
  onOpenDocumentation?: () => Promise<void> | void;
  onChange: (settings: Partial<ThemeConfiguration>) => void;
  onReset: () => void;
  changed: boolean;
  presets: { value: string; label: string; primary: string }[];
  fonts: { value: string; label: string; variable: string; group: string }[];
}
const optionClass =
  "has-data-checked:bg-accent has-[:focus-visible]:ring-ring/50 has-[:focus-visible]:ring-2 relative flex flex-col items-center gap-3 border px-2 py-2 text-center shadow-xs transition-[color,box-shadow] outline-none not-last:border-r-0 first:rounded-l-md last:rounded-r-md";
export function ThemeCustomizer({
  settings,
  onChange,
  onReset,
  changed,
  presets,
  fonts,
  onOpenDocumentation,
}: ThemeCustomizerProps) {
  const uid = useId();
  const [documentationError, setDocumentationError] = useState(false);
  const { t, format, locale } = useComponentLocale();
  const openDocumentation = async () => {
    setDocumentationError(false);
    try {
      await onOpenDocumentation?.();
    } catch {
      setDocumentationError(true);
    }
  };
  const selectedPreset = presets.find(
      (item) => item.value === settings.themePreset,
    ),
    selectedFont = fonts.find((item) => item.value === settings.font);
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon-lg"
            className="hover:bg-primary/10 hover:text-primary"
          />
        }
      >
        <PaletteIcon />
        <span className="sr-only">{t("Customize theme")}</span>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        aria-labelledby={`${uid}-title`}
        className="theme-customizer max-w-[calc(100vw-2rem)] max-h-[calc(100dvh-10rem)] w-72 px-0 py-3 text-sm"
      >
        <ScrollArea scrollbars="vertical" className="min-h-0 flex-1">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-1 px-3">
              <div className="flex items-center justify-between">
                <h3 id={`${uid}-title`} className="text-lg font-medium">
                  {t("Theme Customizer")}
                </h3>
                <div className="flex items-center gap-2">
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={t("Theme documentation")}
                          nativeButton={Boolean(onOpenDocumentation)}
                          render={
                            onOpenDocumentation ? undefined : (
                              <a
                                href={themeDocumentationURL}
                                target="_blank"
                                rel="noreferrer"
                                role="button"
                              />
                            )
                          }
                          onClick={
                            onOpenDocumentation
                              ? () => {
                                  void openDocumentation();
                                }
                              : undefined
                          }
                        />
                      }
                    >
                      <CircleHelpIcon />
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="max-w-62">
                      <p>
                        {t("Refer to the")}{" "}
                        <a
                          href={themeDocumentationURL}
                          target="_blank"
                          rel="noreferrer"
                          className="inline font-medium underline"
                          onClick={
                            onOpenDocumentation
                              ? (event) => {
                                  event.preventDefault();
                                  void openDocumentation();
                                }
                              : undefined
                          }
                        >
                          {t("documentation")}
                        </a>{" "}
                        {t("for detailed theme customization guidance.")}
                      </p>
                    </TooltipContent>
                  </Tooltip>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="relative"
                    onClick={onReset}
                    aria-label={t("Reset theme")}
                  >
                    <RefreshCcwIcon />
                    {changed && (
                      <span className="ring-popover absolute top-1.5 right-1.5 size-1 rounded-full bg-(--theme-change-dot) ring-2">
                        <span className="sr-only">
                          {locale === "en"
                            ? t("You have unsaved theme changes")
                            : t("Theme settings changed")}
                        </span>
                      </span>
                    )}
                  </Button>
                </div>
              </div>
            </div>
            {documentationError && (
              <p role="alert" className="px-3 text-destructive">
                {t("Unable to open theme documentation.")}
              </p>
            )}
            <div className="flex flex-col gap-1 px-3">
              <Label id={`${uid}-preset-label`}>{t("Theme Preset")}</Label>
              <Select
                items={presets}
                value={settings.themePreset}
                onValueChange={(value) =>
                  value &&
                  onChange({
                    themePreset: value as ThemeConfiguration["themePreset"],
                  })
                }
              >
                <SelectTrigger
                  aria-labelledby={`${uid}-preset-label`}
                  className="h-8 w-full"
                >
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ background: selectedPreset?.primary }}
                  />
                  <span className="flex-1 text-left">
                    {locale !== "en" && selectedPreset?.value === "default"
                      ? t("Default")
                      : selectedPreset?.label}
                  </span>
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectGroup>
                    {presets.map((item) => (
                      <SelectItem
                        key={item.value}
                        value={item.value}
                        className="[&>div]:items-center"
                      >
                        <span
                          className="size-2 shrink-0 rounded-full"
                          style={{ background: item.primary }}
                        />
                        {locale !== "en" && item.value === "default"
                          ? t("Default")
                          : item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1 px-3">
              <Label id={`${uid}-font-label`}>{t("Font")}</Label>
              <Select
                items={fonts}
                value={settings.font}
                onValueChange={(value) =>
                  value &&
                  onChange({ font: value as ThemeConfiguration["font"] })
                }
              >
                <SelectTrigger
                  aria-labelledby={`${uid}-font-label`}
                  className="h-8 w-full"
                >
                  <SelectValue
                    className="flex-1 text-left"
                    style={{ fontFamily: `var(${selectedFont?.variable})` }}
                  />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  {[
                    { key: "sans", label: t("Sans") },
                    { key: "mono", label: t("Mono") },
                    { key: "serif", label: t("Serif") },
                  ].map((group) => (
                    <SelectGroup key={group.key}>
                      <SelectLabel>{group.label}</SelectLabel>
                      {fonts
                        .filter((font) => font.group === group.key)
                        .map((font) => (
                          <SelectItem
                            key={font.value}
                            value={font.value}
                            className="[&>div]:items-center"
                          >
                            <span
                              style={{ fontFamily: `var(${font.variable})` }}
                            >
                              {font.label}
                            </span>
                          </SelectItem>
                        ))}
                    </SelectGroup>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1 px-3">
              <Label id={`${uid}-color-mode-label`}>{t("Color Mode")}</Label>
              <RadioGroup
                id={`${uid}-color-mode`}
                aria-labelledby={`${uid}-color-mode-label`}
                value={settings.mode}
                onValueChange={(value) =>
                  onChange({ mode: value as ThemeConfiguration["mode"] })
                }
                className="grid grid-cols-3 gap-0 rounded-md"
              >
                {["light", "dark", "system"].map((mode) => (
                  <Label
                    key={mode}
                    htmlFor={`${uid}-mode-${mode}`}
                    className={optionClass}
                  >
                    <RadioGroupItem
                      id={`${uid}-mode-${mode}`}
                      value={mode}
                      className="sr-only absolute inset-0"
                      aria-label={
                        locale === "en" ? `mode-${mode}` : format.mode(mode)
                      }
                    />
                    <p className="text-foreground text-sm leading-none font-medium">
                      {format.mode(mode)}
                    </p>
                  </Label>
                ))}
              </RadioGroup>
            </div>
            <div className="flex flex-col gap-1 px-3">
              <Label id={`${uid}-radius-label`}>{t("Radius")}</Label>
              <RadioGroup
                id={`${uid}-radius`}
                aria-labelledby={`${uid}-radius-label`}
                value={settings.radius}
                onValueChange={(value) =>
                  onChange({ radius: value as ThemeConfiguration["radius"] })
                }
                className="grid grid-cols-4 gap-0 rounded-md"
              >
                {["none", "sm", "md", "lg"].map((radius) => (
                  <Tooltip key={radius}>
                    <TooltipTrigger
                      render={
                        <Label
                          htmlFor={`${uid}-radius-${radius}`}
                          className={optionClass}
                        />
                      }
                    >
                      <RadioGroupItem
                        id={`${uid}-radius-${radius}`}
                        value={radius}
                        className="sr-only absolute inset-0"
                        aria-label={
                          locale === "en"
                            ? `radius-${radius}`
                            : radius === "none"
                              ? "无圆角"
                              : `圆角${format.dimension(radius)}`
                        }
                      />
                      {radius === "none" ? (
                        <BanIcon className="size-3.5" />
                      ) : (
                        <p className="text-foreground text-sm leading-none font-medium">
                          {format.dimension(radius)}
                        </p>
                      )}
                    </TooltipTrigger>
                    <TooltipContent>
                      {
                        (
                          {
                            none: "0rem",
                            sm: "0.45rem",
                            md: "0.625rem",
                            lg: "0.875rem",
                          } as Record<string, string>
                        )[radius]
                      }
                    </TooltipContent>
                  </Tooltip>
                ))}
              </RadioGroup>
            </div>
            <div className="flex flex-col gap-1 px-3">
              <Label id={`${uid}-scale-label`}>{t("Scale")}</Label>
              <RadioGroup
                id={`${uid}-scale`}
                aria-labelledby={`${uid}-scale-label`}
                value={settings.scale}
                onValueChange={(value) =>
                  onChange({ scale: value as ThemeConfiguration["scale"] })
                }
                className="grid grid-cols-3 gap-0 rounded-md"
              >
                {["sm", "md", "lg"].map((scale) => (
                  <Label
                    key={scale}
                    htmlFor={`${uid}-scale-${scale}`}
                    className={optionClass}
                  >
                    <RadioGroupItem
                      id={`${uid}-scale-${scale}`}
                      value={scale}
                      className="sr-only absolute inset-0"
                      aria-label={
                        locale === "en"
                          ? `scale-${scale}`
                          : `缩放${format.dimension(scale)}`
                      }
                    />
                    <p className="text-foreground text-sm leading-none font-medium">
                      {format.dimension(scale)}
                    </p>
                  </Label>
                ))}
              </RadioGroup>
            </div>
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
