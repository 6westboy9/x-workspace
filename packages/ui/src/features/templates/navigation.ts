import {
  InboxIcon,
  TicketIcon,
  UsersIcon,
  SparklesIcon,
  BarChart3Icon,
  SettingsIcon,
  ClockIcon,
  ShieldIcon,
  UserCheckIcon,
  MessageSquareTextIcon,
  MessageCircleMoreIcon,
  TagIcon,
  UserIcon,
  BellIcon,
} from "lucide-react";
import {
  SourceBookOpenIcon as BookOpenIcon,
  SourceCreditCardIcon as CreditCardIcon,
} from "../../components/ui/source-icons";
import type { DemoNavItem } from "../../components/layout/demo-shell";
export const primaryNavigation: DemoNavItem[] = [
  { title: "Inbox", href: "/inbox", icon: InboxIcon },
  { title: "Tickets", href: "/tickets", icon: TicketIcon },
  { title: "Contacts", href: "/contacts", icon: UsersIcon },
  { title: "Knowledge Base", href: "/knowledge-base", icon: BookOpenIcon },
  { title: "AI Agent", href: "/ai-agent", icon: SparklesIcon },
  { title: "Reports", href: "/reports", icon: BarChart3Icon },
];
export const settingsNavigation = [
  {
    title: "Workspace",
    items: [
      { title: "General", href: "/settings/general", icon: SettingsIcon },
      { title: "Teammates", href: "/settings/teammates", icon: UsersIcon },
      {
        title: "Office hours",
        href: "/settings/office-hours",
        icon: ClockIcon,
      },
      { title: "Security", href: "/settings/security", icon: ShieldIcon },
    ],
  },
  {
    title: "Inbox",
    items: [
      {
        title: "Assignments",
        href: "/settings/assignments",
        icon: UserCheckIcon,
      },
      {
        title: "Saved replies",
        href: "/settings/saved-replies",
        icon: MessageSquareTextIcon,
      },
    ],
  },
  {
    title: "Channels",
    items: [
      {
        title: "Messenger",
        href: "/settings/messenger",
        icon: MessageCircleMoreIcon,
      },
    ],
  },
  {
    title: "Subscription",
    items: [
      { title: "Billing", href: "/settings/billing", icon: CreditCardIcon },
    ],
  },
  {
    title: "Data",
    items: [{ title: "Tags", href: "/settings/tags", icon: TagIcon }],
  },
  {
    title: "Personal",
    items: [
      { title: "Profile", href: "/settings/profile", icon: UserIcon },
      {
        title: "Notifications",
        href: "/settings/notifications",
        icon: BellIcon,
      },
    ],
  },
] satisfies { title: string; items: DemoNavItem[] }[];
export const demoHref = (path: string) => `#/library${path}`;
