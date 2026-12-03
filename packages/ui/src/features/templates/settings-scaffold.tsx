import type { ReactNode } from "react";
import { AssignmentPage } from "./assignment-page";
import { BillingPage } from "./billing-page";
import { GeneralPage } from "./general-page";
import { MessengerPage } from "./messenger-page";
import { NotificationsPage } from "./notifications-page";
import { OfficeHoursPage } from "./office-hours-page";
import { ProfilePage } from "./profile-page";
import { SavedRepliesPage } from "./saved-replies-page";
import { SecurityPage } from "./security-page";
import { DemoPage } from "./settings-layout";
import { SettingsPage } from "./settings-pages";
import { TagsPage } from "./tags-page";
import { TeammatesPage } from "./teammates-page";

export function SettingsScaffold({ path, theme, service }: { path: string; theme: "light" | "dark"; service: ReactNode }) {
  switch (path) {
    case "/settings/general": return <DemoPage title="通用" description="设置工作区名称、对外名称和时区。"><GeneralPage /></DemoPage>;
    case "/settings/assignments": return <DemoPage title="分配规则" description="设置团队会话分配方式。"><AssignmentPage /></DemoPage>;
    case "/settings/notifications": return <DemoPage title="通知" description="设置通知内容和接收方式。"><NotificationsPage /></DemoPage>;
    case "/settings/profile": return <DemoPage title="个人资料" description="管理工作区内显示的个人信息。"><ProfilePage /></DemoPage>;
    case "/settings/messenger": return <MessengerPage resolvedTheme={theme} />;
    case "/settings/billing": return <BillingPage />;
    case "/settings/security": return <SecurityPage />;
    case "/settings/teammates": return <TeammatesPage />;
    case "/settings/office-hours": return <OfficeHoursPage />;
    case "/settings/tags": return <TagsPage />;
    case "/settings/saved-replies": return <SavedRepliesPage />;
    case "/settings/service": return <DemoPage title="服务连接">{service}</DemoPage>;
    default: return <SettingsPage path={path} />;
  }
}
