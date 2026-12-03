import { useTemplateText } from "./template-locale";
import { useState } from "react";
import { SettingsSection } from "../../components/layout/settings-section";
import { PasswordField } from "../../components/layout/password-field";
import { Button } from "../../components/ui/button";
import { toast } from "../../components/ui/toast";
const empty = { currentPassword: "", newPassword: "", confirmPassword: "" };
export function ProfilePassword() {
  const tx = useTemplateText();

  const [draft, setDraft] = useState(empty),
    [errors, setErrors] = useState<Partial<Record<keyof typeof empty, string>>>(
      {},
    );
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const issues: typeof errors = {};
        if (!draft.currentPassword)
          issues.currentPassword = "Enter your current password";
        if (draft.newPassword.length < 8)
          issues.newPassword = "Use at least 8 characters";
        if (!draft.confirmPassword)
          issues.confirmPassword = "Confirm your new password";
        else if (draft.newPassword !== draft.confirmPassword)
          issues.confirmPassword = "Passwords do not match";
        setErrors(issues);
        if (Object.keys(issues).length) return;
        setDraft({ ...empty });
        toast.success(tx("Password updated"));
      }}
    >
      <SettingsSection
        title={tx("Password")}
        description={tx("Change the password you use to sign in.")}
        footer={
          <Button type="submit" size="compact">
            {tx("Update password")}
          </Button>
        }
      >
        {(
          [
            ["currentPassword", "current-password", "Current password"],
            ["newPassword", "new-password", "New password"],
            ["confirmPassword", "confirm-password", "Confirm new password"],
          ] as const
        ).map(([key, id, label]) => (
          <PasswordField
            key={key}
            id={id}
            label={tx(label)}
            value={draft[key]}
            onChange={(event) =>
              setDraft({ ...draft, [key]: event.target.value })
            }
            error={tx(errors[key])}
          />
        ))}
      </SettingsSection>
    </form>
  );
}
