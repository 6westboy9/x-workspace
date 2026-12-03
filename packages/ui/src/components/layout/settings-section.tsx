import type { ReactNode } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "../ui/card";
export function SettingsSection({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <Card>
      <CardContent className="grid gap-x-8 gap-y-5 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <CardHeader className="space-y-1 px-0">
          <CardTitle className="text-sm font-semibold">{title}</CardTitle>
          {description && (
            <p className="text-muted-foreground text-sm">{description}</p>
          )}
        </CardHeader>
        <div className="space-y-5">{children}</div>
      </CardContent>
      {footer && (
        <CardFooter className="flex justify-end border-t">{footer}</CardFooter>
      )}
    </Card>
  );
}
