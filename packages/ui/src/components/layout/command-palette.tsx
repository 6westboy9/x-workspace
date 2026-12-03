import { useComponentLocale } from "../../lib/component-locale";
import { useState } from "react";
import {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandGroup,
  CommandItem,
  CommandEmpty,
  CommandSeparator,
} from "../ui/command";
import type { DemoNavItem } from "./demo-shell";
export function CommandPalette({
  open,
  onOpenChange,
  groups,
  onNavigate,
  suggestions,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groups: { title: string; items: DemoNavItem[] }[];
  onNavigate: (path: string) => void;
  suggestions?: DemoNavItem[];
}) {
  const { t } = useComponentLocale();
  const [query, setQuery] = useState("");
  const select = (path: string) => {
    onOpenChange(false);
    setQuery("");
    onNavigate(path);
  };
  return (
    <CommandDialog
      open={open}
      onOpenChange={(value) => {
        onOpenChange(value);
        if (!value) setQuery("");
      }}
    >
      <Command
        className="[&_[cmdk-group-heading]]:text-muted-foreground **:data-[slot=command-input-wrapper]:h-12 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group]]:px-2 [&_[cmdk-group]:not([hidden])_~[cmdk-group]]:pt-0 [&_[cmdk-input-wrapper]_svg]:h-5 [&_[cmdk-input-wrapper]_svg]:w-5 [&_[cmdk-input]]:h-12 [&_[cmdk-item]]:px-2 [&_[cmdk-item]]:py-3 [&_[cmdk-item]_svg]:h-5 [&_[cmdk-item]_svg]:w-5"
        filter={(value, search) => {
          const text = value.toLowerCase(),
            needle = search.toLowerCase();
          return text === needle ? 2 : text.includes(needle) ? 1.5 : 0;
        }}
      >
        <CommandInput
          placeholder={t("Type a command or search...")}
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          <CommandEmpty>{t("No results found.")}</CommandEmpty>
          {query ? (
            groups.map((group, index) => (
              <div key={group.title}>
                <CommandGroup heading={group.title}>
                  {group.items.map((item) => (
                    <CommandItem
                      key={item.href}
                      value={item.title}
                      onSelect={() => select(item.href)}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
                {index !== groups.length - 1 && <CommandSeparator />}
              </div>
            ))
          ) : (
            <CommandGroup heading={t("Suggestions")}>
              {(
                suggestions ??
                groups[0]?.items.filter((item) =>
                  ["/inbox", "/reports"].includes(item.href),
                ) ??
                []
              ).map((item) => (
                <CommandItem
                  key={item.href}
                  value={item.title}
                  onSelect={() => select(item.href)}
                >
                  <item.icon />
                  <span>{item.title}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
