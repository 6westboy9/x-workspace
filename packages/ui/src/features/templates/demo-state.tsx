import { createContext, useContext, useState, type ReactNode } from "react";
import type { MessengerConfiguration } from "../../components/layout/messenger-preview";
import settingsFixtures from "./source/settings-fixtures.json";
import officeHoursSeed from "./source/office-hours.json";

const images = import.meta.glob<string>("./source/images/avatars/*.webp", { query: "?url", import: "default", eager: true });
export const sourceImage = (path?: string) => path ? (images[`./source${path}`] ?? path) : undefined;

const initialWorkspace = {
  name: "Workspace", customerFacingName: "", supportEmail: "support@example.com",
  language: "zh-CN", timezone: "Asia/Shanghai", dateFormat: "YYYY-MM-DD",
};

export interface Teammate {
  id: string;
  name: string;
  email: string;
  initials: string;
  avatar?: string;
  role: string;
  presence: "online" | "away" | "offline";
  status: "active" | "invited";
}
export type DemoData = Omit<typeof settingsFixtures, "team" | "currentUser" | "settings"> & {
  team: Teammate[];
  currentUser: Teammate;
  settings: MessengerConfiguration;
};
const defaults = settingsFixtures as DemoData;
const initialAssignment = {
  defaultAssigneeId: null as string | null, selfAssignOnReply: true, roundRobin: false, reopenOnReply: true, autoCloseDays: "never",
};
const initialNotifications = {
  preferences: Object.fromEntries([
    ["email", ["assigned", "mention", "ticket", "digest"]],
    ["push", ["assigned", "reply", "mention", "ticket", "sla"]],
  ].map(([channel, active]) => [String(channel), Object.fromEntries(
    ["assigned", "reply", "mention", "ticket", "sla", "digest"].map(id => [id, active.includes(id)]),
  )])),
  quiet: false, from: "22:00", to: "07:00",
};

function useSettingsState() {
  const [workspace, setWorkspace] = useState(initialWorkspace);
  const [data, setData] = useState(() => structuredClone(defaults));
  const [assignment, setAssignment] = useState(initialAssignment);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [officeHours, setOfficeHours] = useState(() => structuredClone(officeHoursSeed));
  const [createdTags, setCreatedTags] = useState<string[]>([]);
  function updateTeammate(id: string, changes: Partial<Teammate>) {
    setData(old => {
      const update = (person: Teammate) => {
        if (person.id !== id) return person;
        const next = { ...person, ...changes };
        next.initials = next.name.trim().split(/\s+/).slice(0, 2).map(part => part[0] ?? "").join("").toUpperCase() || "?";
        return next;
      };
      return { ...old, team: old.team.map(update), currentUser: update(old.currentUser) };
    });
  }
  return { workspace, setWorkspace, data, setData, defaults, assignment, setAssignment, notifications, setNotifications,
    officeHours, setOfficeHours, resetOfficeHours: () => setOfficeHours(structuredClone(officeHoursSeed)), createdTags, setCreatedTags, updateTeammate };
}

const SettingsState = createContext<ReturnType<typeof useSettingsState> | null>(null);

export function SettingsStateProvider({ children }: { children: ReactNode }) {
  return <SettingsState.Provider value={useSettingsState()}>{children}</SettingsState.Provider>;
}

export function useDemo() {
  const state = useContext(SettingsState);
  if (!state) throw new Error("Missing settings state provider");
  return state;
}
