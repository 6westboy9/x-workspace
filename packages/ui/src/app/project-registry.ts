import { lazy, type ComponentType, type ReactNode } from "react";
import { HeadsetIcon, WorkflowIcon } from "lucide-react";
import type { ProjectId } from "../lib/project-routes";
import type { DemoNavItem } from "../components/layout/demo-shell";
export type ProjectSearchGroup = { title: string; items: DemoNavItem[] };
export type ProjectViewProps = {
  hash: string;
  serviceSettings: ReactNode;
  onSearchGroups: (projectId: ProjectId, groups: ProjectSearchGroup[]) => void;
};
export type ProjectDefinition = {
  id: ProjectId;
  name: string;
  description: string;
  capabilities: string[];
  status?: "building";
  entry: string;
  icon: typeof HeadsetIcon;
  View: ComponentType<ProjectViewProps>;
};
export const projects: ProjectDefinition[] = [
  {
    id: "customer-support",
    name: "客服协作台",
    icon: HeadsetIcon,
    description:
      "从一条客户消息开始，串联会话、工单与知识。体验完整的客服协作界面。",
    capabilities: [
      "收件箱",
      "工单管理",
      "联系人",
      "知识库",
      "智能代理",
      "数据报表",
      "工作区设置",
    ],
    entry: "#/library/inbox",
    View: lazy(
      () => import("../features/templates/settings-project"),
    ),
  },
  {
    id: "agent-workflow",
    name: "智能体工作台",
    status: "building",
    icon: WorkflowIcon,
    description:
      "把一个任务拆成清晰的执行步骤，观察智能体协作、内容输出与每个节点的结果。",
    capabilities: [
      "场景选择",
      "执行流程",
      "实时输出",
      "节点详情",
      "执行记录",
      "停止与重跑",
    ],
    entry: "#/projects/agent-workflow",
    View: lazy(() => import("../features/templates/unavailable-project")),
  },
];
