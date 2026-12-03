import { useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import type { HealthAdapter, HealthStatus } from "../../health";
const labels: Record<HealthStatus | "checking", string> = {
  up: "服务已连接",
  unhealthy: "服务状态异常",
  unreachable: "无法连接服务",
  timeout: "连接超时",
  invalid_response: "服务响应异常",
  preview: "需在桌面应用中验证",
  ipc_error: "桌面通信异常",
  checking: "正在检查服务",
};
export function ServerStatus({ health }: { health: HealthAdapter }) {
  const [status, setStatus] = useState<HealthStatus | "checking">("checking");
  const mounted = useRef(false);
  const busy = useRef(false);
  useEffect(() => {
    let active = true;
    mounted.current = true;
    health.getInitialHealth().then((result) => {
      if (active) setStatus(result.status);
    });
    return () => {
      active = false;
      mounted.current = false;
    };
  }, []);
  async function retry() {
    if (busy.current) return;
    busy.current = true;
    setStatus("checking");
    const result = await health.checkServerHealth();
    if (mounted.current) setStatus(result.status);
    busy.current = false;
  }
  return (
    <div className="server-status" data-status={status}>
      <span className="status-dot" aria-hidden="true" />
      <span role="status" aria-live="polite">
        {labels[status]}
      </span>
      {!["up", "preview"].includes(status) && (
        <button
          className="rail-button status-retry"
          onClick={retry}
          disabled={status === "checking"}
          aria-label="重新检查服务"
          title="重新检查服务"
        >
          <RefreshCw className={status === "checking" ? "animate-spin" : ""} />
        </button>
      )}
    </div>
  );
}
