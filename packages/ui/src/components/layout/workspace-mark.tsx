import type { SVGProps } from "react";
import { workspaceGeometry } from "../../lib/workspace-geometry";

export function WorkspaceMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="1024"
      height="1024"
      viewBox={workspaceGeometry.viewBox}
      role="img"
      aria-label="Workspace"
      {...props}
    >
      <rect {...workspaceGeometry.board} fill="var(--primary)" />
      <path
        transform={workspaceGeometry.transform}
        fill="var(--primary-foreground)"
        d={workspaceGeometry.path}
      />
    </svg>
  );
}
