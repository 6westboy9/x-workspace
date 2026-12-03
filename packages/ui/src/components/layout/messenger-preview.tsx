import { poweredBy } from "../../lib/brand-copy";
import { useComponentLocale } from "../../lib/component-locale";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  MessageCircleMoreIcon,
  MessageSquareTextIcon,
  HelpCircleIcon,
  SparklesIcon,
  ChevronDownIcon,
  UserRoundIcon,
  HouseIcon,
  SendIcon,
  SearchIcon,
  ExternalLinkIcon,
} from "lucide-react";
import { DemoLogo } from "./demo-shell";
import { Avatar, AvatarImage, AvatarFallback } from "../ui/avatar";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { ScrollArea } from "../ui/scroll-area";
import { cn } from "../../lib/utils";
export interface MessengerConfiguration {
  appearance: {
    accentColor: string;
    theme: "light" | "dark" | "system";
    background: "solid" | "gradient";
    headerText: "auto" | "black" | "white";
    position: "left" | "right";
    sideSpacing: number;
    bottomSpacing: number;
    cornerRadius: "none" | "sm" | "md" | "lg";
    launcherShape: "round" | "rounded" | "square";
    launcherSize: "sm" | "md" | "lg";
    launcherIcon: "chat" | "message" | "help" | "sparkles";
    showTeammateAvatars: boolean;
  };
  content: {
    brandName: string;
    logoUrl: string;
    greetingHeadline: string;
    greetingSubtitle: string;
    replyTimeText: string;
    conversationButtonText: string;
    teamIntro: string;
    requireEmail: boolean;
    showKbSearch: boolean;
    showLauncher: boolean;
    showPoweredBy: boolean;
    spaces: { home: boolean; messages: boolean; help: boolean };
    externalLinks: { id: string; label: string; url: string }[];
  };
}
const palette = {
  light: {
    "--mp-page": "#f4f4f5",
    "--mp-card": "#ffffff",
    "--mp-muted": "#f4f4f5",
    "--mp-fg": "#18181b",
    "--mp-muted-fg": "#71717a",
    "--mp-border": "#e4e4e7",
  },
  dark: {
    "--mp-page": "#0c0c0e",
    "--mp-card": "#161618",
    "--mp-muted": "#232326",
    "--mp-fg": "#fafafa",
    "--mp-muted-fg": "#a1a1aa",
    "--mp-border": "#2a2a2e",
  },
};
const launcherSizes = { sm: "size-11", md: "size-13", lg: "size-15" },
  iconSizes = { sm: "size-5", md: "size-6", lg: "size-7" },
  launcherPixels = { sm: 44, md: 52, lg: 60 };
const launcherShapes = {
    round: "rounded-full",
    rounded: "rounded-2xl",
    square: "rounded-lg",
  },
  radii = {
    none: "rounded-none",
    sm: "rounded-md",
    md: "rounded-xl",
    lg: "rounded-3xl",
  };
