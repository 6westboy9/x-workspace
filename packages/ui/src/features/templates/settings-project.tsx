import { useEffect, type ReactNode } from "react";
import { KeyRoundIcon, MessageSquareTextIcon, SettingsIcon, UserIcon } from "lucide-react";
import type { ProjectViewProps } from "../../app/project-registry";
import { useTheme } from "../../app/theme-provider";
import { DemoShell } from "../../components/layout/demo-shell";
import { WorkspaceMark } from "../../components/layout/workspace-mark";
import { Avatar, AvatarFallback, AvatarImage } from "../../components/ui/avatar";
import { Button } from "../../components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "../../components/ui/dropdown-menu";
import { ScrollArea } from "../../components/ui/scroll-area";
import { translateTemplateText } from "./template-locale";
import { SettingsStateProvider, sourceImage, useDemo } from "./demo-state";
import { demoHref, primaryNavigation, settingsNavigation } from "./navigation";
import { SettingsLayout } from "./settings-layout";
import { SettingsPage } from "./settings-pages";

const navigation = primaryNavigation.map((item) => ({ ...item, title: translateTemplateText(item.title, "zh-CN") }));
const searchGroups = [{ title: "客服设置", items: settingsNavigation.flatMap(group => group.items.map(item => ({
  ...item, title: translateTemplateText(item.title, "zh-CN"), href: demoHref(item.href),
}))) }];

function SettingsShell({ path, children }: { path: string; children: ReactNode }) {
  const { theme, toggle } = useTheme();
  const { workspace, data: { currentUser } } = useDemo();
  const avatar = sourceImage(currentUser.avatar);
  const footer = <>
    <Button variant="ghost" size="icon-lg" aria-label="演示入口"><KeyRoundIcon /></Button>
    <Button variant="ghost" size="icon-lg" render={<a href={demoHref("/settings/messenger")} />} aria-label="消息组件设置"><MessageSquareTextIcon /></Button>
    <Button variant="ghost" size="icon-lg" render={<a href={demoHref("/settings/general")} />} aria-label="设置"><SettingsIcon /></Button>
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-lg" className="relative rounded-full" aria-label="打开个人菜单" />}>
        <Avatar className="size-8"><AvatarImage src={avatar} alt={currentUser.name} /><AvatarFallback>{currentUser.initials}</AvatarFallback></Avatar>
        <span className="ring-sidebar absolute right-0 bottom-0 size-2.5 rounded-full bg-[var(--status-online)] ring-2" />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="right" align="end" sideOffset={8} className="w-60">
        <div className="flex items-center gap-2 p-2">
          <Avatar className="size-9"><AvatarImage src={avatar} alt={currentUser.name} /><AvatarFallback>{currentUser.initials}</AvatarFallback></Avatar>
          <div className="flex min-w-0 flex-col"><span className="truncate text-sm font-medium">{currentUser.name}</span><span className="text-muted-foreground text-xs">在线</span></div>
        </div>
        <DropdownMenuSeparator />
        <div className="flex items-center justify-between gap-2 px-2 py-1.5"><span className="text-muted-foreground text-xs">工作区</span><span className="max-w-[60%] truncate text-xs font-medium">{workspace.name}</span></div>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<a href={demoHref("/settings/profile")} />}><UserIcon />个人资料</DropdownMenuItem>
        <DropdownMenuItem render={<a href={demoHref("/settings/notifications")} />}>通知</DropdownMenuItem>
        <DropdownMenuItem render={<a href={demoHref("/settings/general")} />}><SettingsIcon />设置</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </>;
  return (
    <ScrollArea id="template-content" className="template-content customer-support-content">
      <DemoShell embedded brand="Workspace" brandMark={<WorkspaceMark className="size-full" />} sourceActions={false}
        path={path} navigation={navigation} href={demoHref} workspaceName={workspace.name} user={{ ...currentUser, avatar }}
        theme={theme} onToggleTheme={toggle} onSearch={() => {}} customizer={null} authMenu={null} sidebarFooter={footer}>
        {children}
      </DemoShell>
    </ScrollArea>
  );
}

export function SettingsProjectShell({ path, children }: { path: string; children: ReactNode }) {
  return (
    <SettingsStateProvider>
      <SettingsShell path={path}>{children}</SettingsShell>
    </SettingsStateProvider>
  );
}

export default function Project({ hash, onSearchGroups }: ProjectViewProps) {
  const path = hash.replace(/^#\/library/, "").split("?", 1)[0] || "/inbox";
  useEffect(() => onSearchGroups("customer-support", searchGroups), [onSearchGroups]);
  return (
    <SettingsProjectShell path={path}>
      {path.startsWith("/settings/") ? (
        <SettingsLayout path={path}><SettingsPage key={path} path={path} /></SettingsLayout>
      ) : <div className="min-h-0 min-w-0 flex-1" />}
    </SettingsProjectShell>
  );
}
