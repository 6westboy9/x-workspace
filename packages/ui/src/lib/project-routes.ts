export type ProjectId = "customer-support" | "agent-workflow";
export type ProjectRoute =
  | { kind: "library" }
  | { kind: "project"; projectId: ProjectId }
  | { kind: "not-found" };

export function resolveProjectRoute(hash: string): ProjectRoute {
  if (["", "#", "#/projects", "#/projects/"].includes(hash))
    return { kind: "library" };
  if (hash === "#/library" || hash.startsWith("#/library/"))
    return { kind: "project", projectId: "customer-support" };
  if (hash === "#/projects/agent-workflow")
    return { kind: "project", projectId: "agent-workflow" };
  return { kind: "not-found" };
}
