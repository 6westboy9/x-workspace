import { useTemplateText } from "./template-locale";
import { useState } from "react";
import { AvatarPicker } from "../../components/layout/avatar-picker";
import { SettingsSection } from "../../components/layout/settings-section";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Switch } from "../../components/ui/switch";
import { toast } from "../../components/ui/toast";
import { useDemo, sourceImage } from "./demo-state";
import { SettingsSelect } from "./general-page";
import { SettingsToggle, settingsSwitchClass } from "./assignment-page";
import { ProfilePassword } from "./profile-password";
export const avatarGallery = Array.from(
  { length: 20 },
  (_, index) => `/images/avatars/avatar-${index + 1}.webp`,
);
export const teamRoles = ["Admin", "Support Agent", "Collaborator"].map(
  (value) => ({ label: value, value }),
);
export function ProfilePage() {
  const tx = useTemplateText();

  const { data, updateTeammate } = useDemo(),
    person = data.currentUser;
  const [draft, setDraft] = useState({
      name: person.name,
      email: person.email,
      role: person.role,
      avatar: person.avatar,
    }),
    [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const dirty = Object.entries(draft).some(
    ([key, value]) => value !== person[key as keyof typeof draft],
  );
  return (
    <div className="flex flex-col gap-6">
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          const next = {
            ...draft,
            name: draft.name.trim(),
            email: draft.email.trim(),
          };
          const issues = {
            name:
              next.name.length < 2 ? "Please enter your full name" : undefined,
            email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email)
              ? undefined
              : "Enter a valid email address",
          };
          setErrors(issues);
          if (issues.name || issues.email) return;
          updateTeammate(person.id, next);
          setDraft(next);
          toast.success(tx("Profile updated"));
        }}
      >
        <SettingsSection
          title={tx("Your details")}
          description={tx(
            "Update your name, photo and role — changes appear everywhere you show up.",
          )}
          footer={
            <Button type="submit" size="compact" disabled={!dirty}>
              {tx("Save changes")}
            </Button>
          }
        >
          <AvatarPicker
            value={draft.avatar}
            initials={person.initials}
            gallery={avatarGallery}
            resolveImage={sourceImage}
            onChange={(avatar) =>
              setDraft((current) => ({ ...current, avatar }))
            }
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="profileName">{tx("Full name")}</Label>
              <Input
                id="profileName"
                placeholder={tx("Your name")}
                aria-invalid={!!errors.name}
                value={draft.name}
                onChange={(event) =>
                  setDraft({ ...draft, name: event.target.value })
                }
              />
              {errors.name && (
                <p className="text-destructive text-xs">{tx(errors.name)}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="profileEmail">{tx("Email address")}</Label>
              <Input
                id="profileEmail"
                type="email"
                placeholder={tx("you@company.com")}
                aria-invalid={!!errors.email}
                value={draft.email}
                onChange={(event) =>
                  setDraft({ ...draft, email: event.target.value })
                }
              />
              {errors.email && (
                <p className="text-destructive text-xs">{errors.email}</p>
              )}
            </div>
          </div>
          <div className="space-y-2 sm:max-w-xs">
            <SettingsSelect
              id="profileRole"
              label={tx("Role")}
              value={draft.role}
              items={tx(teamRoles)}
              onChange={(role) => setDraft({ ...draft, role })}
            />
          </div>
        </SettingsSection>
      </form>
      <SettingsSection
        title={tx("Availability")}
        description={tx(
          "Turn on Away mode to stop new conversations being routed to you.",
        )}
      >
        <SettingsToggle
          id="awayMode"
          title={tx("Away mode")}
          description={tx(
            `You currently appear as ${person.presence === "away" ? "away" : "online"}.`,
          )}
        >
          <Switch
            id="awayMode"
            checked={person.presence === "away"}
            className={settingsSwitchClass}
            onCheckedChange={(value) => {
              updateTeammate(person.id, {
                presence: value ? "away" : "online",
              });
              toast.success(
                tx(value ? "You’re now set to away" : "You’re back online"),
              );
            }}
          />
        </SettingsToggle>
      </SettingsSection>
      <ProfilePassword />
    </div>
  );
}
