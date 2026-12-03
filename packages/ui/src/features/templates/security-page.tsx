import { useCopyText } from "../../app/runtime-provider";
import { useTemplateText } from "./template-locale";
import { useState, type ReactNode } from "react";
import {
  RotateCcwIcon,
  PlusIcon,
  Trash2Icon,
  EyeIcon,
  EyeOffIcon,
  CopyIcon,
  MonitorIcon,
  SmartphoneIcon,
  ShieldIcon,
  ShieldCheckIcon,
  TriangleAlertIcon,
  DatabaseIcon,
  CheckIcon,
} from "lucide-react";
import { SettingsSection } from "../../components/layout/settings-section";
import { SettingsSwitchRow } from "../../components/layout/settings-switch-row";
import { ConfirmDialog } from "../../components/layout/confirm-dialog";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "../../components/ui/card";
import { Checkbox } from "../../components/ui/checkbox";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Label } from "../../components/ui/label";
import { Switch } from "../../components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../../components/ui/dialog";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "../../components/ui/table";
import { toast } from "../../components/ui/toast";
import { DemoPage, SettingsTabs } from "./settings-layout";
import { SettingsSelect } from "./general-page";
import { settingsSwitchClass } from "./assignment-page";
import { useDemo, type DemoData } from "./demo-state";
type SecuritySettings = Pick<
  DemoData,
  "workspace" | "data" | "messenger" | "links"
