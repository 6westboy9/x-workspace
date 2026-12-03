import { useComponentLocale } from "../../lib/component-locale";
import type { ComponentProps, ReactNode } from "react";
import { Command as Primitive } from "cmdk";
import { SearchIcon, CheckIcon } from "lucide-react";
import { cn } from "../../lib/utils";
import { InputGroup, InputGroupAddon } from "./input-group";
import { ScrollArea } from "./scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./dialog";
export function Command({
  className,
  label,
  "aria-label": ariaLabel,
  ...props
}: ComponentProps<typeof Primitive>) {
  const { t } = useComponentLocale();
  return (
    <Primitive
      label={label ?? ariaLabel ?? t("Command Palette")}
      aria-label={ariaLabel}
      data-slot="command"
      className={cn(
        "bg-popover text-popover-foreground flex size-full flex-col overflow-hidden rounded-xl p-1",
        className,
      )}
      {...props}
    />
  );
}
export function CommandEmpty({
  className,
  ...props
}: ComponentProps<typeof Primitive.Empty>) {
  return (
    <Primitive.Empty
      data-slot="command-empty"
      className={cn("py-6 text-center text-xs/relaxed", className)}
      {...props}
    />
  );
}
export function CommandGroup({
  className,
  ...props
}: ComponentProps<typeof Primitive.Group>) {
  return (
    <Primitive.Group
      data-slot="command-group"
      className={cn(
        "text-foreground **:[[cmdk-group-heading]]:text-muted-foreground overflow-hidden p-1 **:[[cmdk-group-heading]]:px-2.5 **:[[cmdk-group-heading]]:py-1.5 **:[[cmdk-group-heading]]:text-xs **:[[cmdk-group-heading]]:font-medium",
        className,
      )}
      {...props}
    />
  );
}
export function CommandList({
  className,
  label,
  "aria-label": ariaLabel,
  ...props
}: ComponentProps<typeof Primitive.List>) {
  const { t } = useComponentLocale();
  return (
    <ScrollArea
      scrollbars="vertical"
      className="max-h-72"
      viewportClassName="h-auto max-h-[inherit] scroll-py-1"
    >
      <Primitive.List
        label={ariaLabel ?? label ?? t("Suggestions")}
        data-slot="command-list"
        className={cn(className)}
        {...props}
      />
    </ScrollArea>
  );
}
export function CommandSeparator({
  className,
  ...props
}: ComponentProps<typeof Primitive.Separator>) {
  return (
    <Primitive.Separator
      data-slot="command-separator"
      className={cn("bg-border/50 -mx-1 my-1 h-px", className)}
      {...props}
    />
  );
}
export function CommandInput({
  className,
  ...props
}: ComponentProps<typeof Primitive.Input>) {
  return (
    <div data-slot="command-input-wrapper" className="p-1 pb-0">
      <InputGroup className="bg-input/20 dark:bg-input/30 h-8!">
        <Primitive.Input
          data-slot="command-input"
          className={cn(
            "w-full text-xs/relaxed outline-hidden disabled:cursor-not-allowed disabled:opacity-50",
            className,
          )}
          {...props}
        />
        <InputGroupAddon>
          <SearchIcon
            className="size-3.5 shrink-0 opacity-50"
            aria-hidden="true"
          />
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
export function CommandItem({
  className,
  children,
  ...props
}: ComponentProps<typeof Primitive.Item>) {
  return (
    <Primitive.Item
      data-slot="command-item"
      className={cn(
        "group/command-item data-[selected=true]:bg-muted data-[selected=true]:text-foreground data-[selected=true]:*:[svg]:text-foreground relative flex min-h-7 cursor-default items-center gap-2 rounded-md px-2.5 py-1.5 text-xs/relaxed outline-hidden select-none in-data-[slot=dialog-content]:rounded-md data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
        "cursor-pointer data-[disabled=true]:cursor-default",
        className,
      )}
      {...props}
    >
      {children}
      <CheckIcon
        aria-hidden="true"
        className="ml-auto opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-[checked=true]/command-item:opacity-100"
      />
    </Primitive.Item>
  );
}
export function CommandShortcut({
  className,
  ...props
}: ComponentProps<"span">) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn(
        "text-muted-foreground group-data-[selected=true]/command-item:text-foreground ml-auto text-[0.625rem] tracking-widest",
        className,
      )}
      {...props}
    />
  );
}
export function CommandDialog({
  title,
  description,
  children,
  className,
  showCloseButton = false,
  ...props
}: Omit<ComponentProps<typeof Dialog>, "children"> & {
  children?: ReactNode;
  title?: string;
  description?: string;
  className?: string;
  showCloseButton?: boolean;
}) {
  const { t } = useComponentLocale();
  return (
    <Dialog {...props}>
      <DialogContent
        className={cn(
          "top-1/3 translate-y-0 overflow-hidden rounded-xl! p-0",
          className,
        )}
        showCloseButton={showCloseButton}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>{title ?? t("Command Palette")}</DialogTitle>
          <DialogDescription>
            {description ?? t("Search for a command to run...")}
          </DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
