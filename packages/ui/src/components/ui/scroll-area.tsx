import { cn } from "../../lib/utils";
import { ScrollArea as Primitive } from "@base-ui/react/scroll-area";

export function ScrollArea({
  className,
  viewportClassName,
  scrollbars = "both",
  children,
  ...props
}: Primitive.Root.Props & {
  scrollbars?: "both" | "vertical" | "horizontal" | "none";
  viewportClassName?: string;
}) {
  return (
    <Primitive.Root
      data-slot="scroll-area"
      className={cn("relative", className)}
      {...props}
    >
      <Primitive.Viewport
        data-slot="scroll-area-viewport"
        className={cn(
          "focus-visible:ring-ring/50 size-full rounded-[inherit] transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:outline-1",
          viewportClassName,
        )}
      >
        {children}
      </Primitive.Viewport>
      {scrollbars !== "none" && scrollbars !== "horizontal" && <ScrollBar />}
      {scrollbars !== "none" && scrollbars !== "vertical" && (
        <ScrollBar orientation="horizontal" />
      )}
      {scrollbars !== "none" && <Primitive.Corner />}
    </Primitive.Root>
  );
}

export function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: Primitive.Scrollbar.Props) {
  return (
    <Primitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={cn(
        "group flex touch-none select-none p-px transition-colors",
        orientation === "vertical" ? "h-full w-2" : "h-2 flex-col",
        className,
      )}
      {...props}
    >
      <Primitive.Thumb
        data-slot="scroll-area-thumb"
        className="bg-border relative flex-1 rounded-full"
      />
    </Primitive.Scrollbar>
  );
}