>;
const sessions = [
  { label: "Default (no expiry)", value: "default" },
  { label: "1 hour", value: "1h" },
  { label: "8 hours", value: "8h" },
  { label: "24 hours", value: "24h" },
  { label: "7 days", value: "7d" },
  { label: "30 days", value: "30d" },
];
const statuses = {
  completed: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  pending: "bg-amber-500/15 text-amber-600 dark:text-amber-500",
  critical: "bg-destructive/15 text-destructive",
  none: "bg-muted text-muted-foreground",
};
function SecurityHealth({ settings }: { settings: SecuritySettings }) {
  const tx = useTemplateText();

  const { workspace, data, messenger, links } = settings;
  const done = (value: boolean) =>
    value ? ("completed" as const) : ("pending" as const);
  const sections: {
    id: string;
    title: string;
    icon: typeof ShieldIcon;
    items: { label: string; status: keyof typeof statuses; value?: string }[];
  }[] = [
    {
      id: "auth",
      title: tx("Authentication & Access"),
      icon: ShieldIcon,
      items: [
        {
          label: tx("Secure login required"),
          status: workspace.auth.emailPassword
            ? ("critical" as const)
            : ("completed" as const),
        },
        {
          label: tx("Require two-factor authentication"),
          status: done(workspace.auth.require2fa),
        },
        {
          label: tx("Set custom teammate session length"),
          status: done(workspace.teammateSessionDuration !== "default"),
          value:
            workspace.teammateSessionDuration === "default"
              ? "Default"
              : sessions.find(
                  (item) => item.value === workspace.teammateSessionDuration,
                )?.label,
        },
        {
          label: tx("Restrict workspace access by IP"),
          status: workspace.ipAllowlist.enabled
            ? ("completed" as const)
            : ("none" as const),
        },
      ],
    },
    {
      id: "messenger",
      title: tx("Messenger Security"),
      icon: MonitorIcon,
      items: [
        {
          label: tx("Enforce Web Messenger security"),
          status: done(messenger.enforcement.web),
        },
        {
          label: tx("Enforce iOS Messenger security"),
          status: done(messenger.enforcement.ios),
        },
        {
          label: tx("Enforce Android Messenger security"),
          status: done(messenger.enforcement.android),
        },
        {
          label: tx("Identity verification secret keys"),
          status: messenger.secretKeys.length
            ? ("completed" as const)
            : ("none" as const),
          value: String(messenger.secretKeys.length),
        },
      ],
    },
    {
      id: "data",
      title: tx("Data Protection"),
      icon: DatabaseIcon,
      items: [
        {
          label: tx("Enable content redaction"),
          status: done(data.contentRedaction),
        },
        {
          label: tx("Enable link safety warnings"),
          status: done(links.untrustedWarnings && links.maliciousWarnings),
        },
        {
          label: tx("Exclude conversation content from notification emails"),
          status: done(!data.notificationEmailContent),
        },
      ],
    },
  ];
  const recommended = sections
    .flatMap((section) => section.items)
    .filter((item) => item.status === "critical");
  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h2 className="flex items-center gap-2 text-base font-semibold">
          <ShieldCheckIcon className="size-5" />
          {tx("Security Health Check")}
        </h2>
        <p className="text-muted-foreground text-sm">
          {tx("An overview of your workspace security settings.")}
        </p>
      </div>
      {recommended.length > 0 && (
        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="text-sm font-semibold">
              {tx("Recommended actions")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {recommended.map((item) => (
              <div
                key={item.label}
                className="border-destructive/30 bg-destructive/5 flex items-center justify-between gap-3 rounded-lg border px-4 py-3"
              >
                <div className="flex items-center gap-2">
                  <TriangleAlertIcon className="text-destructive size-4 shrink-0" />
                  <span className="text-sm font-medium">{tx(item.label)}</span>
                </div>
                <Badge className={statuses[item.status]}>
                  {tx("Critical")}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
      {sections.map((section) => {
        const pending = section.items.filter(
          (item) => item.status !== "none" && item.status !== "completed",
        ).length;
        return (
          <Card key={section.id} className="shadow-none">
            <CardHeader>
              <CardTitle className="flex gap-2 text-sm font-semibold max-md:flex-col md:items-center md:justify-between">
                <div className="flex items-center gap-1">
                  <section.icon className="text-muted-foreground size-4" />
                  <span>{tx(section.title)}</span>
                </div>
                <Badge
                  className={pending ? statuses.pending : statuses.completed}
                >
                  {tx(
                    pending
                      ? `${pending} of ${section.items.filter((item) => item.status !== "none").length} pending`
                      : "All set",
                  )}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="divide-border divide-y">
              {section.items.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <span className="text-sm">{tx(item.label)}</span>
                  <span className="flex items-center gap-2">
                    {"value" in item && (
                      <span className="text-muted-foreground text-sm">
                        {tx(item.value)}
                      </span>
                    )}
                    {item.status === "completed" ? (
                      <CheckIcon className="size-4 text-emerald-500" />
                    ) : (
                      <Badge className={statuses[item.status]}>
                        {tx(
                          item.status[0].toUpperCase() + item.status.slice(1),
                        )}
                      </Badge>
                    )}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
export function SecurityPage() {
  const copyText = useCopyText();
  const tx = useTemplateText();

  const { data, setData, defaults } = useDemo(),
    initial: SecuritySettings = {
      workspace: data.workspace,
      data: data.data,
      messenger: data.messenger,
      links: data.links,
    };
  const [settings, setSettings] = useState(() => structuredClone(initial)),
    [keyOpen, setKeyOpen] = useState(false),
    [policyOpen, setPolicyOpen] = useState(false),
    [keyDraft, setKeyDraft] = useState({ name: "", platform: "All" }),
    [policyDraft, setPolicyDraft] = useState({
      item: "",
      type: "domain",
      action: "trusted",
    }),
    [revealed, setRevealed] = useState<Record<string, boolean>>({}),
    [showDefaults, setShowDefaults] = useState(false),
    [remove, setRemove] = useState<{
      kind: "key" | "policy";
      id: string;
      name: string;
    } | null>(null);
  const update = <K extends keyof SecuritySettings>(
    key: K,
    next: Partial<SecuritySettings[K]>,
  ) => setSettings((old) => ({ ...old, [key]: { ...old[key], ...next } }));
  const row = (
    id: string,
    title: string,
    description: string,
    checked: boolean,
    onCheckedChange: (value: boolean) => void,
    disabled?: boolean,
  ) => (
    <SettingsSwitchRow
      key={id}
      {...{
        id,
        title: tx(title),
        description: tx(description),
        checked,
        onCheckedChange,
        disabled,
      }}
    />
  );
  const auth = settings.workspace.auth;
  const workspace = (
    <div className="space-y-5">
      <SettingsSection
        title={tx("Authentication methods")}
        description={tx(
          "Require secure authentication methods like 2FA or SAML SSO for everyone in your workspace.",
        )}
      >
        {tx(
          (
            [
              [
                "emailPassword",
                "auth-email-password",
                "Email and password",
                "Allow teammates to sign in with an email and password. Turn off to enforce SSO only.",
              ],
              [
                "require2fa",
                "auth-require-2fa",
                "Require two-factor authentication",
                "Force every teammate to set up 2FA before they can access the workspace.",
              ],
              [
                "googleSso",
                "auth-google-sso",
                "Google sign-in",
                "Let teammates sign in using your Google domain.",
              ],
              [
                "samlSso",
                "auth-saml-sso",
                "SAML SSO",
                "Enable your team to log in with your identity provider.",
              ],
            ] as const
          ).map(([key, id, title, description]) =>
            row(id, title, description, auth[key], (value) =>
              update("workspace", { auth: { ...auth, [key]: value } }),
            ),
          ),
        )}
      </SettingsSection>
      <SettingsSection
        title={tx("Security contact")}
        description={tx(
          "The email address we'll contact if there's a security incident. Use a group alias multiple people can access.",
        )}
      >
        <div className="space-y-2">
          <Label htmlFor="security-contact">{tx("Email")}</Label>
          <Input
            id="security-contact"
            type="email"
            value={settings.workspace.securityContactEmail}
            onChange={(event) =>
              update("workspace", { securityContactEmail: event.target.value })
            }
            placeholder={tx("security@example.com")}
          />
        </div>
      </SettingsSection>
      <SettingsSection
        title={tx("Teammate sessions")}
        description={tx(
          "Control how long a signed-in teammate session stays valid before they must log in again.",
        )}
      >
        <SettingsSelect
          id="session-duration"
          label={tx("Session length")}
          items={tx(sessions)}
          value={settings.workspace.teammateSessionDuration}
          onChange={(teammateSessionDuration) =>
            update("workspace", { teammateSessionDuration })
          }
        />
      </SettingsSection>
      {(
        [
          {
            key: "ipAllowlist",
            title: tx("Workspace access restrictions"),
            description: tx(
              "Only allow access to your workspace from specific IP addresses.",
            ),
            id: "ip-allowlist",
            label: tx("Allowed IPs"),
            toggle: "Enable IP allowlist",
            help: "When enabled, sign-in is blocked from any IP not listed below.",
            placeholder:
              "Leaving this blank will allow access from any IP address.",
          },
          {
            key: "restApiAllowlist",
            title: tx("REST API access restrictions"),
            description: tx(
              "Only allow REST API requests from specific IP addresses.",
            ),
            id: "rest-allowlist",
            label: tx("Allowed IPs for REST API"),
            toggle: "Enable REST API IP allowlist",
            help: "When enabled, API requests are blocked from any IP not listed below.",
            placeholder:
              "Leaving this blank will allow API access from any IP address.",
          },
        ] as const
      ).map((section) => (
        <SettingsSection
          key={section.key}
          title={tx(section.title)}
          description={tx(section.description)}
        >
          {tx(
            row(
              `${section.id}-enabled`,
              section.toggle,
              section.help,
              settings.workspace[section.key].enabled,
              (value) =>
                update("workspace", {
                  [section.key]: {
                    ...settings.workspace[section.key],
                    enabled: value,
                  },
                }),
            ),
          )}
          <div className="space-y-2">
            <Label htmlFor={section.id}>{tx(section.label)}</Label>
            <Textarea
              id={section.id}
              rows={3}
              disabled={!settings.workspace[section.key].enabled}
              value={settings.workspace[section.key].ips}
              onChange={(event) =>
                update("workspace", {
                  [section.key]: {
                    ...settings.workspace[section.key],
                    ips: event.target.value,
                  },
                })
              }
              placeholder={tx(section.placeholder)}
            />
            {section.key === "ipAllowlist" && (
              <p className="text-muted-foreground text-xs">
                {tx(
                  "Comma-separated list of IPs and/or ranges. e.g. 192.168.0.1 or 192.168.0.1/25",
                )}
              </p>
            )}
          </div>
        </SettingsSection>
      ))}
    </div>
  );
  const privacy = (
    <div className="space-y-5">
      {[
        {
          title: tx("Content & privacy"),
          description: tx(
            "Control how sensitive conversation data is handled and shared.",
          ),
          items: [
            {
              key: "contentRedaction",
              id: "content-redaction",
              title: tx("Content redaction"),
              description: tx(
                "Automatically redact sensitive data in conversations using built-in and custom rules. Matched content is replaced with asterisks.",
              ),
            },
            {
              key: "notificationEmailContent",
              id: "notification-email-content",
              title: tx("Include conversation content in notification emails"),
              description: tx(
                "Include the contents of conversations when users or leads are notified of replies.",
              ),
            },
            {
              key: "leadEmailIdentification",
              id: "lead-email-identification",
              title: tx("Lead email identification"),
              description: tx(
                "If a lead clicks through from a link in your email, identify them so you can greet them with a personalized in-app message.",
              ),
            },
          ],
        },
        {
          title: tx("Conversation merging"),
          description: tx(
            "Merging conversations across identities can help consolidate duplicates but may pose privacy risks. Use with caution.",
          ),
          items: [
            {
              key: "crossUserMerging",
              id: "cross-user-merging",
              title: tx("Merge conversations across different users"),
              description: tx(
                "Let teammates merge conversations from different users into one thread. Different user identities will be merged.",
              ),
            },
            {
              key: "unverifiedLeadMerging",
              id: "unverified-lead-merging",
              title: tx("Merge unverified leads into users"),
              description: tx(
                "Automatically merge unverified leads into an existing user when their details match.",
              ),
            },
          ],
        },
      ].map((section) => (
        <SettingsSection
          key={section.title}
          title={tx(section.title)}
          description={tx(section.description)}
        >
          {tx(
            section.items.map((item) => {
              const key = item.key as keyof typeof settings.data;
              return row(
                item.id,
                item.title,
                item.description,
                settings.data[key],
                (value) => update("data", { [key]: value }),
              );
            }),
          )}
        </SettingsSection>
      ))}
    </div>
  );
  const messenger = (
    <div className="space-y-6">
      <section className="space-y-3">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold">{tx("Messenger Security")}</h2>
          <p className="text-muted-foreground text-sm">
            {tx(
              "Messenger Security prevents third parties from impersonating your logged-in users and seeing their conversations. We strongly recommend enforcing it on every platform.",
            )}
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {(
            [
              { key: "web", label: tx("Web messenger"), icon: MonitorIcon },
              {
                key: "ios",
                label: tx("iOS messenger"),
                icon: SmartphoneIcon,
              },
              {
                key: "android",
                label: tx("Android messenger"),
                icon: SmartphoneIcon,
              },
            ] as const
          ).map((platform) => {
            const enabled = settings.messenger.enforcement[platform.key];
            return (
              <Card key={platform.key} className="shadow-none">
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <platform.icon className="text-muted-foreground size-5" />
                    <Badge variant={enabled ? "default" : "secondary"}>
                      {tx(enabled ? "On" : "Off")}
                    </Badge>
                  </div>
                  <div className="flex justify-between gap-2 max-xl:flex-col xl:items-center">
                    <div className="space-y-0.5">
                      <p className="text-sm font-medium">
                        {tx(platform.label)}
                      </p>
                      <p className="text-muted-foreground text-xs">
                        {tx("Security is ")}
                        {tx(enabled ? "enforced" : "not enforced")}
                        {tx(" for")}
                        {tx(" ")}
                        {tx(platform.label.replace(" messenger", ""))}
                        {tx(".")}
                      </p>
                    </div>
                    <Switch
                      aria-label={tx(`Enforce ${platform.label}`)}
                      checked={enabled}
                      onCheckedChange={(value) =>
                        update("messenger", {
                          enforcement: {
                            ...settings.messenger.enforcement,
                            [platform.key]: value,
                          },
                        })
                      }
                      className={`${settingsSwitchClass} mb-0`}
                    />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-sm font-semibold">{tx("Secret keys")}</h2>
            <p className="text-muted-foreground text-sm">
              {tx(
                "Keys used to sign identity verification requests between your backend and the Messenger.",
              )}
            </p>
          </div>
          <Button
            size="lg"
            className="gap-2"
            onClick={() => {
              setKeyDraft({ name: "", platform: "All" });
              setKeyOpen(true);
            }}
          >
            <PlusIcon className="size-4" />
            <span className="max-sm:hidden">{tx("Create new")}</span>
          </Button>
        </div>
        <Card className="overflow-hidden py-0 shadow-none">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                {[
                  "Name",
                  "Key",
                  "Platform",
                  "Created on",
                  "Last used",
                  "Actions",
                ].map((label, index) => (
                  <TableHead
                    key={label}
                    className={`text-muted-foreground ${index === 0 ? "first:pl-4" : ""} ${index === 5 ? "text-right last:pr-4" : ""}`}
                  >
                    {label === "Actions" ? (
                      <span className="sr-only">{tx("Actions")}</span>
                    ) : (
                      tx(label)
                    )}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {settings.messenger.secretKeys.map((key) => (
                <TableRow key={key.id}>
                  <TableCell className="h-14 font-medium first:pl-4">
                    {key.name}
                  </TableCell>
                  <TableCell className="h-14">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs">
                        {tx(
                          revealed[key.id]
                            ? key.key
                            : "•".repeat(Math.min(key.key.length, 24)),
                        )}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-6"
                        aria-label={tx(
                          revealed[key.id] ? "Hide key" : "Reveal key",
                        )}
                        onClick={() =>
                          setRevealed((old) => ({
                            ...old,
                            [key.id]: !old[key.id],
                          }))
                        }
                      >
                        {revealed[key.id] ? (
                          <EyeOffIcon className="size-3.5" />
                        ) : (
                          <EyeIcon className="size-3.5" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-6"
                        aria-label={tx("Copy key")}
                        onClick={async () => {
                          try {
                            await copyText(key.key);
                            toast.success(tx("Secret key copied to clipboard"));
                          } catch {
                            toast.error(tx("Could not copy the secret key"));
                          }
                        }}
                      >
                        <CopyIcon className="size-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell className="h-14">
                    <Badge variant="secondary">{tx(key.platform)}</Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground h-14">
                    {tx.date(key.createdAt)}
                  </TableCell>
                  <TableCell className="text-muted-foreground h-14">
                    {tx.date(key.lastUsedAt)}
                  </TableCell>
                  <TableCell className="h-14 text-right last:pr-4">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground hover:text-destructive size-8"
                      aria-label={tx(`Delete ${key.name}`)}
                      onClick={() =>
                        setRemove({ kind: "key", id: key.id, name: key.name })
                      }
                    >
                      <Trash2Icon className="size-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {settings.messenger.secretKeys.length === 0 && (
                <TableRow className="hover:bg-transparent">
                  <TableCell
                    colSpan={6}
                    className="text-muted-foreground h-24 text-center"
                  >
                    {tx(
                      "No secret keys yet. Create one to enable identity verification.",
                    )}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>
      </section>
    </div>
  );
  const links = (
    <div className="space-y-5">
      <SettingsSection
        title={tx("Link safety")}
        description={tx(
          "Control security settings for links in conversations.",
        )}
      >
        {tx(
          row(
            "untrusted-warnings",
            "Untrusted warnings",
            "Warn teammates before opening links from untrusted domains.",
            settings.links.untrustedWarnings,
            (value) => update("links", { untrustedWarnings: value }),
          ),
        )}
        {tx(
          row(
            "malicious-warnings",
            "Malicious warnings",
            "Warn teammates when a link is detected as potentially malicious.",
            settings.links.maliciousWarnings,
            (value) => update("links", { maliciousWarnings: value }),
          ),
        )}
      </SettingsSection>
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold">
            {tx("Trusted and blocked links")}
          </h2>
          <Button
            size="lg"
            className="gap-2"
            onClick={() => {
              setPolicyDraft({ item: "", type: "domain", action: "trusted" });
              setPolicyOpen(true);
            }}
          >
            <PlusIcon className="size-4" />
            {tx("Add policy")}
          </Button>
        </div>
        <Label className="flex items-center gap-2" htmlFor="show-defaults">
          <Checkbox
            id="show-defaults"
            checked={showDefaults}
            onCheckedChange={(value) => setShowDefaults(value === true)}
          />
          {tx("Show default policies")}
        </Label>
        <Card className="overflow-hidden py-0 shadow-none">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                {["Item", "Type", "Action", "Added by", "Date", "Actions"].map(
                  (label) => (
                    <TableHead
                      key={label}
                      className="text-muted-foreground first:pl-4 last:pr-4"
                    >
                      {label === "Actions" ? (
                        <span className="sr-only">{tx("Actions")}</span>
                      ) : (
                        tx(label)
                      )}
                    </TableHead>
                  ),
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {settings.links.policies
                .filter((policy) => showDefaults || !policy.isDefault)
                .map((policy) => (
                  <TableRow key={policy.id}>
                    <TableCell className="h-14 font-medium first:pl-4">
                      {policy.item}
                      {policy.isDefault && (
                        <Badge variant="secondary" className="ml-2">
                          {tx("Default")}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="h-14 capitalize">
                      {tx(policy.type)}
                    </TableCell>
                    <TableCell className="h-14">
                      <Badge
                        className={
                          policy.action === "trusted"
                            ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                            : "bg-destructive/15 text-destructive"
                        }
                      >
                        {tx(
                          policy.action === "trusted" ? "Trusted" : "Blocked",
                        )}
                      </Badge>
                    </TableCell>
                    <TableCell className="h-14">{policy.addedBy}</TableCell>
                    <TableCell className="text-muted-foreground h-14">
                      {tx.date(policy.date)}
                    </TableCell>
                    <TableCell className="h-14 text-right last:pr-4">
                      {policy.isDefault ? (
                        "—"
                      ) : (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-muted-foreground hover:text-destructive size-8"
                          aria-label={tx(`Delete ${policy.item}`)}
                          onClick={() =>
                            setRemove({
                              kind: "policy",
                              id: policy.id,
                              name: policy.item,
                            })
                          }
                        >
                          <Trash2Icon className="size-4" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </Card>
      </section>
    </div>
  );
  const modal = (
    open: boolean,
    onOpenChange: (value: boolean) => void,
    title: string,
    description: string,
    children: ReactNode,
    action: ReactNode,
  ) => (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{tx(title)}</DialogTitle>
          <DialogDescription>{tx(description)}</DialogDescription>
        </DialogHeader>
        {tx(children)}
        <DialogFooter>
          <Button
            size="compact"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            {tx("Cancel")}
          </Button>
          {tx(action)}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
  return (
    <>
      <DemoPage
        title={tx("Security")}
        description={tx("Protect your workspace, data, and customers.")}
        contentClassName="flex max-w-none flex-col overflow-hidden p-0 sm:p-0"
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="lg"
              className="gap-2 max-sm:size-8"
              onClick={() => {
                const initial = structuredClone({
                  workspace: defaults.workspace,
                  data: defaults.data,
                  messenger: defaults.messenger,
                  links: defaults.links,
                });
                setSettings(initial);
                setData((old) => ({ ...old, ...structuredClone(initial) }));
                toast.success(tx("Security settings reset to defaults"));
              }}
            >
              <RotateCcwIcon className="size-4" />
              <span className="max-sm:hidden">{tx("Reset")}</span>
            </Button>
            <Button
              size="lg"
              onClick={() => {
                setData((old) => ({ ...old, ...structuredClone(settings) }));
                toast.success(tx("Security settings saved"));
              }}
            >
              {tx("Save")}
            </Button>
          </div>
        }
      >
        <SettingsTabs
          defaultValue="workspace"
          items={[
            { value: "workspace", label: tx("Workspace"), content: workspace },
            { value: "data", label: tx("Data"), content: privacy },
            { value: "messenger", label: tx("Messenger"), content: messenger },
            { value: "links", label: tx("Links"), content: links },
            {
              value: "health",
              label: tx("Health Check"),
              content: <SecurityHealth settings={settings} />,
            },
          ]}
        />
      </DemoPage>
      {modal(
        keyOpen,
        setKeyOpen,
        "Create secret key",
        "Use this key on your backend to sign identity verification requests.",
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="secret-key-name">{tx("Name")}</Label>
            <Input
              id="secret-key-name"
              value={keyDraft.name}
              onChange={(event) =>
                setKeyDraft({ ...keyDraft, name: event.target.value })
              }
              placeholder={tx("e.g. Web production")}
            />
          </div>
          <SettingsSelect
            id="secret-key-platform"
            label={tx("Platform")}
            value={keyDraft.platform}
            items={tx([
              { label: tx("All platforms"), value: "All" },
              ...["Web", "iOS", "Android"].map((value) => ({
                label: value,
                value,
              })),
            ])}
            onChange={(platform) => setKeyDraft({ ...keyDraft, platform })}
          />
        </div>,
        <Button
          size="compact"
          disabled={!keyDraft.name.trim()}
          onClick={() => {
            update("messenger", {
              secretKeys: [
                {
                  id: `sk-${crypto.randomUUID()}`,
                  name: keyDraft.name.trim(),
                  platform: keyDraft.platform,
                  key: `sk_demo_${crypto.randomUUID().replace(/-/g, "")}`,
                  createdAt: new Date().toISOString(),
                  lastUsedAt: null,
                },
                ...settings.messenger.secretKeys,
              ],
            });
            setKeyOpen(false);
            toast.success(tx("Secret key created"));
          }}
        >
          {tx("Create key")}
        </Button>,
      )}
      {modal(
        policyOpen,
        setPolicyOpen,
        "Add link policy",
        "Trusted links skip warnings and malicious detection. Blocked links can't be opened by teammates.",
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="policy-item">{tx("Domain or URL")}</Label>
            <Input
              id="policy-item"
              placeholder={tx("*.example.com")}
              value={policyDraft.item}
              onChange={(event) =>
                setPolicyDraft({ ...policyDraft, item: event.target.value })
              }
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <SettingsSelect
              id="policy-type"
              label={tx("Type")}
              value={policyDraft.type}
              items={tx([
                { label: tx("Domain"), value: "domain" },
                { label: tx("URL"), value: "url" },
              ])}
              onChange={(type) => setPolicyDraft({ ...policyDraft, type })}
            />
            <SettingsSelect
              id="policy-action"
              label={tx("Action")}
              value={policyDraft.action}
              items={tx([
                { label: tx("Trusted"), value: "trusted" },
                { label: tx("Blocked"), value: "blocked" },
              ])}
              onChange={(action) => setPolicyDraft({ ...policyDraft, action })}
            />
          </div>
        </div>,
        <Button
          size="compact"
          disabled={!policyDraft.item.trim()}
          onClick={() => {
            update("links", {
              policies: [
                {
                  id: `lp-${crypto.randomUUID()}`,
                  ...policyDraft,
                  item: policyDraft.item.trim(),
                  addedBy: data.currentUser.name,
                  date: new Date().toISOString(),
                  isDefault: false,
                },
                ...settings.links.policies,
              ],
            });
            setPolicyOpen(false);
            toast.success(tx("Link policy added"));
          }}
        >
          {tx("Add policy")}
        </Button>,
      )}
      <ConfirmDialog
        open={remove !== null}
        onOpenChange={(value) => !value && setRemove(null)}
        title={tx(
          remove?.kind === "key" ? "Delete secret key?" : "Delete link policy?",
        )}
        description={
          remove?.kind === "key" ? (
            <>
              {tx("Deleting ")}
              <span className="font-medium">{remove.name}</span>
              {tx(
                " will immediately break any integration signing requests with it. This can't be undone.",
              )}
            </>
          ) : (
            <>
              {tx("Delete ")}
              <span className="font-medium">{remove?.name}</span>
              {tx("? This can't be undone.")}
            </>
          )
        }
        onConfirm={() => {
          if (!remove) return;
          if (remove.kind === "key")
            update("messenger", {
              secretKeys: settings.messenger.secretKeys.filter(
                (key) => key.id !== remove.id,
              ),
            });
          else
            update("links", {
              policies: settings.links.policies.filter(
                (policy) => policy.id !== remove.id,
              ),
            });
          toast.success(
            tx(
              remove.kind === "key"
                ? "Secret key deleted"
                : "Link policy deleted",
            ),
          );
          setRemove(null);
        }}
      />
    </>
  );
}
