import { useTemplateText } from "./template-locale";
import { useState, type ReactNode } from "react";
import {
  RotateCcwIcon,
  DownloadIcon,
  CheckIcon,
  ListIcon,
  InfoIcon,
  ChartLineIcon,
  XIcon,
  Trash2Icon,
} from "lucide-react";
import { SourceCreditCardIcon } from "../../components/ui/source-icons";
import { ConfirmDialog } from "../../components/layout/confirm-dialog";
import { SettingsSection } from "../../components/layout/settings-section";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Card, CardHeader, CardContent } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { RadioGroup, RadioGroupItem } from "../../components/ui/radio-group";
import { Separator } from "../../components/ui/separator";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "../../components/ui/table";
import { toast } from "../../components/ui/toast";
import { useDemo } from "./demo-state";
import { DemoPage, SettingsTabs } from "./settings-layout";
const money = (value: number) =>
  `${value < 0 ? "-" : ""}$${Math.abs(value).toFixed(2)}`;
const green = "bg-green-500/10 text-green-600 dark:text-green-400";
function BillingNote() {
  const tx = useTemplateText();
  return (
    <p className="text-muted-foreground flex items-center gap-2 text-xs">
      <InfoIcon className="size-3.5 shrink-0" />
      {tx("Seat changes may take up to 24 hours to appear here.")}
    </p>
  );
}
function Value({
  label,
  value,
  className,
}: {
  label: string;
  value: ReactNode;
  className?: string;
}) {
  const tx = useTemplateText();

  return (
    <div className="flex items-center justify-between sm:block sm:text-right">
      <span className="text-muted-foreground text-xs sm:hidden">
        {tx(label)}
      </span>
      <span className={`text-sm tabular-nums ${className ?? ""}`}>{value}</span>
    </div>
  );
}
export function BillingPage() {
  const tx = useTemplateText();

  const { data, setData, defaults } = useDemo(),
    current = data.current,
    setCurrent = (
      next: typeof current | ((old: typeof current) => typeof current),
    ) =>
      setData((old) => ({
        ...old,
        current: typeof next === "function" ? next(old.current) : next,
      })),
    [profile, setProfile] = useState(data.profile),
    [showFeatures, setShowFeatures] = useState(false),
    [contact, setContact] = useState(""),
    [cancel, setCancel] = useState(false),
    plan = data.plans.find((plan) => plan.id === current.planId);
  const features = (items: string[]) => (
    <div className="grid gap-2 sm:grid-cols-2">
      {items.map((feature) => (
        <div key={feature} className="flex items-center gap-2 text-sm">
          <CheckIcon className="size-4 shrink-0 text-green-600 dark:text-green-400" />
          {tx(feature)}
        </div>
      ))}
    </div>
  );
  const addContacts = () => {
    const values = contact.split(/[\s,]+/).filter(Boolean);
    setProfile((old) => ({
      ...old,
      billingContacts: [
        ...old.billingContacts,
        ...values.filter(
          (value) =>
            !old.billingContacts.some(
              (existing) => existing.toLowerCase() === value.toLowerCase(),
            ),
        ),
      ],
    }));
    setContact("");
  };
  const period = (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-0.5">
          <h2 className="text-base font-semibold">{tx("Current total")}</h2>
          <p className="text-muted-foreground text-sm">
            {tx("Updated in real time as usage is tracked.")}
          </p>
        </div>
        <p className="text-2xl font-semibold tabular-nums">
          {tx(money(data.usage.currentTotal))}
        </p>
      </div>
      <Card className="shadow-none">
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium">
                {tx("No additional usage this period")}
              </p>
              <p className="text-muted-foreground text-xs">
                {tx(tx.date(data.usage.start))}
                {tx(" — ")}
                {tx(tx.date(data.usage.end))}
                {tx(" · ")}
                {tx(
                  Math.max(
                    0,
                    Math.ceil(
                      (new Date(data.usage.end).getTime() - Date.now()) /
                        86400000,
                    ),
                  ),
                )}
                {tx(" days remaining")}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="shrink-0 gap-2 self-start"
              onClick={() =>
                toast.info(tx("Usage breakdown is not available in this demo"))
              }
            >
              <ChartLineIcon className="size-4" />
              {tx("See all usage")}
            </Button>
          </div>
          <Separator />
          <p className="text-muted-foreground text-sm">
            {tx(
              "No additional charges so far, but usage is tracked until the billing period ends, and charges may apply if you exceed your contracted amount.",
            )}
          </p>
          <BillingNote />
        </CardContent>
      </Card>
    </div>
  );
  const subscription = (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-0.5">
          <h2 className="text-base font-semibold">{tx("Subscription")}</h2>
          <p className="text-muted-foreground text-sm">
            {tx(tx.date(current.periodStart))}
            {tx(" — ")}
            {tx(tx.date(current.periodEnd))}
          </p>
        </div>
        <div className="text-right">
          <p className="text-lg font-semibold tabular-nums">
            <span className="text-muted-foreground mr-1 text-xs font-normal">
              {tx("(excl. tax)")}
            </span>
            {tx(money(current.subtotal))}
          </p>
          <p className="text-muted-foreground text-xs">
            {tx("Next payment: ")}
            {tx(tx.date(current.nextPaymentDate))}
          </p>
        </div>
      </div>
      <Card className="shadow-none">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">{tx("Plan")}</span>
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={() => setShowFeatures((value) => !value)}
            >
              <ListIcon className="size-4" />
              {tx(showFeatures ? "Hide" : "See")}
              {tx(" included features")}
            </Button>
          </div>
          <span className="text-sm font-semibold tabular-nums">
            {tx(money(current.subtotal))}
          </span>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-muted-foreground hidden grid-cols-[1fr_auto_auto_auto] gap-x-6 text-xs sm:grid">
            <span />
            <span className="text-right">{tx("Quantity/yr")}</span>
            <span className="text-right">{tx("Discount")}</span>
            <span className="text-right">{tx("Price/yr")}</span>
          </div>
          <div className="flex flex-col gap-3 sm:grid sm:grid-cols-[1fr_auto_auto_auto] sm:items-center sm:gap-x-6">
            <div>
              <p className="text-sm font-medium">{tx(plan?.name ?? "—")}</p>
              <p className="text-muted-foreground flex flex-wrap items-center gap-2 text-xs">
                {tx(
                  current.seats > 1 ? `${current.seatType}s` : current.seatType,
                )}
                {current.seatDiscountLabel && (
                  <Badge className={green}>
                    {tx(current.seatDiscountLabel)}
                  </Badge>
                )}
              </p>
            </div>
            <Value label={tx("Quantity/yr")} value={current.seats} />
            <Value
              label={tx("Discount")}
              value={current.discount ? money(current.discount) : "—"}
              className="text-green-600 dark:text-green-400"
            />
            <Value
              label={tx("Price/yr")}
              value={money(current.subtotal)}
              className="font-medium"
            />
          </div>
          {showFeatures && plan && (
            <>
              <Separator />
              {tx(features(plan.features))}
            </>
          )}
          <BillingNote />
        </CardContent>
      </Card>
    </div>
  );
  const manage = (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-4">
        <h2 className="text-base font-semibold">{tx("Plans")}</h2>
        <RadioGroup
          value={current.planId}
          onValueChange={(value) => {
            const next = data.plans.find((plan) => plan.id === value);
            if (!next || next.id === current.planId) return;
            const discount = next.originalPricePerSeat - next.pricePerSeat;
            setCurrent((old) => ({
              ...old,
              planId: next.id,
              subtotal: next.pricePerSeat * old.seats * 12,
              discount: -(discount * old.seats * 12),
              seatDiscountLabel:
                discount > 0 ? `$${discount.toFixed(2)} off` : "",
            }));
            toast.success(tx(`Switched to the ${next.name} plan`));
          }}
        >
          {data.plans.map((item) => (
            <Label
              key={item.id}
              htmlFor={`plan-${item.id}`}
              className="has-data-checked:border-primary flex cursor-pointer items-start gap-3 rounded-xl border p-4 font-normal transition-colors"
            >
              <RadioGroupItem
                id={`plan-${item.id}`}
                value={item.id}
                className="mt-1"
              />
              <div className="space-y-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-semibold">
                      {tx(item.name)}
                    </span>
                    {item.id === current.planId && (
                      <Badge variant="outline" className="text-xs font-normal">
                        {tx("Current plan")}
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm">
                    <span className="text-muted-foreground line-through">
                      {tx("$")}
                      {tx(item.originalPricePerSeat)}
                    </span>
                    {tx(" ")}
                    <span className="font-semibold">
                      {tx("$")}
                      {tx(item.pricePerSeat)}
                    </span>
                    {tx(" ")}
                    {tx("per seat/mo, billed annually")}
                  </p>
                  <p className="text-muted-foreground text-sm">
                    {tx(item.description)}
                  </p>
                </div>
                <div className="space-y-2">
                  <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                    {tx("Key features")}
                  </p>
                  {item.featuresIntro && (
                    <p className="text-muted-foreground text-sm">
                      {tx(item.featuresIntro)}
                    </p>
                  )}
                  {tx(features(item.features))}
                </div>
              </div>
            </Label>
          ))}
        </RadioGroup>
      </div>
      <div className="order-first lg:sticky lg:top-4 lg:order-0 lg:h-fit">
        <h2 className="mb-4 text-base font-semibold">
          {tx("Your subscription")}
        </h2>
        <Card className="shadow-none">
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-medium">
                  {tx(plan?.name)}
                  {tx(" plan")}
                </p>
                <p className="text-muted-foreground text-xs">
                  {tx(current.seats)}
                  {tx(" x ")}
                  {tx(current.seatType)}
                </p>
              </div>
              <p className="text-sm font-medium tabular-nums">
                {tx("$")}
                {tx(plan?.pricePerSeat)}
                {tx("/mo")}
              </p>
            </div>
            <Separator />
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-medium">{tx("Billed annually")}</p>
                <p className="text-muted-foreground text-xs">
                  {tx("Renews ")}
                  {tx(tx.date(current.periodEnd))}
                </p>
              </div>
              <p className="text-sm font-semibold tabular-nums">
                {tx(money(current.subtotal))}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
  const invoices = (
    <div className="space-y-3">
      <p className="text-muted-foreground text-sm">
        {data.invoices.length}
        {tx(" ")}
        {tx(data.invoices.length === 1 ? "invoice" : "invoices")}
      </p>
      <Card className="py-0 shadow-none">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {[
                "ID",
                "Status",
                "Due date",
                "Invoice total",
                "Balance due",
                "Download",
              ].map((label, index) => (
                <TableHead
                  key={label}
                  className={`text-muted-foreground ${index === 0 ? "first:pl-4" : ""} ${index > 2 ? "text-right" : ""} ${index === 5 ? "last:pr-4" : ""}`}
                >
                  {label === "Download" ? (
                    <span className="sr-only">{tx("Download")}</span>
                  ) : (
                    label
                  )}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.invoices.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableCell className="h-14 font-medium first:pl-4">
                  {tx(invoice.id)}
                </TableCell>
                <TableCell className="h-14">
                  <Badge
                    className={
                      invoice.status === "paid"
                        ? green
                        : invoice.status === "pending"
                          ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                          : "bg-destructive/10 text-destructive"
                    }
                  >
                    {tx(
                      invoice.status === "paid"
                        ? "Payment successful"
                        : invoice.status === "pending"
                          ? "Pending"
                          : "Failed",
                    )}
                  </Badge>
                </TableCell>
                <TableCell className="h-14">
                  {tx(tx.date(invoice.dueDate))}
                </TableCell>
                <TableCell className="h-14 text-right tabular-nums">
                  {tx(money(invoice.total))}
                </TableCell>
                <TableCell className="text-muted-foreground h-14 text-right tabular-nums">
                  {tx(invoice.balanceDue ? money(invoice.balanceDue) : "—")}
                </TableCell>
                <TableCell className="h-14 text-right last:pr-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="gap-2"
                    onClick={() =>
                      toast.success(tx(`Invoice ${invoice.id} downloaded`))
                    }
                  >
                    <DownloadIcon className="size-4" />
                    <span className="max-sm:hidden">
                      {tx("Download invoice")}
                    </span>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
  const payment = (
    <div className="flex flex-col gap-6">
      <SettingsSection
        title={tx("Payment")}
        description={tx("The card and company details used for invoices.")}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <div className="flex gap-2 md:items-center">
            <SourceCreditCardIcon className="text-muted-foreground size-4 shrink-0" />
            <span>
              <span className="font-medium">{tx("Billed to:")}</span>
              {tx(" ")}
              {tx(data.payment.brand)}
              {tx(" ending in ")}
              {tx(data.payment.last4)}
              {tx(" expires")}
              {tx(" ")}
              {tx.date(new Date(2000, data.payment.expMonth - 1), {
                month: "short",
              })}
              {tx(" ")}
              {tx(data.payment.expYear)}
            </span>
          </div>
          <Button
            variant="link"
            size="compact"
            className="h-auto p-0"
            onClick={() =>
              toast.info(tx("Card editing is not available in this demo"))
            }
          >
            {tx("Edit card")}
          </Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {(
            [
              ["companyName", "company-name", "Company name"],
              ["companyLocation", "company-location", "Company location"],
            ] as const
          ).map(([key, id, label]) => (
            <div key={key} className="space-y-2">
              <Label htmlFor={id}>{tx(label)}</Label>
              <Input
                id={id}
                value={profile[key]}
                onChange={(event) =>
                  setProfile({ ...profile, [key]: event.target.value })
                }
              />
            </div>
          ))}
        </div>
      </SettingsSection>
      <SettingsSection
        title={tx("Billing contacts")}
        description={tx(
          "Send invoices, overages, and other billing-related messages to these addresses.",
        )}
        footer={
          <Button
            size="compact"
            onClick={() => {
              setData((old) => ({ ...old, profile: structuredClone(profile) }));
              toast.success(tx("Billing contacts saved"));
            }}
          >
            {tx("Save")}
          </Button>
        }
      >
        <div className="space-y-2">
          <div className="focus-within:border-ring flex flex-wrap items-center gap-1.5 rounded-md border p-2 transition-colors">
            {profile.billingContacts.map((email) => (
              <Badge
                key={email}
                variant="secondary"
                className="h-6 gap-0.5 pr-0.5 text-xs font-normal"
              >
                {email}
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="rounded-full"
                  aria-label={tx(`Remove ${email}`)}
                  onClick={() =>
                    setProfile((old) => ({
                      ...old,
                      billingContacts: old.billingContacts.filter(
                        (value) => value !== email,
                      ),
                    }))
                  }
                >
                  <XIcon className="size-3" />
                </Button>
              </Badge>
            ))}
            <Input
              aria-label={tx("Add billing contact")}
              value={contact}
              onChange={(event) => setContact(event.target.value)}
              onKeyDown={(event) => {
                if (
                  !event.nativeEvent.isComposing &&
                  (event.key === "Enter" || event.key === ",")
                ) {
                  event.preventDefault();
                  addContacts();
                }
              }}
              onBlur={addContacts}
              placeholder={tx("Enter an email address")}
              className="h-7 min-w-40 flex-1 border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent"
            />
          </div>
          <p className="text-muted-foreground text-xs">
            {tx(
              "You can add multiple email addresses separating them with a comma or space.",
            )}
          </p>
        </div>
      </SettingsSection>
      <div>
        <Button
          size="compact"
          variant="outline"
          className="text-destructive hover:bg-destructive/10 hover:border-destructive/10 hover:text-destructive gap-2"
          onClick={() => setCancel(true)}
        >
          <Trash2Icon className="size-4" />
          {tx("Cancel subscription")}
        </Button>
      </div>
    </div>
  );
  return (
    <>
      <DemoPage
        title={tx("Billing")}
        description={tx(
          "Manage your subscription, invoices, and payment details.",
        )}
        contentClassName="flex max-w-none flex-col overflow-hidden p-0 sm:p-0"
        action={
          <Button
            variant="outline"
            size="lg"
            className="gap-2 max-sm:size-8"
            onClick={() => {
              setCurrent(structuredClone(defaults.current));
              setProfile(structuredClone(defaults.profile));
              setData((old) => ({
                ...old,
                profile: structuredClone(defaults.profile),
              }));
              toast.success(tx("Billing reset to defaults"));
            }}
          >
            <RotateCcwIcon className="size-4" />
            <span className="max-sm:hidden">{tx("Reset")}</span>
          </Button>
        }
      >
        <SettingsTabs
          defaultValue="period"
          items={tx([
            {
              value: "period",
              label: tx("This billing period"),
              content: period,
            },
            {
              value: "subscription",
              label: tx("Subscription"),
              content: subscription,
            },
            {
              value: "manage",
              label: tx("Manage subscription"),
              content: manage,
            },
            { value: "invoices", label: tx("Invoices"), content: invoices },
            {
              value: "payment",
              label: tx("Payment details"),
              content: payment,
            },
          ])}
        />
      </DemoPage>
      <ConfirmDialog
        open={cancel}
        onOpenChange={setCancel}
        title={tx("Cancel subscription")}
        description={tx(
          "Your workspace will stay on the current plan until the end of the billing period, then downgrade to the free tier.",
        )}
        confirmLabel={tx("Cancel subscription")}
        onConfirm={() => {
          toast.success(tx("Subscription cancelled"));
          setCancel(false);
        }}
      />
    </>
  );
}
