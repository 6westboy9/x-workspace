import type { ComponentProps } from "react";
import { cn } from "../../lib/utils";
import { Separator as Primitive } from "@base-ui/react/separator";
export function Separator({
  className,
  orientation = "horizontal",
  ...props
}: ComponentProps<typeof Primitive>) {
  return (
    <Primitive
      data-slot="separator"
      orientation={orientation}
      data-horizontal={orientation === "horizontal" ? "" : undefined}
      data-vertical={orientation === "vertical" ? "" : undefined}
      className={cn(
        "bg-border shrink-0 data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch",
        className,
      )}
      {...props}
    />
  );
}