const icons = {
  chat: MessageCircleMoreIcon,
  message: MessageSquareTextIcon,
  help: HelpCircleIcon,
  sparkles: SparklesIcon,
};
function contrast(hex: string) {
  let value = hex.replace("#", "");
  if (value.length === 3)
    value = value
      .split("")
      .map((char) => char + char)
      .join("");
  if (value.length !== 6) return "#ffffff";
  const luminance = (value: number) => {
    const part = value / 255;
    return part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * luminance(parseInt(value.slice(0, 2), 16)) +
    0.7152 * luminance(parseInt(value.slice(2, 4), 16)) +
    0.0722 * luminance(parseInt(value.slice(4, 6), 16)) >
    0.5
    ? "#0a0a0a"
    : "#ffffff";
}
export function MessengerBrandLogo({
  url,
  size = "default",
}: {
  url: string;
  size?: "default" | "lg";
}) {
  const { t } = useComponentLocale();
  return (
    <Avatar
      size={size}
      className="bg-primary shrink-0 overflow-hidden rounded-lg after:rounded-lg"
    >
      {url ? (
        <AvatarImage src={url} alt={t("Brand logo")} />
      ) : (
        <AvatarFallback>
          <DemoLogo className="size-full" />
        </AvatarFallback>
      )}
    </Avatar>
  );
}
export function MessengerPreview({
  settings,
  theme,
}: {
  settings: MessengerConfiguration;
  theme: "light" | "dark";
}) {
  const { t, locale } = useComponentLocale();
  const { appearance: a, content: c } = settings,
    [open, setOpen] = useState(true),
    iconRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animation = iconRef.current?.animate(
      [
        { opacity: 0, transform: "rotate(-45deg) scale(0.9)" },
        { opacity: 1, transform: "rotate(0deg) scale(1)" },
      ],
      { duration: 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
    return () => animation?.cancel();
  }, [open, a.launcherIcon]);
  const dark = a.theme === "dark" || (a.theme === "system" && theme === "dark"),
    accent = a.accentColor,
    foreground = contrast(accent),
    headerForeground =
      a.headerText === "auto"
        ? foreground
        : a.headerText === "black"
          ? "#0a0a0a"
          : "#ffffff",
    side =
      a.position === "left"
        ? { left: Math.min(Math.max(a.sideSpacing, 0), 40) }
        : { right: Math.min(Math.max(a.sideSpacing, 0), 40) },
    bottom = Math.min(Math.max(a.bottomSpacing, 0), 40),
    Icon = icons[a.launcherIcon];
  const cardStyle = {
      backgroundColor: "var(--mp-card)",
      borderColor: "var(--mp-border)",
      color: "var(--mp-fg)",
    },
    spaces = [
      { key: "home", label: t("Home"), icon: HouseIcon },
      { key: "messages", label: t("Messages"), icon: MessageCircleMoreIcon },
      { key: "help", label: t("Help"), icon: HelpCircleIcon },
    ].filter((item) => c.spaces[item.key as keyof typeof c.spaces]);
  return (
    <div className="space-y-3" data-slot="messenger-preview">
      <div className="text-muted-foreground flex items-center justify-between px-1 text-xs">
        <span className="font-medium">{t("Live preview")}</span>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-3"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? t("Hide widget") : t("Show widget")}
        </Button>
      </div>
      <div
        style={
          {
            ...palette[dark ? "dark" : "light"],
            backgroundColor: "var(--mp-page)",
          } as CSSProperties
        }
        className="relative h-175 overflow-hidden rounded-2xl border sm:h-190"
      >
        <div className="flex items-center gap-1.5 border-b border-[color:var(--mp-border)] px-4 py-3">
          <span className="size-2.5 rounded-full bg-red-400/70" />
          <span className="size-2.5 rounded-full bg-amber-400/70" />
          <span className="size-2.5 rounded-full bg-green-400/70" />
        </div>
        {open && (
          <div
            style={{
              backgroundColor: "var(--mp-card)",
              color: "var(--mp-fg)",
              ...side,
              bottom: bottom + launcherPixels[a.launcherSize] + 12,
            }}
            className={cn(
              "animate-in fade-in zoom-in-95 absolute flex max-h-140 w-[90%] flex-col overflow-hidden border border-[color:var(--mp-border)] shadow-xl duration-300 md:max-h-157.5 md:w-95 lg:w-100 xl:w-89",
              a.position === "left"
                ? "origin-bottom-left"
                : "origin-bottom-right",
              radii[a.cornerRadius],
            )}
          >
            <div
              style={
                a.background === "gradient"
                  ? {
                      backgroundImage: `linear-gradient(135deg, ${accent}, ${accent}b3)`,
                      color: headerForeground,
                    }
                  : { backgroundColor: accent, color: headerForeground }
              }
              className="shrink-0 space-y-3 p-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <MessengerBrandLogo url={c.logoUrl} />
                  <span className="text-sm font-medium">{c.brandName}</span>
                </div>
                {a.showTeammateAvatars && (
                  <span className="flex size-7 items-center justify-center rounded-full bg-black/15">
                    <UserRoundIcon className="size-4" />
                  </span>
                )}
              </div>
              <div className="space-y-0.5">
                <p className="text-xl font-semibold">{c.greetingHeadline}</p>
                <p className="text-sm opacity-90">{c.greetingSubtitle}</p>
              </div>
            </div>
            <ScrollArea className="min-h-0 flex-1">
              <div className="space-y-3 p-4">
                {c.teamIntro && (
                  <p
                    style={{ color: "var(--mp-muted-fg)" }}
                    className="text-xs"
                  >
                    {c.teamIntro}
                  </p>
                )}
                <div
                  style={{ backgroundColor: "var(--mp-muted)" }}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[color:var(--mp-border)] p-3"
                >
                  <div>
                    <p className="text-sm font-medium">
                      {c.conversationButtonText}
                    </p>
                    <p
                      style={{ color: "var(--mp-muted-fg)" }}
                      className="text-xs"
                    >
                      {c.replyTimeText}
                    </p>
                  </div>
                  <SendIcon
                    style={{ color: accent }}
                    className="size-5 shrink-0"
                  />
                </div>
                {c.showKbSearch && (
                  <div className="relative">
                    <SearchIcon
                      style={{ color: "var(--mp-muted-fg)" }}
                      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
                    />
                    <Input
                      readOnly
                      placeholder={t("Search for help")}
                      style={cardStyle}
                      className="pl-9"
                    />
                  </div>
                )}
                {c.externalLinks.filter((link) => link.label.trim()).length >
                  0 && (
                  <div
                    style={{ backgroundColor: "var(--mp-card)" }}
                    className="divide-y divide-[color:var(--mp-border)] overflow-hidden rounded-xl border border-[color:var(--mp-border)]"
                  >
                    {c.externalLinks
                      .filter((link) => link.label.trim())
                      .map((link) => (
                        <div
                          key={link.id}
                          className="flex items-center justify-between gap-2 px-3 py-2.5 text-sm"
                        >
                          <span className="truncate">{link.label}</span>
                          <ExternalLinkIcon
                            style={{ color: "var(--mp-muted-fg)" }}
                            className="size-4 shrink-0"
                          />
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </ScrollArea>
            <div className="shrink-0 border-t border-[color:var(--mp-border)] p-3">
              <div className="flex items-center gap-2">
                <Input
                  readOnly
                  placeholder={t("Write a message…")}
                  style={cardStyle}
                  className="h-9"
                />
                <Button
                  size="icon"
                  style={{ backgroundColor: accent, color: foreground }}
                  className="size-9 shrink-0"
                  aria-label={t("Send")}
                >
                  <SendIcon className="size-4" />
                </Button>
              </div>
              {c.showPoweredBy && (
                <p
                  style={{ color: "var(--mp-muted-fg)" }}
                  className="mt-2 text-center text-[11px]"
                >
                  {poweredBy(c.brandName, locale)}
                </p>
              )}
            </div>
            {spaces.length > 1 && (
              <div
                style={{ backgroundColor: "var(--mp-card)" }}
                className="flex shrink-0 border-t border-[color:var(--mp-border)]"
              >
                {spaces.map((space, index) => (
                  <div
                    key={space.key}
                    style={{
                      color: index === 0 ? accent : "var(--mp-muted-fg)",
                    }}
                    className="flex flex-1 flex-col items-center gap-1 py-2 text-[11px] font-medium"
                  >
                    <space.icon className="size-5" />
                    {space.label}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {c.showLauncher ? (
          <Button
            onClick={() => setOpen((value) => !value)}
            style={{
              backgroundColor: accent,
              color: foreground,
              ...side,
              bottom,
            }}
            className={cn(
              "absolute p-0 shadow-lg",
              launcherShapes[a.launcherShape],
              launcherSizes[a.launcherSize],
            )}
            aria-label={open ? t("Close messenger") : t("Open messenger")}
          >
            <span ref={iconRef} className="inline-flex">
              {open ? (
                <ChevronDownIcon className={iconSizes[a.launcherSize]} />
              ) : (
                <Icon className={iconSizes[a.launcherSize]} />
              )}
            </span>
          </Button>
        ) : (
          !open && (
            <p className="text-muted-foreground absolute inset-x-0 bottom-4 text-center text-xs">
              {t("Launcher hidden — visitors can’t open the Messenger.")}
            </p>
          )
        )}
      </div>
    </div>
  );
}
