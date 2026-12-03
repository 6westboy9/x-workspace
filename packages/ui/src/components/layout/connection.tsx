import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { RefreshCw } from "lucide-react";
import { SettingsSection } from "./settings-section";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

const defaultAddress = "http://127.0.0.1:8080";
const addressKey = "workspace.service.address.v1";
const statusText = {
  checking: "Checking service",
  up: "Service connected",
  unhealthy: "Service unhealthy",
  unreachable: "Cannot reach service",
  timeout: "Connection timed out",
  invalid_response: "Unexpected service response",
  invalid_address: "Invalid service address",
  ipc_error: "Desktop communication failed",
  preview: "Connection checks require the desktop app",
} as const;
type Status = keyof typeof statusText;

function normalizeAddress(value: string) {
  try {
    const url = new URL(value.trim());
    if (!/^https?:\/\//i.test(value.trim()) || !["http:", "https:"].includes(url.protocol) ||
      !url.hostname || url.username || url.password || url.href.includes("?") || url.href.includes("#")) return null;
    return url.href;
  } catch {
    return null;
  }
}

export function readServiceAddress(fallback = "") {
  try {
    return normalizeAddress(localStorage.getItem(addressKey) ?? "") ?? fallback;
  } catch {
    return fallback;
  }
}

export function useConnection(probe: (address: string) => Promise<Status>, native: boolean, defaultServiceAddress = defaultAddress) {
  const [address, setAddress] = useState(() => readServiceAddress(defaultServiceAddress));
  const [status, setStatus] = useState<Status>(native ? "checking" : "preview");
  const request = useRef(0);
  const check = useCallback(async (target: string) => {
    const id = ++request.current;
    if (!native) return;
    setStatus("checking");
    try {
      const result = await probe(target);
      if (id === request.current) setStatus(result);
    } catch {
      if (id === request.current) setStatus("ipc_error");
    }
  }, [native, probe]);
  useEffect(() => {
    void check(address);
    return () => { request.current++; };
  }, [address, check]);

  function save(next: string) {
    try {
      localStorage.setItem(addressKey, next);
    } catch {
      // The address is still available for the current session.
    }
    if (next === address) void check(next);
    else setAddress(next);
  }

  return { address, status, save, retry: () => { void check(address); } };
}

export function Connection({ address, status, save, retry }: ReturnType<typeof useConnection>) {
  const [draft, setDraft] = useState(address);
  const [invalid, setInvalid] = useState(false);
  const preview = status === "preview";
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = draft.trim() ? normalizeAddress(draft) : "";
    if (next === null) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    setDraft(next);
    save(next);
  }
  return (
    <SettingsSection title="Remote service">
      <form className="flex flex-col gap-2" onSubmit={submit} noValidate>
        <Label htmlFor="service-address">Service address</Label>
        <div className="flex flex-wrap gap-2">
          <Input id="service-address" type="url" className="min-w-0 flex-1 basis-44" placeholder="Use the configured default"
            value={draft} aria-invalid={invalid} aria-describedby={invalid ? "address-error" : undefined}
            onChange={(event) => { setDraft(event.target.value); setInvalid(false); }} />
          <Button type="submit" disabled={preview && draft === address}>{preview ? "Save address" : "Save and check"}</Button>
        </div>
        {invalid && <p id="address-error" role="alert" className="text-destructive text-sm">Enter an HTTP or HTTPS address without credentials, a query, or a fragment.</p>}
      </form>
      <div className="flex min-h-8 flex-wrap items-center gap-2">
        <span role="status" aria-live="polite">
          <Badge className="h-auto whitespace-normal" variant={status === "up" ? "default" : "secondary"}>{statusText[status]}</Badge>
        </span>
        {!preview && (
          <Button type="button" variant="outline" size="icon" aria-label="Retry connection" title="Retry connection" disabled={status === "checking"} onClick={retry}>
            <RefreshCw className={status === "checking" ? "animate-spin" : undefined} />
          </Button>
        )}
      </div>
    </SettingsSection>
  );
}
