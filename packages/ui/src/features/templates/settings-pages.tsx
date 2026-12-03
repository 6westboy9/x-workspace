import { settingsNavigation } from "./navigation";
import { DemoPage } from "./settings-layout";

export function SettingsPage({ path }: { path: string }) {
  const item = settingsNavigation.flatMap(({ items }) => items).find(({ href }) => href === path);
  return <DemoPage title={item?.title ?? "Settings"}>{null}</DemoPage>;
}
