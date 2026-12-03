import { useTemplateText } from "./template-locale";
import type { ReactNode } from "react";
import { SettingsSection } from "../../components/layout/settings-section";
import { Label } from "../../components/ui/label";
import { Separator } from "../../components/ui/separator";
import { Switch } from "../../components/ui/switch";
import { SettingsSelect } from "./general-page";
import { useDemo } from "./demo-state";

export const settingsSwitchClass =
  "dark:[&_[data-slot=switch-thumb][data-unchecked]]:bg-foreground dark:[&_[data-slot=switch-thumb][data-checked]]:bg-primary-foreground";
export function SettingsToggle({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  const tx = useTemplateText();

  return (
    <div className="flex items-center justify-between gap-4">
      <div className="space-y-0.5">
        <Label htmlFor={id} className="text-sm font-medium">
          {tx(title)}
        </Label>
        <p className="text-muted-foreground text-sm">{tx(description)}</p>
      </div>
      {tx(children)}
    </div>
  );
}
export function AssignmentPage() {
  const tx = useTemplateText();

  const { data, assignment, setAssignment } = useDemo();
  const update = (next: Partial<typeof assignment>) =>
    setAssignment((old) => ({ ...old, ...next }));
  return (
    <div className="flex flex-col gap-6">
      <SettingsSection
        title={tx("Assignment")}
        description={tx("How new conversations are routed to your team.")}
      >
        <div className="space-y-2">
          <Label htmlFor="default-assignee">{tx("Default assignee")}</Label>
          <p className="text-muted-foreground text-xs">
            {tx(
              "If a new inbound conversation isn’t assigned by a rule, it goes here.",
            )}
          </p>
          <SettingsSelect
            id="default-assignee"
            value={assignment.defaultAssigneeId ?? "unassigned"}
            items={[
              { label: tx("Unassigned"), value: "unassigned" },
              ...data.team.map((person) => ({
                label:
                  person.id === data.currentUserId
                    ? `${person.name} ${tx("(You)")}`
                    : person.name,
                value: person.id,
              })),
            ]}
            onChange={(value) =>
              update({
                defaultAssigneeId: value === "unassigned" ? null : value,
              })
            }
          />
        </div>
        <Separator />
        <SettingsToggle
          id="self-assign"
          title={tx("Self-assign by replying")}
          description={tx("Assign a conversation to you when you reply to it.")}
        >
          <Switch
            id="self-assign"
            className={settingsSwitchClass}
            checked={assignment.selfAssignOnReply}
            onCheckedChange={(value) => update({ selfAssignOnReply: value })}
          />
        </SettingsToggle>
        <SettingsToggle
          id="round-robin"
          title={tx("Round-robin assignment")}
          description={tx(
            "Balance new conversations evenly across available teammates.",
          )}
        >
          <Switch
            id="round-robin"
            className={settingsSwitchClass}
            checked={assignment.roundRobin}
            onCheckedChange={(value) => update({ roundRobin: value })}
          />
        </SettingsToggle>
      </SettingsSection>
      <SettingsSection
        title={tx("Automation")}
        description={tx("Rules that run automatically on your conversations.")}
      >
        <SettingsToggle
          id="reopen-on-reply"
          title={tx("Reopen on reply")}
          description={tx(
            "Reopen a closed conversation when the customer replies.",
          )}
        >
          <Switch
            id="reopen-on-reply"
            className={settingsSwitchClass}
            checked={assignment.reopenOnReply}
            onCheckedChange={(value) => update({ reopenOnReply: value })}
          />
        </SettingsToggle>
        <Separator />
        <div className="space-y-2 sm:max-w-xs">
          <Label htmlFor="auto-close">
            {tx("Auto-close inactive conversations")}
          </Label>
          <p className="text-muted-foreground text-xs">
            {tx("Close conversations with no reply after a set time.")}
          </p>
          <SettingsSelect
            id="auto-close"
            value={assignment.autoCloseDays}
            items={tx([
              { label: tx("Never"), value: "never" },
              ...[3, 7, 14, 30].map((days) => ({
                label: `After ${days} days`,
                value: String(days),
              })),
            ])}
            onChange={(value) => update({ autoCloseDays: value })}
          />
        </div>
      </SettingsSection>
    </div>
  );
}
