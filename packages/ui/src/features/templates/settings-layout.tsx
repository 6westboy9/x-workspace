import { useTemplateText } from "./template-locale";
import { createContext, useContext, useState, type ReactNode } from "react";
import { PanelLeftIcon } from "lucide-react";
import { Button, buttonVariants } from "../../components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "../../components/ui/sheet";
import { cn } from "../../lib/utils";
import { ScrollArea } from "../../components/ui/scroll-area";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "../../components/ui/tabs";
import { settingsNavigation, demoHref } from "./navigation";

const SettingsNavigationContext = createContext<(() => void) | null>(null);
function SettingsNavigation({
  path,
  onNavigate,
}: {
  path: string;
  onNavigate?: () => void;
}) {
  const tx = useTemplateText();

  return (
    <ScrollArea className="min-h-0 flex-1">
      <nav className="flex flex-col gap-5 p-3">
        {settingsNavigation.map((group) => (
          <div key={group.title} className="flex flex-col gap-1">
            <p className="text-muted-foreground px-3 pb-1 text-xs font-medium tracking-wide uppercase">
              {tx(group.title)}
            </p>
            {group.items.map((item) => (
              <a
                key={item.href}
                href={demoHref(item.href)}
                onClick={onNavigate}
                aria-current={path === item.href ? "page" : undefined}
                className={cn(
                  buttonVariants({
                    variant: path === item.href ? "secondary" : "ghost",
                    size: "lg",
                  }),
                  "justify-start gap-2 px-2.5",
                )}
              >
                <item.icon />
                {tx(item.title)}
              </a>
            ))}
          </div>
        ))}
      </nav>
    </ScrollArea>
  );
}
export function SettingsTabs({
  defaultValue,
  items,
}: {
  defaultValue: string;
  items: { value: string; label: string; content: ReactNode }[];
}) {
  const tx = useTemplateText();

  return (
    <Tabs
      defaultValue={defaultValue}
      className="flex min-h-0 flex-1 flex-col gap-0"
    >
      <div className="shrink-0 border-b">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <ScrollArea scrollbars="horizontal" className="w-full">
            <TabsList
              variant="line"
              className="w-max justify-start gap-6 py-1 group-data-horizontal/tabs:h-12"
            >
              {items.map((item) => (
                <TabsTrigger key={item.value} value={item.value}>
                  {tx(item.label)}
                </TabsTrigger>
              ))}
            </TabsList>
          </ScrollArea>
        </div>
      </div>
      <ScrollArea className="min-h-0 flex-1">
        <div className="mx-auto w-full max-w-6xl p-4 sm:p-6">
          {items.map((item) => (
            <TabsContent key={item.value} value={item.value}>
              {tx(item.content)}
            </TabsContent>
          ))}
        </div>
      </ScrollArea>
    </Tabs>
  );
}
export function SettingsLayout({
  path,
  children,
}: {
  path: string;
  children: ReactNode;
}) {
  const tx = useTemplateText();

  const [open, setOpen] = useState(false);
  return (
    <SettingsNavigationContext.Provider value={() => setOpen(true)}>
      <div className="flex min-w-0 flex-1 overflow-hidden">
        <aside className="bg-sidebar hidden w-60 shrink-0 flex-col border-r md:flex">
          <div className="flex h-14 shrink-0 items-center border-b px-4">
            <h1 className="text-base font-semibold">{tx("Settings")}</h1>
          </div>
          <SettingsNavigation path={path} />
        </aside>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent
            side="left"
            className="w-60 p-0"
            showCloseButton={false}
          >
            <SheetTitle className="sr-only">
              {tx("Settings navigation")}
            </SheetTitle>
            <SettingsNavigation path={path} onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          {tx(children)}
        </div>
      </div>
    </SettingsNavigationContext.Provider>
  );
}
export function DemoPage({
  title,
  description,
  action,
  children,
  contentClassName,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  contentClassName?: string;
}) {
  const tx = useTemplateText();

  const openSettings = useContext(SettingsNavigationContext);
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="h-14 border-b">
        <div className="mx-auto flex h-full w-full max-w-6xl shrink-0 items-center gap-2 px-4 sm:gap-3 sm:px-6">
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold">{tx(title)}</h1>
            {description && (
              <p className="text-muted-foreground truncate text-xs">
                {tx(description)}
              </p>
            )}
          </div>
          <div className="flex flex-1 items-center justify-end gap-2">
            {action && <div>{tx(action)}</div>}
            {openSettings && (
              <Button
                variant="outline"
                size="icon-lg"
                className="md:hidden"
                aria-label={tx("Open settings navigation")}
                onClick={openSettings}
              >
                <PanelLeftIcon />
              </Button>
            )}
          </div>
        </div>
      </div>
      <ScrollArea
        className={cn(
          "mx-auto min-h-0 w-full max-w-6xl flex-1",
          contentClassName,
        )}
        viewportClassName={contentClassName}
      >
        <div className={cn("min-h-full p-4 sm:p-6", contentClassName)}>
          {tx(children)}
        </div>
      </ScrollArea>
    </div>
  );
}
