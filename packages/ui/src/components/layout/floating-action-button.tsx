import type { ComponentProps } from "react";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";
import "./floating-action-button.css";

export type FloatingActionButtonProps = Omit<
  ComponentProps<typeof Button>,
  "size"
>;

export function FloatingActionButton({
  className,
  ...props
}: FloatingActionButtonProps) {
  return (
    <Button
      {...props}
      size="compact"
      className={cn("floating-action-button", className)}
    />
  );
}
