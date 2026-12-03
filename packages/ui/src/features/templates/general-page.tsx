import { useComponentLocale } from "../../lib/component-locale";
import { useTemplateText } from "./template-locale";
import { useState } from "react";
import { SettingsSection } from "../../components/layout/settings-section";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
} from "../../components/ui/select";
import { toast } from "../../components/ui/toast";
import { useDemo } from "./demo-state";
import { cn } from "../../lib/utils";
export function SettingsSelect({
  id,
  label,
  value,
  items,
  onChange,
  ariaLabel,
  className,
  triggerClassName,
}: {
  id: string;
  label?: string;
  ariaLabel?: string;
  className?: string;
  triggerClassName?: string;
  value: string;
  items: { label: string; value: string }[];
  onChange: (value: string) => void;
}) {
  const tx = useTemplateText();

  const select = (
    <Select
      items={items}
      value={value}
      onValueChange={(value) => value && onChange(value)}
    >
      <SelectTrigger
        id={id}
        aria-label={tx(ariaLabel)}
        className={cn("w-full", triggerClassName)}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        <SelectGroup>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
  return label ? (
    <div className={className ?? "space-y-2"}>
      <Label htmlFor={id}>{tx(label)}</Label>
      {tx(select)}
    </div>
  ) : (
    select
  );
}
const timezones = [
  "UTC",
  "America/Los_Angeles",
  "America/Denver",
  "America/Chicago",
  "America/New_York",
  "America/Sao_Paulo",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Africa/Johannesburg",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
].map((value) => ({ label: value.replace("_", " "), value }));
const languages = [
  { label: "English (US)", value: "en-US" },
  { label: "English (UK)", value: "en-GB" },
  { label: "Español", value: "es" },
  { label: "Français", value: "fr" },
  { label: "Deutsch", value: "de" },
  { label: "Português", value: "pt" },
  { label: "日本語", value: "ja" },
];
export function GeneralPage() {
  const { locale } = useComponentLocale();
  const tx = useTemplateText();

  const { workspace, setWorkspace } = useDemo(),
    [draft, setDraft] = useState(workspace),
    [errors, setErrors] = useState<{ name?: string; supportEmail?: string }>(
      {},
    );
  const dirty = JSON.stringify(draft) !== JSON.stringify(workspace);
  return (
    <form
      noValidate
      className="flex flex-col gap-6"
      onSubmit={(e) => {
        e.preventDefault();
        const next = {
          ...draft,
          name: draft.name.trim(),
          customerFacingName: draft.customerFacingName.trim(),
        };
        const issues: typeof errors = {};
        if (next.name.length < 2) issues.name = "Enter a workspace name";
        if (
          next.supportEmail &&
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.supportEmail)
        )
          issues.supportEmail = "Enter a valid email address";
        setErrors(issues);
        if (Object.keys(issues).length) return;
        setDraft(next);
        setWorkspace(next);
        toast.success(tx("Workspace settings saved"));
      }}
    >
      <SettingsSection
        title={tx("Workspace")}
        description={tx("Your workspace name and how it appears to customers.")}
      >
        <div className="space-y-2">
          <Label htmlFor="ws-name">{tx("Workspace name")}</Label>
          <Input
            id="ws-name"
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            aria-invalid={!!errors.name}
          />
          {errors.name && (
            <p className="text-destructive text-xs">{tx(errors.name)}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="ws-customer-name">{tx("Customer-facing name")}</Label>
          <Input
            id="ws-customer-name"
            placeholder={tx("Same as workspace name")}
            value={draft.customerFacingName}
            onChange={(e) =>
              setDraft({ ...draft, customerFacingName: e.target.value })
            }
          />
          <p className="text-muted-foreground text-xs">
            {tx(
              "Shown to customers in messages and emails. Defaults to your workspace name if blank.",
            )}
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="ws-support-email">{tx("Support email")}</Label>
          <Input
            id="ws-support-email"
            type="email"
            placeholder={tx("support@company.com")}
            value={draft.supportEmail}
            onChange={(e) =>
              setDraft({ ...draft, supportEmail: e.target.value })
            }
            aria-invalid={!!errors.supportEmail}
          />
          <p className="text-muted-foreground text-xs">
            {tx("The reply-to address for outgoing email conversations.")}
          </p>
          {errors.supportEmail && (
            <p className="text-destructive text-xs">
              {tx(errors.supportEmail)}
            </p>
          )}
        </div>
      </SettingsSection>
      <SettingsSection
        title={tx("Localization")}
        description={tx(
          "The time zone, language and date format used across the workspace.",
        )}
        footer={
          <Button type="submit" size="compact" disabled={!dirty}>
            {tx("Save changes")}
          </Button>
        }
      >
        <SettingsSelect
          id="ws-timezone"
          label={tx("Time zone")}
          items={tx(
            locale === "en"
              ? timezones
              : [
                  { label: "Asia/Shanghai", value: "Asia/Shanghai" },
                  ...timezones,
                ],
          )}
          value={draft.timezone}
          onChange={(timezone) => setDraft({ ...draft, timezone })}
        />
        <SettingsSelect
          id="ws-language"
          label={tx("Default language")}
          items={tx(
            locale === "en"
              ? languages
              : [{ label: "简体中文", value: "zh-CN" }, ...languages],
          )}
          value={draft.language}
          onChange={(language) => setDraft({ ...draft, language })}
        />
        <SettingsSelect
          id="ws-date-format"
          label={tx("Date format")}
          items={tx(
            ["MM/DD/YYYY", "DD/MM/YYYY", "YYYY-MM-DD"].map((value) => ({
              label: value,
              value,
            })),
          )}
          value={draft.dateFormat}
          onChange={(dateFormat) => setDraft({ ...draft, dateFormat })}
        />
      </SettingsSection>
    </form>
  );
}
