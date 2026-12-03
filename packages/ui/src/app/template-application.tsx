import {
  Suspense,
  Component,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  CheckIcon,
  ChevronDownIcon,
  FolderOpenIcon,
  MinusIcon,
  MoonIcon,
  SearchIcon,
  SquareIcon,
  SunIcon,
  XIcon,
} from "lucide-react";
import { RuntimeProvider } from "./runtime-provider";
import type { ShellRuntime, WindowAction } from "../runtime";
import type { HealthAdapter } from "../health";
import { useTheme } from "./theme-provider";
import { useThemeIcons } from "../hooks/use-theme-icons";
import { resolveProjectRoute, type ProjectId } from "../lib/project-routes";
import { ComponentLocaleProvider } from "../lib/component-locale";
import { fontOptions, presetOptions } from "../lib/theme-settings";
import { projects, type ProjectSearchGroup } from "./project-registry";
import { ThemeCustomizer } from "../components/layout/theme-customizer";
import { ServerStatus } from "../components/layout/server-status";
import { WorkspaceMark } from "../components/layout/workspace-mark";
import { FloatingActionButton } from "../components/layout/floating-action-button";
import { CommandPalette } from "../components/layout/command-palette";
import { Button } from "../components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "../components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "../components/ui/dialog";
import { Toaster } from "../components/ui/toast";
import "../components/layout/shell.css";
import "./project-library.css";

const ProjectLibraryPage = lazy(() =>
  import("./project-library-page").then(({ ProjectLibraryPage }) => ({
    default: ProjectLibraryPage,
  })),
);

class ProjectLoadBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div role="alert" className="p-6">
        <p>项目加载失败，请重新加载。</p>
        <Button onClick={() => location.reload()}>重新加载</Button>
      </div>
    ) : (
      this.props.children
    );
  }
}
function Application({
  runtime,
  health,
  serviceSettings,
}: {
  runtime: ShellRuntime;
  health: HealthAdapter;
  serviceSettings: ReactNode;
}) {
  useThemeIcons(runtime);
  const { theme, toggle, settings, updateSettings, reset, changed } =
    useTheme();
  const [hash, setHash] = useState(() => location.hash);
  const route = resolveProjectRoute(hash);
  const project =
    route.kind === "project"
      ? projects.find((item) => item.id === route.projectId)
      : undefined;
  const [search, setSearch] = useState(false);
  const [about, setAbout] = useState(false);
  const [windowError, setWindowError] = useState("");
  const [scopedSearch, setScopedSearch] = useState<{
    id: ProjectId;
    groups: ProjectSearchGroup[];
  } | null>(null);
  const main = useRef<HTMLElement>(null);
  const aboutTrigger = useRef<HTMLButtonElement | null>(null);
  const onSearchGroups = useCallback(
    (id: ProjectId, groups: ProjectSearchGroup[]) =>
      setScopedSearch({ id, groups }),
    [],
  );
  useEffect(() => {
    const change = () => {
      setHash(location.hash);
      setSearch(false);
      main.current?.focus();
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if (
        !event.isComposing &&
        event.keyCode !== 229 &&
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        setSearch((value) => !value);
      }
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  async function controlWindow(action: WindowAction) {
    try {
      await runtime.controlWindow(action);
      setWindowError("");
    } catch {
      setWindowError("窗口操作未完成，请重试。");
    }
  }
  const projectItems = projects.map((item) => ({
    title: item.name,
    href: item.entry,
    icon: item.icon,
  }));
  const groups: ProjectSearchGroup[] = [
    {
      title: "项目",
      items: [
        { title: "项目库", href: "#/projects", icon: FolderOpenIcon },
        ...projectItems,
      ],
    },
    ...(project && scopedSearch?.id === project.id ? scopedSearch.groups : []),
  ];
  const standalone =
    route.kind !== "library" &&
    (project?.id !== "customer-support" ||
      /\/library\/(login|register|forgot-password|reset-password|404)(?:$|\?)/.test(
        hash,
      ) ||
      ["#/library", "#/library/"].includes(hash));
  return (
    <div
      className={`template-application project-library-application platform-${runtime.platform}${standalone ? " template-standalone" : ""}`}
    >
      <header className="app-titlebar" data-tauri-drag-region>
        {runtime.platform === "macos" ? (
          <div className="traffic-light-space" data-tauri-drag-region />
        ) : (
          <a href="#/projects" className="brand-space" aria-label="返回项目库">
            <WorkspaceMark className="workspace-mark" />
          </a>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                className="project-switcher"
                aria-label="切换项目"
              />
            }
          >
            <span>{project?.name ?? "项目库"}</span>
            <ChevronDownIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" sideOffset={8} className="w-56">
            <DropdownMenuItem render={<a href="#/projects" />}>
              <FolderOpenIcon />
              项目库
              {route.kind === "library" && <CheckIcon className="ml-auto" />}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <span className="library-demo-label" data-tauri-drag-region>
          演示环境
        </span>
        <div className="titlebar-drag-space" data-tauri-drag-region />
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="打开快捷搜索"
          onClick={() => setSearch(true)}
        >
          <SearchIcon />
        </Button>
        <ThemeCustomizer
          settings={settings}
          onChange={updateSettings}
          onReset={reset}
          changed={changed}
          presets={presetOptions.map((preset) => ({
            ...preset,
            primary: `var(--preset-${preset.value}-primary-${theme})`,
          }))}
          fonts={[...fontOptions]}
          onOpenDocumentation={runtime.openThemeDocumentation}
        />
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label={theme === "light" ? "切换为深色模式" : "切换为浅色模式"}
          onClick={toggle}
        >
          {theme === "light" ? <MoonIcon /> : <SunIcon />}
        </Button>
        <ServerStatus health={health} />
        {runtime.platform === "windows" && (
          <div className="window-controls">
            <button
              aria-label="最小化"
              onClick={() => void controlWindow("minimize")}
            >
              <MinusIcon />
            </button>
            <button
              aria-label="最大化或还原"
              onClick={() => void controlWindow("toggleMaximize")}
            >
              <SquareIcon />
            </button>
            <button
              className="window-close"
              aria-label="关闭窗口"
              onClick={() => void controlWindow("close")}
            >
              <XIcon />
            </button>
          </div>
        )}
      </header>
      <main
        ref={main}
        tabIndex={-1}
        className="project-main outline-none"
        id="project-content"
      >
        {project || route.kind === "library" ? (
          <ProjectLoadBoundary key={project?.id ?? "library"}>
            <Suspense
              fallback={
                <div
                  role="progressbar"
                  aria-label="正在加载项目"
                  className="p-6"
                >
                  正在加载项目…
                </div>
              }
            >
              {project ? (
                <project.View
                  hash={hash}
                  onSearchGroups={onSearchGroups}
                  serviceSettings={serviceSettings}
                />
              ) : (
                <ProjectLibraryPage />
              )}
            </Suspense>
          </ProjectLoadBoundary>
        ) : (
          <div className="library-not-found">
            <span className="text-muted-foreground">404</span>
            <h2>没有找到这个页面</h2>
            <p>可以回到项目库，选择一个项目继续体验。</p>
            <Button render={<a href="#/projects" />}>返回项目库</Button>
          </div>
        )}
      </main>
      <CommandPalette
        open={search}
        onOpenChange={setSearch}
        groups={groups}
        suggestions={projectItems}
        onNavigate={(path) => {
          location.hash = path;
        }}
      />
      {windowError && (
        <div className="window-error" role="alert">
          {windowError}
        </div>
      )}
      <FloatingActionButton
        onClick={(event) => {
          aboutTrigger.current = event.currentTarget;
          setAbout(true);
        }}
      >
        了解更多
      </FloatingActionButton>
      <Dialog open={about} onOpenChange={setAbout}>
        <DialogContent finalFocus={() => aboutTrigger.current}>
          <DialogTitle>关于 Workspace</DialogTitle>
          <DialogDescription>
            这是 Workspace
            页面模板演示。项目库提供客服协作台和智能体工作台，供探索布局、交互与组件组合。所有业务操作仅在本次项目体验中有效，离开项目、刷新或重启后重置，不会创建真实账号、发送邮件或提交业务数据。
          </DialogDescription>
          <Button onClick={() => setAbout(false)}>知道了</Button>
        </DialogContent>
      </Dialog>
      <Toaster theme={theme} />
    </div>
  );
}
export function TemplateApplication(props: {
  runtime: ShellRuntime;
  health: HealthAdapter;
  serviceSettings: ReactNode;
}) {
  return (
    <RuntimeProvider runtime={props.runtime}>
      <ComponentLocaleProvider locale="zh-CN">
        <Application {...props} />
      </ComponentLocaleProvider>
    </RuntimeProvider>
  );
}
