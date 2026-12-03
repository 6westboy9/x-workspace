import { SettingsProjectShell } from "../features/templates/settings-project";

export function ProjectLibraryPage() {
  return (
    <SettingsProjectShell path="/projects">
      <div className="project-library-page flex-1" />
    </SettingsProjectShell>
  );
}
