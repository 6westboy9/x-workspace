import { useCopyText } from "../../app/runtime-provider";
import { useTemplateText } from "./template-locale";
import { useState, useEffect, useRef, type ReactNode } from "react";
import {
  RotateCcwIcon,
  SaveIcon,
  PlusIcon,
  Trash2Icon,
  LinkIcon,
  XIcon,
  CopyIcon,
  CheckIcon,
  MessageCircleMoreIcon,
  MessageSquareTextIcon,
  HelpCircleIcon,
  SparklesIcon,
} from "lucide-react";
import {
  MessengerPreview,
  MessengerBrandLogo,
  type MessengerConfiguration,
} from "../../components/layout/messenger-preview";
import { SettingsSection } from "../../components/layout/settings-section";
import { ScrollArea } from "../../components/ui/scroll-area";
import { SettingsSwitchRow } from "../../components/layout/settings-switch-row";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "../../components/ui/tabs";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
} from "../../components/ui/select";
import { RadioGroup, RadioGroupItem } from "../../components/ui/radio-group";
import { toast } from "../../components/ui/toast";
import { useDemo } from "./demo-state";
import { DemoPage, SettingsTabs } from "./settings-layout";
const options = {
  theme: [
    { label: "Light", value: "light" },
    { label: "Dark", value: "dark" },
    { label: "Match system", value: "system" },
  ],
  background: [
    { label: "Solid", value: "solid" },
    { label: "Gradient", value: "gradient" },
  ],
  headerText: [
    { label: "Auto (contrast)", value: "auto" },
    { label: "Black", value: "black" },
    { label: "White", value: "white" },
  ],
  position: [
    { label: "Bottom right", value: "right" },
    { label: "Bottom left", value: "left" },
  ],
  cornerRadius: [
    { label: "None", value: "none" },
    { label: "Small", value: "sm" },
    { label: "Medium", value: "md" },
    { label: "Large", value: "lg" },
  ],
  launcherShape: [
    { label: "Round", value: "round" },
    { label: "Rounded", value: "rounded" },
    { label: "Square", value: "square" },
  ],
  launcherSize: [
    { label: "Small", value: "sm" },
    { label: "Medium", value: "md" },
    { label: "Large", value: "lg" },
  ],
  launcherIcon: [
    { label: "Chat", value: "chat" },
    { label: "Message", value: "message" },
    { label: "Help", value: "help" },
    { label: "Sparkles", value: "sparkles" },
  ],
};
const launcherIcons = {
  chat: MessageCircleMoreIcon,
  message: MessageSquareTextIcon,
  help: HelpCircleIcon,
  sparkles: SparklesIcon,
};
function MessengerSelect({
  id,
  label,
  help,
  value,
  items,
  onChange,
  renderItem,
}: {
  id: string;
  label: string;
  help?: string;
  value: string;
  items: { label: string; value: string }[];
  onChange: (value: string) => void;
  renderItem?: (item: { label: string; value: string }) => ReactNode;
}) {
  const tx = useTemplateText();

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{tx(label)}</Label>
      {help && <p className="text-muted-foreground text-xs">{tx(help)}</p>}
      <Select
        items={tx(items)}
        value={value}
        onValueChange={(value) => value && onChange(value)}
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          <SelectGroup>
            {items.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {tx(renderItem ? renderItem(item) : item.label)}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}
function InstallMessenger() {
  const copyText = useCopyText();
  const tx = useTemplateText();

  const [framework, setFramework] = useState("snippet"),
    [audience, setAudience] = useState("users"),
    [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  useEffect(() => () => clearTimeout(copyTimer.current), []);
  const users = audience === "users",
    snippet =
      framework === "snippet"
        ? [
            "<script>",
            "  window.aideskSettings = {",
            "    app_id: 'YOUR_APP_ID',",
            ...(users
              ? [
                  "    user_id: user.id,",
                  "    name: user.name,",
                  "    email: user.email",
                ]
              : []),
            "  }",
            "</script>",
            "<script async src='https://widget.aidesk.example/embed.js'></script>",
          ].join("\n")
        : framework === "react"
          ? [
              "import { Messenger } from '@aidesk/messenger-react'",
              "",
              "export function SupportWidget() {",
              "  return (",
              "    <Messenger",
              "      appId='YOUR_APP_ID'",
              ...(users
                ? [
                    "      user={{ id: user.id, name: user.name, email: user.email }}",
                  ]
                : []),
              "    />",
              "  )",
              "}",
            ].join("\n")
          : `'use client'\n\nimport { Messenger } from '@aidesk/messenger-react'\n\nexport function SupportWidget() {\n  return <Messenger appId='YOUR_APP_ID'${users ? " user={user}" : ""} />\n}`;
  return (
    <div className="space-y-6">
      <SettingsSection
        title={tx("Choose how to install")}
        description={tx("Add the Messenger to your site or app.")}
      >
        <div className="space-y-2">
          <Label>{tx("Framework")}</Label>
          <Tabs
            value={framework}
            onValueChange={(value) => setFramework(String(value))}
          >
            <TabsList className="flex-wrap">
              {[
                { value: "snippet", label: tx("Code snippet") },
                { value: "react", label: tx("React") },
                { value: "next", label: tx("Next.js") },
              ].map((item) => (
                <TabsTrigger key={item.value} value={item.value}>
                  {tx(item.label)}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
        <div className="space-y-2">
          <Label>{tx("Audience")}</Label>
          <RadioGroup
            value={audience}
            onValueChange={(value) => value && setAudience(String(value))}
          >
            {[
              {
                value: "users",
                title: tx("For logged-in users"),
                description: tx(
                  "Shows names and past conversations across devices.",
                ),
              },
              {
                value: "visitors",
                title: tx("For anonymous visitors"),
                description: tx(
                  "Conversations are saved in the browser via a cookie.",
                ),
              },
            ].map((item) => (
              <Label
                key={item.value}
                htmlFor={`aud-${item.value}`}
                className="has-data-checked:border-primary has-data-checked:bg-primary/5 flex cursor-pointer items-start gap-3 rounded-lg border p-3 font-normal"
              >
                <RadioGroupItem
                  id={`aud-${item.value}`}
                  value={item.value}
                  className="mt-0.5"
                />
                <span className="space-y-0.5">
                  <span className="block text-sm font-medium">
                    {tx(item.title)}
                  </span>
                  <span className="text-muted-foreground block text-xs">
                    {tx(item.description)}
                  </span>
                </span>
              </Label>
            ))}
          </RadioGroup>
        </div>
      </SettingsSection>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium">{tx("Snippet")}</p>
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={async () => {
              try {
                await copyText(snippet);
                clearTimeout(copyTimer.current);
                setCopied(true);
                copyTimer.current = setTimeout(() => setCopied(false), 1500);
                toast.success(tx("Snippet copied"));
              } catch {
                toast.error(tx("Couldn’t copy — copy it manually"));
              }
            }}
          >
            {copied ? (
              <CheckIcon className="size-4" />
            ) : (
              <CopyIcon className="size-4" />
            )}
            {tx(copied ? "Copied" : "Copy code")}
          </Button>
        </div>
        <ScrollArea
          scrollbars="horizontal"
          className="bg-muted rounded-lg border"
          viewportClassName="h-auto"
        >
          <pre className="w-max min-w-full p-4 font-mono text-xs leading-relaxed">
            <code>{tx(snippet)}</code>
          </pre>
        </ScrollArea>
        <p className="text-muted-foreground text-xs">
          {tx(
            "Representative snippet for this template. The interactive widget is the ",
          )}
          <code>{tx("ChatBubble")}</code>
          {tx(
            " component in this project — wire it to these Messenger settings when you build the public embed.",
          )}
        </p>
      </div>
    </div>
  );
}
export function MessengerPage({
  resolvedTheme,
}: {
  resolvedTheme: "light" | "dark";
}) {
  const tx = useTemplateText();

  const { data, setData, defaults } = useDemo(),
    initial = defaults.settings,
    settings = data.settings;
  const setSettings = (
    update:
      | MessengerConfiguration
      | ((old: MessengerConfiguration) => MessengerConfiguration),
  ) =>
    setData((old) => ({
      ...old,
      settings: typeof update === "function" ? update(old.settings) : update,
    }));
  const c = settings.content,
    a = settings.appearance;
  const content = (next: Partial<typeof c>) =>
    setSettings((old) => ({ ...old, content: { ...old.content, ...next } }));
  const appearance = (next: Partial<typeof a>) =>
    setSettings((old) => ({
      ...old,
      appearance: { ...old.appearance, ...next },
    }));
  const text = (
    key:
      "brandName" | "greetingHeadline" | "greetingSubtitle" | "replyTimeText",
    id: string,
    label: string,
    placeholder: string,
  ) => (
    <div className="space-y-2">
      <Label htmlFor={id}>{tx(label)}</Label>
      <Input
        id={id}
        value={c[key]}
        onChange={(event) => content({ [key]: event.target.value })}
        placeholder={tx(placeholder)}
      />
    </div>
  );
  const toggle = (
    id: string,
    title: string,
    description: string,
    key: "showKbSearch" | "showLauncher" | "requireEmail" | "showPoweredBy",
  ) => (
    <SettingsSwitchRow
      id={id}
      title={tx(title)}
      description={tx(description)}
      checked={c[key]}
      onCheckedChange={(value) => content({ [key]: value })}
    />
  );
  const contentPanel = (
    <div className="flex flex-col gap-6">
      <SettingsSection
        title={tx("Brand")}
        description={tx("The name and logo shown in the Messenger header.")}
      >
        {tx(text("brandName", "brand-name", "Brand name", "AIDesk"))}
        <div className="space-y-2">
          <Label htmlFor="logo-url">{tx("Logo")}</Label>
          <p className="text-muted-foreground text-xs">
            {tx("Paste an image URL, or leave blank to use the app logo.")}
          </p>
          <div className="flex items-center gap-3">
            <MessengerBrandLogo url={c.logoUrl} size="lg" />
            <Input
              id="logo-url"
              value={c.logoUrl}
              onChange={(event) => content({ logoUrl: event.target.value })}
              placeholder={tx("https://…/logo.png")}
              className="flex-1"
            />
            {c.logoUrl && (
              <Button
                variant="ghost"
                size="icon"
                className="shrink-0"
                aria-label={tx("Reset to app logo")}
                onClick={() => content({ logoUrl: "" })}
              >
                <XIcon className="size-4" />
              </Button>
            )}
          </div>
        </div>
      </SettingsSection>
      <SettingsSection
        title={tx("Spaces")}
        description={tx(
          "The destinations shown in the Messenger’s bottom navigation.",
        )}
      >
        <SettingsSwitchRow
          id="space-home"
          title={tx("Home")}
          description={tx("The welcome screen. Always shown.")}
          checked
          disabled
          onCheckedChange={() => {}}
        />
        <SettingsSwitchRow
          id="space-messages"
          title={tx("Messages")}
          description={tx("An inbox for the visitor’s conversations.")}
          checked={c.spaces.messages}
          onCheckedChange={(value) =>
            content({ spaces: { ...c.spaces, messages: value } })
          }
        />
        <SettingsSwitchRow
          id="space-help"
          title={tx("Help")}
          description={tx("In-Messenger help center search.")}
          checked={c.spaces.help}
          onCheckedChange={(value) =>
            content({ spaces: { ...c.spaces, help: value } })
          }
        />
      </SettingsSection>
      <SettingsSection
        title={tx("Welcome message")}
        description={tx("Greet customers when they open the Messenger.")}
      >
        {tx(text("greetingHeadline", "greeting", "Greeting", "Hi there! 👋"))}
        {tx(
          text(
            "greetingSubtitle",
            "introduction",
            "Introduction",
            "How can we help you?",
          ),
        )}
      </SettingsSection>
      <SettingsSection
        title={tx("Customize Home")}
        description={tx("The apps and links shown on the Messenger home.")}
      >
        {tx(
          text(
            "replyTimeText",
            "reply-time",
            "Reply-time expectation",
            "Typically replies in a few minutes",
          ),
        )}
        {tx(
          toggle(
            "kb-search",
            "Help search",
            "Show a “Search for help” box on the home screen.",
            "showKbSearch",
          ),
        )}
        <div className="space-y-3">
          <div className="space-y-0.5">
            <p className="text-sm font-medium">{tx("External links")}</p>
            <p className="text-muted-foreground text-sm">
              {tx("Showcase additional links to your visitors.")}
            </p>
          </div>
          {c.externalLinks.length > 0 && (
            <div className="space-y-2">
              {c.externalLinks.map((link) => (
                <div key={link.id} className="flex items-start gap-2">
                  <LinkIcon className="text-muted-foreground mt-2.5 size-4 shrink-0 max-sm:hidden" />
                  <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
                    <Input
                      value={link.label}
                      onChange={(event) =>
                        content({
                          externalLinks: c.externalLinks.map((item) =>
                            item.id === link.id
                              ? { ...item, label: event.target.value }
                              : item,
                          ),
                        })
                      }
                      placeholder={tx("Label")}
                      className="sm:flex-1"
                      aria-label={tx("Link label")}
                    />
                    <Input
                      value={link.url}
                      onChange={(event) =>
                        content({
                          externalLinks: c.externalLinks.map((item) =>
                            item.id === link.id
                              ? { ...item, url: event.target.value }
                              : item,
                          ),
                        })
                      }
                      placeholder={tx("https://…")}
                      className="sm:flex-1"
                      aria-label={tx("Link URL")}
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="shrink-0"
                    aria-label={tx(`Remove ${link.label || "link"}`)}
                    onClick={() =>
                      content({
                        externalLinks: c.externalLinks.filter(
                          (item) => item.id !== link.id,
                        ),
                      })
                    }
                  >
                    <Trash2Icon className="text-muted-foreground size-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
          <Button
            variant="secondary"
            size="sm"
            className="gap-2"
            onClick={() =>
              content({
                externalLinks: [
                  ...c.externalLinks,
                  { id: crypto.randomUUID(), label: tx(""), url: "" },
                ],
              })
            }
          >
            <PlusIcon className="size-4" />
            {tx("Add link")}
          </Button>
        </div>
      </SettingsSection>
      <SettingsSection
        title={tx("Launcher & behaviour")}
        description={tx("How the Messenger appears and starts conversations.")}
      >
        {tx(
          toggle(
            "show-launcher",
            "Show the launcher",
            "Display the floating launcher on your site.",
            "showLauncher",
          ),
        )}
        {tx(
          toggle(
            "require-email",
            "Require email",
            "Ask visitors for their email before chatting.",
            "requireEmail",
          ),
        )}
        {tx(
          toggle(
            "powered-by",
            "Show “Powered by”",
            "Display the AIDesk badge in the footer.",
            "showPoweredBy",
          ),
        )}
      </SettingsSection>
    </div>
  );
  const selectAppearance = <K extends keyof typeof options>(
    key: K,
    id: string,
    label: string,
    help?: string,
  ) => (
    <MessengerSelect
      id={id}
      label={tx(label)}
      help={tx(help)}
      value={a[key]}
      items={tx(options[key])}
      onChange={(value) => appearance({ [key]: value })}
      renderItem={
        key === "launcherIcon"
          ? (item) => {
              const Icon =
                launcherIcons[item.value as keyof typeof launcherIcons];
              return (
                <span className="flex items-center gap-2">
                  <Icon className="size-4" />
                  {tx(item.label)}
                </span>
              );
            }
          : undefined
      }
    />
  );
  const appearancePanel = (
    <div className="flex flex-col gap-6">
      <SettingsSection
        title={tx("Theme & branding")}
        description={tx(
          "The colours and theme customers see in the Messenger.",
        )}
      >
        <div className="space-y-2">
          <Label htmlFor="accent-color">{tx("Primary color")}</Label>
          <p className="text-muted-foreground text-xs">
            {tx("Used for the header, launcher, and primary buttons.")}
          </p>
          <div className="flex items-center gap-2">
            <Input
              id="accent-color"
              type="color"
              value={a.accentColor}
              onChange={(event) =>
                appearance({ accentColor: event.target.value })
              }
              className="h-9 w-14 shrink-0 p-1"
              aria-label={tx("Primary color picker")}
            />
            <Input
              value={a.accentColor}
              onChange={(event) =>
                appearance({ accentColor: event.target.value })
              }
              className="w-32 font-mono uppercase"
              aria-label={tx("Primary color hex")}
            />
          </div>
        </div>
        {tx(
          selectAppearance(
            "theme",
            "messenger-theme",
            "Theme",
            "Light, dark, or match the visitor’s system preference.",
          ),
        )}
        {tx(
          selectAppearance(
            "background",
            "messenger-background",
            "Header background",
          ),
        )}
        {tx(
          selectAppearance(
            "headerText",
            "messenger-header-text",
            "Header text color",
          ),
        )}
      </SettingsSection>
      <SettingsSection
        title={tx("Launcher")}
        description={tx("The floating button that opens the Messenger.")}
      >
        {tx(selectAppearance("launcherIcon", "launcher-icon", "Icon"))}
        {tx(selectAppearance("launcherShape", "launcher-shape", "Shape"))}
        {tx(selectAppearance("launcherSize", "launcher-size", "Size"))}
        {tx(
          selectAppearance(
            "position",
            "messenger-position",
            "Position",
            "Which corner of the site the Messenger sits in.",
          ),
        )}
        <div className="grid grid-cols-2 gap-3">
          {(
            [
              ["sideSpacing", "side-spacing", "Side spacing (px)"],
              ["bottomSpacing", "bottom-spacing", "Bottom spacing (px)"],
            ] as const
          ).map(([key, id, label]) => (
            <div key={key} className="space-y-2">
              <Label htmlFor={id}>{tx(label)}</Label>
              <Input
                id={id}
                type="number"
                min={0}
                max={80}
                value={a[key]}
                onChange={(event) =>
                  appearance({ [key]: Number(event.target.value) || 0 })
                }
              />
            </div>
          ))}
        </div>
      </SettingsSection>
      <SettingsSection
        title={tx("Home screen")}
        description={tx("Personal touches shown on the Messenger home.")}
      >
        <SettingsSwitchRow
          id="teammate-avatars"
          title={tx("Teammate avatars")}
          description={tx("Show teammate avatars on the home screen.")}
          checked={a.showTeammateAvatars}
          onCheckedChange={(value) =>
            appearance({ showTeammateAvatars: value })
          }
        />
      </SettingsSection>
      <SettingsSection
        title={tx("Window")}
        description={tx("The shape of the Messenger panel.")}
      >
        {tx(
          selectAppearance("cornerRadius", "messenger-radius", "Corner radius"),
        )}
      </SettingsSection>
    </div>
  );
  const conversations = (
    <div className="flex flex-col gap-6">
      <SettingsSection
        title={tx("Start conversation")}
        description={tx("The button visitors tap to begin a conversation.")}
      >
        <div className="space-y-2">
          <MessengerSelect
            id="conversation-button"
            label={tx("Button text")}
            value={c.conversationButtonText}
            items={tx(
              [
                "Send us a message",
                "Ask a question",
                "Chat with us",
                "Start a conversation",
                "Contact us",
                "Contact support",
              ].map((value) => ({ label: tx(value), value: tx(value) })),
            )}
            onChange={(conversationButtonText) =>
              content({ conversationButtonText })
            }
          />
          <p className="text-muted-foreground text-xs">
            {tx(
              "The reply-time expectation shown beneath it is set under Widget ▸ Content ▸ Customize Home.",
            )}
          </p>
        </div>
      </SettingsSection>
      <SettingsSection
        title={tx("Team introduction")}
        description={tx(
          "A short welcome from your team, shown on the home screen.",
        )}
      >
        <div className="space-y-2">
          <Label htmlFor="team-intro">{tx("Introduction")}</Label>
          <Textarea
            id="team-intro"
            value={c.teamIntro}
            onChange={(event) => content({ teamIntro: event.target.value })}
            placeholder={tx("We’re here to help — ask us anything.")}
            className="max-h-25 min-h-20 resize-none"
          />
        </div>
      </SettingsSection>
    </div>
  );
  const withPreview = (children: ReactNode) => (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
      <div className="min-w-0">{tx(children)}</div>
      <div className="mx-auto w-full max-w-md xl:sticky xl:top-10 xl:mx-0 xl:h-fit xl:max-w-none">
        <MessengerPreview settings={settings} theme={resolvedTheme} />
      </div>
    </div>
  );
  return (
    <DemoPage
      title={tx("Messenger")}
      description={tx("Customise the chat widget customers see on your site.")}
      contentClassName="flex max-w-none flex-col overflow-hidden p-0 sm:p-0"
      action={
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="lg"
            className="gap-2 max-sm:size-8"
            onClick={() => {
              setSettings(structuredClone(initial));
              toast.success(tx("Messenger reset to defaults"));
            }}
          >
            <RotateCcwIcon />
            <span className="max-sm:hidden">{tx("Reset")}</span>
          </Button>
          <Button
            size="lg"
            className="max-sm:size-8"
            onClick={() => {
              setData((old) => ({
                ...old,
                settings: structuredClone(settings),
              }));
              toast.success(tx("Messenger settings saved"));
            }}
          >
            <SaveIcon />
            <span className="max-sm:hidden">{tx("Save changes")}</span>
          </Button>
        </div>
      }
    >
      <SettingsTabs
        defaultValue="widget"
        items={[
          {
            value: "widget",
            label: tx("Widget"),
            content: withPreview(
              <Tabs defaultValue="content" className="w-full">
                <TabsList className="mb-6 w-full sm:max-w-xs">
                  <TabsTrigger value="content">{tx("Content")}</TabsTrigger>
                  <TabsTrigger value="appearance">
                    {tx("Appearance")}
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="content">{tx(contentPanel)}</TabsContent>
                <TabsContent value="appearance">
                  {tx(appearancePanel)}
                </TabsContent>
              </Tabs>,
            ),
          },
          {
            value: "conversations",
            label: tx("Conversations"),
            content: withPreview(conversations),
          },
          {
            value: "install",
            label: tx("Install"),
            content: <InstallMessenger />,
          },
        ]}
      />
    </DemoPage>
  );
}
