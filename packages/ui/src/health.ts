export type HealthStatus =
  | "up"
  | "unhealthy"
  | "unreachable"
  | "timeout"
  | "invalid_response"
  | "preview"
  | "ipc_error";

export type HealthResult = { status: HealthStatus };

export type HealthAdapter = {
  getInitialHealth(): Promise<HealthResult>;
  checkServerHealth(): Promise<HealthResult>;
};
