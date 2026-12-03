import { useTemplateText } from "./template-locale";
import { useDemo } from "./demo-state";
import { SettingsSection } from "../../components/layout/settings-section";
import { Label } from "../../components/ui/label";
import { Switch } from "../../components/ui/switch";
import { SettingsSelect } from "./general-page";
import { SettingsToggle, settingsSwitchClass } from "./assignment-page";
const events = [
  {
    id: "assigned",
    label: "Conversation assigned to you",
    description: "When a teammate assigns you a conversation.",
  },
  {
    id: "reply",
    label: "New reply",
    description: "When a customer replies on a conversation you own.",
  },
  {
    id: "mention",
    label: "Mentions",
    description: "When someone @mentions you in an internal note.",
  },
  {
    id: "ticket",
    label: "Ticket assigned",
    description: "When a ticket is assigned to you.",
  },
  {
    id: "sla",
    label: "Due soon",
    description: "When a conversation or ticket is approaching its due time.",
  },
  {
    id: "digest",
    label: "Daily summary",
    description: "A once-a-day digest of your queue.",
  },
];
const channels = [
  {
    key: "email",
    title: "Email notifications",
    description: "Sent to your workspace email address.",
    defaults: ["assigned", "mention", "ticket", "digest"],
  },
  {
    key: "push",
    title: "In-app notifications",
    description: "Shown in the app while you are signed in.",
    defaults: ["assigned", "reply", "mention", "ticket", "sla"],
  },
];
const hours = Array.from({ length: 24 }, (_, hour) => {
  const value = `${String(hour).padStart(2, "0")}:00`;
  return { label: value, value };
});
export function NotificationsPage() {
  const tx = useTemplateText();

  const { notifications, setNotifications } = useDemo();
  const { preferences, quiet, from, to } = notifications;
  const setPreferences = (
    update: (old: typeof preferences) => typeof preferences,
  ) =>
    setNotifications((old) => ({
      ...old,
      preferences: update(old.preferences),
    }));
  const setQuiet = (quiet: boolean) =>
    setNotifications((old) => ({ ...old, quiet }));
  const setFrom = (from: string) =>
    setNotifications((old) => ({ ...old, from }));
  const setTo = (to: string) => setNotifications((old) => ({ ...old, to }));
  return (
    <div className="flex flex-col gap-6">
      <SettingsSection
        title={tx("Do not disturb")}
        description={tx(
          "Pause notifications during set hours so you’re not pinged off the clock.",
        )}
      >
        <SettingsToggle
          id="dnd"
          title={tx("Enable quiet hours")}
          description={tx("Mute notifications between the times below.")}
        >
          <Switch
            id="dnd"
            checked={quiet}
            onCheckedChange={setQuiet}
            className={settingsSwitchClass}
          />
        </SettingsToggle>
        {quiet && (
          <div className="grid gap-4 sm:grid-cols-2">
            <SettingsSelect
              id="dnd-from"
              label={tx("From")}
              value={from}
              items={tx(hours)}
              onChange={setFrom}
            />
            <SettingsSelect
              id="dnd-to"
              label={tx("To")}
              value={to}
              items={tx(hours)}
              onChange={setTo}
            />
          </div>
        )}
      </SettingsSection>
      {channels.map((channel) => (
        <SettingsSection
          key={channel.key}
          title={tx(channel.title)}
          description={tx(channel.description)}
        >
          <div className="flex flex-col gap-1">
            {events.map((event) => {
              const id = `${channel.key}-${event.id}`;
              return (
                <Label
                  key={id}
                  htmlFor={id}
                  className="hover:bg-accent/50 flex items-center justify-between gap-4 rounded-lg px-2 py-2.5"
                >
                  <span className="space-y-0.5">
                    <span className="block text-sm font-medium">
                      {tx(event.label)}
                    </span>
                    <span className="text-muted-foreground block text-sm">
                      {tx(event.description)}
                    </span>
                  </span>
                  <Switch
                    id={id}
                    checked={preferences[channel.key][event.id]}
                    onCheckedChange={(value) =>
                      setPreferences((old) => ({
                        ...old,
                        [channel.key]: {
                          ...old[channel.key],
                          [event.id]: value,
                        },
                      }))
                    }
                    className={settingsSwitchClass}
                  />
                </Label>
              );
            })}
          </div>
        </SettingsSection>
      ))}
    </div>
  );
}
