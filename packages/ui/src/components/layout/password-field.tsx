import { useComponentLocale } from "../../lib/component-locale";
import { useState, type ComponentProps } from "react";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { Button } from "../ui/button";
import { Field, FieldLabel } from "../ui/field";
import {
  InputGroup,
  InputGroupInput,
  InputGroupAddon,
} from "../ui/input-group";
export function PasswordField({
  id,
  label,
  placeholder = "••••••••••••••••",
  error,
  ...props
}: ComponentProps<typeof InputGroupInput> & {
  id: string;
  label: string;
  error?: string;
}) {
  const { t } = useComponentLocale();
  const [visible, setVisible] = useState(false);
  return (
    <Field className="gap-2">
      <FieldLabel htmlFor={id} className="leading-5">
        {label}
      </FieldLabel>
      <InputGroup className="h-8">
        <InputGroupInput
          {...props}
          id={id}
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          aria-invalid={!!error}
        />
        <InputGroupAddon align="inline-end" className="pr-1.5">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setVisible((value) => !value)}
            className="text-muted-foreground rounded-l-none hover:bg-transparent"
          >
            {visible ? <EyeOffIcon /> : <EyeIcon />}
            <span className="sr-only">
              {visible ? t("Hide password") : t("Show password")}
            </span>
          </Button>
        </InputGroupAddon>
      </InputGroup>
      {error && <p className="text-destructive text-xs">{error}</p>}
    </Field>
  );
}
