import { useTemplateText } from "./template-locale";
import { PlusIcon, Trash2Icon, RotateCcwIcon, SaveIcon } from "lucide-react";
import { SettingsSection } from "../../components/layout/settings-section";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { SettingsSwitchRow } from "../../components/layout/settings-switch-row";
import { toast } from "../../components/ui/toast";
import { useDemo } from "./demo-state";
import { SettingsSelect } from "./general-page";
import { DemoPage } from "./settings-layout";
const days = [
  { label: "Every day", value: "everyday" },
  { label: "Weekdays", value: "weekdays" },
  { label: "Weekends", value: "weekends" },
  ...[
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ].map((label) => ({ label, value: label.toLowerCase() })),
];
const timezones = [
  { label: "(UTC) Coordinated Universal Time", value: "UTC" },
  { label: "(UTC−08:00) Pacific Time", value: "America/Los_Angeles" },
  { label: "(UTC−05:00) Eastern Time", value: "America/New_York" },
  { label: "(UTC+00:00) London", value: "Europe/London" },
  { label: "(UTC+01:00) Central European Time", value: "Europe/Berlin" },
  { label: "(UTC+05:30) India", value: "Asia/Kolkata" },
  { label: "(UTC+08:00) Singapore", value: "Asia/Singapore" },
  { label: "(UTC+10:00) Sydney", value: "Australia/Sydney" },
];
export function OfficeHoursPage() {
  const tx = useTemplateText();

  const { officeHours: settings, setOfficeHours, resetOfficeHours } = useDemo();
  const update = (next: Partial<typeof settings>) =>
    setOfficeHours((old) => ({ ...old, ...next }));
  const toggle = (
    id: string,
    title: string,
    description: string,
    key: "enabled" | "trackWithinHoursOnly" | "aiAfterHours",
  ) => (
    <SettingsSwitchRow
      id={id}
      title={tx(title)}
      description={tx(description)}
      checked={settings[key]}
      onCheckedChange={(value) => update({ [key]: value })}
    />
  );
  return (
    <DemoPage
      title={tx("Office hours")}
      description={tx(
        "Set your team’s availability and reply-time expectations.",
      )}
      action={
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="lg"
            className="gap-2 max-sm:size-8"
            onClick={() => {
              resetOfficeHours();
              toast.success(tx("Office hours reset to defaults"));
            }}
          >
            <RotateCcwIcon className="size-4" />
            <span className="max-sm:hidden">{tx("Reset")}</span>
          </Button>
          <Button
            size="lg"
            className="max-sm:size-8"
            onClick={() => toast.success(tx("Office hours saved"))}
          >
            <SaveIcon />
            <span className="max-sm:hidden">{tx("Save changes")}</span>
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-6">
        <SettingsSection
          title={tx("Default office hours")}
          description={tx(
            "When your team is available. Customers who message outside these hours see when you’ll be back.",
          )}
        >
          {tx(
            toggle(
              "office-hours-enabled",
              "Set office hours",
              "Turn off to stay available 24/7.",
              "enabled",
            ),
          )}
          {settings.enabled && (
            <>
              <div className="space-y-2 sm:max-w-md">
                <SettingsSelect
                  id="timezone"
                  label={tx("Timezone")}
                  items={tx(timezones)}
                  value={settings.timezone}
                  onChange={(timezone) => update({ timezone })}
                />
              </div>
              <div className="space-y-2">
                <Label>{tx("Hours")}</Label>
                <div className="space-y-2">
                  {settings.rows.map((row) => (
                    <div
                      key={row.id}
                      className="flex flex-wrap items-center gap-2"
                    >
                      <div className="w-36">
                        <SettingsSelect
                          id={`days-${row.id}`}
                          ariaLabel="Days"
                          value={row.days}
                          items={tx(days)}
                          onChange={(value) =>
                            update({
                              rows: settings.rows.map((item) =>
                                item.id === row.id
                                  ? { ...item, days: value }
                                  : item,
                              ),
                            })
                          }
                        />
                      </div>
                      <Input
                        type="time"
                        className="w-32"
                        aria-label={tx("Start time")}
                        value={row.start}
                        onChange={(event) =>
                          update({
                            rows: settings.rows.map((item) =>
                              item.id === row.id
                                ? { ...item, start: event.target.value }
                                : item,
                            ),
                          })
                        }
                      />
                      <span className="text-muted-foreground text-sm">
                        {tx("to")}
                      </span>
                      <Input
                        type="time"
                        className="w-32"
                        aria-label={tx("End time")}
                        value={row.end}
                        onChange={(event) =>
                          update({
                            rows: settings.rows.map((item) =>
                              item.id === row.id
                                ? { ...item, end: event.target.value }
                                : item,
                            ),
                          })
                        }
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="shrink-0"
                        aria-label={tx("Remove hours")}
                        onClick={() =>
                          update({
                            rows: settings.rows.filter(
                              (item) => item.id !== row.id,
                            ),
                          })
                        }
                      >
                        <Trash2Icon className="text-muted-foreground size-4" />
                      </Button>
                    </div>
                  ))}
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  className="gap-2"
                  onClick={() =>
                    update({
                      rows: [
                        ...settings.rows,
                        {
                          id: crypto.randomUUID(),
                          days: "weekdays",
                          start: "09:00",
                          end: "17:00",
                        },
                      ],
                    })
                  }
                >
                  <PlusIcon className="size-4" />
                  {tx("Add hours")}
                </Button>
              </div>
              {tx(
                toggle(
                  "track-within-hours",
                  "Track response metrics within office hours only",
                  "Exclude out-of-hours time from your team’s response-time reporting.",
                  "trackWithinHoursOnly",
                ),
              )}
              <div className="space-y-3">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">
                    {tx("Holidays & closures")}
                  </p>
                  <p className="text-muted-foreground text-sm">
                    {tx(
                      "Dates when your team is closed or has different hours.",
                    )}
                  </p>
                </div>
                {settings.holidays.length > 0 && (
                  <div className="space-y-2">
                    {settings.holidays.map((holiday) => (
                      <div
                        key={holiday.id}
                        className="flex flex-wrap items-center gap-2"
                      >
                        <Input
                          type="date"
                          className="w-40"
                          aria-label={tx("Holiday date")}
                          value={holiday.date}
                          onChange={(event) =>
                            update({
                              holidays: settings.holidays.map((item) =>
                                item.id === holiday.id
                                  ? { ...item, date: event.target.value }
                                  : item,
                              ),
                            })
                          }
                        />
                        <Input
                          className="min-w-40 flex-1"
                          aria-label={tx("Holiday note")}
                          placeholder={tx("Note (e.g. Public holiday)")}
                          value={holiday.note}
                          onChange={(event) =>
                            update({
                              holidays: settings.holidays.map((item) =>
                                item.id === holiday.id
                                  ? { ...item, note: event.target.value }
                                  : item,
                              ),
                            })
                          }
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="shrink-0"
                          aria-label={tx("Remove holiday")}
                          onClick={() =>
                            update({
                              holidays: settings.holidays.filter(
                                (item) => item.id !== holiday.id,
                              ),
                            })
                          }
                        >
                          <Trash2Icon className="text-muted-foreground size-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
                <Button
                  variant="secondary"
                  size="sm"
                  className="gap-2"
                  onClick={() =>
                    update({
                      holidays: [
                        ...settings.holidays,
                        { id: crypto.randomUUID(), date: "", note: "" },
                      ],
                    })
                  }
                >
                  <PlusIcon className="size-4" />
                  {tx("Add holiday or closure")}
                </Button>
              </div>
            </>
          )}
        </SettingsSection>
        <SettingsSection
          title={tx("Reply times")}
          description={tx(
            "The typical response time shown to customers during office hours.",
          )}
        >
          <div className="space-y-2 sm:max-w-xs">
            <Label htmlFor="reply-time">{tx("The team usually replies")}</Label>
            <SettingsSelect
              id="reply-time"
              ariaLabel="Reply time"
              value={settings.replyTime}
              items={tx([
                { label: tx("A few minutes"), value: "few_minutes" },
                { label: tx("Under 1 hour"), value: "under_hour" },
                { label: tx("A few hours"), value: "few_hours" },
                { label: tx("A day"), value: "one_day" },
                { label: tx("A few days"), value: "few_days" },
              ])}
              onChange={(replyTime) => update({ replyTime })}
            />
          </div>
        </SettingsSection>
        <SettingsSection
          title={tx("After hours")}
          description={tx(
            "What happens when a customer messages outside office hours.",
          )}
        >
          {tx(
            toggle(
              "ai-after-hours",
              "Use the AI agent after hours",
              "Let the AI agent handle conversations when your team is offline.",
              "aiAfterHours",
            ),
          )}
        </SettingsSection>
      </div>
    </DemoPage>
  );
}
