import { useComponentLocale } from "../../lib/component-locale";
import type { ComponentType, ReactNode, SVGProps } from "react";
import {
  SearchIcon,
  SettingsIcon,
  UserIcon,
  LogOutIcon,
  KeyRoundIcon,
  MessageSquareTextIcon,
  MoonIcon,
  SunIcon,
} from "lucide-react";
import { Button, buttonVariants } from "../ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "../ui/avatar";
import { Tooltip, TooltipTrigger, TooltipContent } from "../ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuGroup,
  DropdownMenuSeparator,
} from "../ui/dropdown-menu";
import { cn } from "../../lib/utils";
export interface DemoNavItem {
  title: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
}
export function DemoLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="512"
      height="512"
      viewBox="0 0 512 512"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <rect width="512" height="512" rx="65" className="fill-primary" />
      <path
        d="M277.304 141.178L261.493 115L159.933 287.538L178.785 319.665H210.409L191.556 285.753L277.304 141.178Z"
        fill="white"
        className="dark:fill-white"
      />
      <path
        d="M382.89 373.113L413.966 372.918L312.678 200.199L274.818 199.971L258.908 226.713L298.344 227.839L382.89 373.113Z"
        fill="white"
        className="dark:fill-white"
      />
      <path
        d="M123.144 347.77L108 374.327L311.479 373.218L330.344 341.092L314.413 314.363L293.972 347.388L123.144 347.77Z"
        fill="white"
        className="dark:fill-white"
      />
    </svg>
  );
}
export interface DemoShellProps {
  path: string;
  navigation: DemoNavItem[];
  href: (path: string) => string;
  children: ReactNode;
  workspaceName: string;
  user: { name: string; avatar?: string; initials: string };
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onSearch: () => void;
  customizer: ReactNode;
  authMenu: ReactNode;
  embedded?: boolean;
  brand?: string;
  brandMark?: ReactNode;
  sourceActions?: boolean;
  toggleThemeLabel?: string;
  searchLabel?: string;
  sidebarFooter?: ReactNode;
}
export function DemoShell({
  path,
  navigation,
  href,
  children,
  workspaceName,
  user,
  theme,
  onToggleTheme,
  onSearch,
  customizer,
  authMenu,
  embedded = false,
  brand = "AIDesk",
  brandMark,
  sourceActions = true,
  toggleThemeLabel,
  searchLabel,
  sidebarFooter,
}: DemoShellProps) {
  const { t, format } = useComponentLocale();
  const settings = path.startsWith("/settings");
  const link = (item: DemoNavItem, selected = false) => (
    <Tooltip key={item.href}>
      <TooltipTrigger
        render={
          <a
            href={href(item.href)}
            aria-label={item.title}
            aria-current={selected ? "page" : undefined}
            className={cn(
              buttonVariants({
                variant: "ghost",
                size: "icon-lg",
                className: selected
                  ? "bg-primary/10 text-primary before:bg-primary hover:bg-primary/10 hover:text-primary focus-visible:ring-primary/20 before:absolute before:top-1/2 before:-left-2 before:h-5 before:w-0.5 before:-translate-y-1/2 before:rounded-full focus-visible:border-0 focus-visible:ring-2 focus-visible:ring-offset-1"
                  : "hover:bg-primary/10 hover:text-primary",
              }),
              "relative border-0 transition-colors duration-200",
            )}
          />
        }
      >
        <item.icon />
      </TooltipTrigger>
      <TooltipContent side="right" sideOffset={4}>
        {item.title}
      </TooltipContent>
    </Tooltip>
  );
  return (
    <div
      className={cn(
        "flex min-h-0 w-full overflow-hidden",
        embedded ? "h-full" : "h-dvh",
      )}
    >
      <aside className="bg-sidebar flex w-16 shrink-0 flex-col items-center border-r pb-3">
        <div className="demo-sidebar-brand border-border flex h-14 w-full items-center justify-center border-b">
          <a
            href={href("/inbox")}
            className="flex items-center gap-2"
            aria-label={brand}
          >
            <span className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-lg">
              {brandMark ?? <DemoLogo className="size-full" />}
            </span>
          </a>
        </div>
        <nav
          aria-label={sourceActions ? undefined : "主导航"}
          className="flex flex-1 flex-col items-center gap-1 pt-2"
        >
          {navigation.map((item) =>
            link(item, path === item.href || path.startsWith(item.href + "/")),
          )}
        </nav>
        <div className="flex flex-col items-center gap-1">
          {sidebarFooter !== undefined ? (
            sidebarFooter
          ) : (
            <>
              {authMenu}
              <Button
                variant="ghost"
                size="icon-lg"
                aria-label={searchLabel ?? t("Search")}
                className="hover:bg-primary/10 hover:text-primary"
                onClick={onSearch}
              >
                <SearchIcon />
              </Button>
              {link({
                title: t("Messenger Settings"),
                href: "/settings/messenger",
                icon: MessageSquareTextIcon,
              })}
              {link(
                {
                  title: t("Settings"),
                  href: "/settings/general",
                  icon: SettingsIcon,
                },
                settings,
              )}
              {customizer}
              <Button
                variant="ghost"
                size="icon-lg"
                onClick={onToggleTheme}
                className="hover:bg-primary/10 hover:text-primary relative"
                aria-label={toggleThemeLabel ?? t("Toggle theme")}
              >
                <MoonIcon className="scale-100 dark:scale-0" />
                <SunIcon className="absolute scale-0 dark:scale-100" />
                <span className="sr-only">
                  {toggleThemeLabel ?? t("Toggle theme")}
                </span>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-lg"
                      className="relative rounded-full"
                      aria-label={t("Open profile menu")}
                    />
                  }
                >
                  <Avatar className="size-8">
                    <AvatarImage src={user.avatar} alt={user.name} />
                    <AvatarFallback>{user.initials}</AvatarFallback>
                  </Avatar>
                  <span className="ring-sidebar absolute right-0 bottom-0 size-2.5 rounded-full bg-green-500 ring-2" />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  side="right"
                  align="end"
                  sideOffset={8}
                  className="w-60"
                >
                  <div className="flex items-center gap-2 p-2">
                    <div className="relative shrink-0">
                      <Avatar className="size-9">
                        <AvatarImage src={user.avatar} alt={user.name} />
                        <AvatarFallback>{user.initials}</AvatarFallback>
                      </Avatar>
                      <span className="ring-popover absolute right-0 bottom-0 size-2.5 rounded-full bg-green-500 ring-2" />
                    </div>
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate text-sm font-medium">
                        {user.name}
                      </span>
                      <span className="text-muted-foreground truncate text-xs">
                        {t("Online")}
                      </span>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <div className="flex items-center justify-between gap-2 px-2 py-1.5">
                    <span className="text-muted-foreground text-xs">
                      {t("Workspace")}
                    </span>
                    <span className="max-w-[60%] truncate text-xs font-medium">
                      {workspaceName}
                    </span>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      render={<a href={href("/settings/profile")} />}
                    >
                      <UserIcon />
                      {t("Profile")}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      render={<a href={href("/settings/general")} />}
                    >
                      <SettingsIcon />
                      {t("Settings")}
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem render={<a href={href("/login")} />}>
                    <LogOutIcon />
                    {t("Log out")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
        </div>
      </aside>
      <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {children}
      </main>
      {sourceActions && (
        <Button
          size="compact"
          className="animate-heartbeat fixed right-8 bottom-6 z-50"
          nativeButton={false}
          render={
            <a
              href="https://shadcnstudio.com/pricing"
              target="_blank"
              rel="noreferrer"
            />
          }
        >
          {t("Buy Now")}
        </Button>
      )}
      <span className="sr-only">{format.theme(theme)}</span>
    </div>
  );
}
export { KeyRoundIcon };
