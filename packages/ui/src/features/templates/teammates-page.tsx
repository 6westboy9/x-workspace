import { useTemplateText } from "./template-locale";
import { useState } from "react";
import {
  MoreHorizontalIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react";
import { AvatarPicker } from "../../components/layout/avatar-picker";
import { ConfirmDialog } from "../../components/layout/confirm-dialog";
import {
  Avatar,
  AvatarImage,
  AvatarFallback,
  AvatarBadge,
} from "../../components/ui/avatar";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "../../components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "../../components/ui/dropdown-menu";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "../../components/ui/table";
import { toast } from "../../components/ui/toast";
import { useDemo, sourceImage, type Teammate } from "./demo-state";
import { DemoPage } from "./settings-layout";
import { SettingsSelect } from "./general-page";
import { avatarGallery, teamRoles } from "./profile-page";
function TeammateForm({
  person,
  onDone,
}: {
  person: Teammate | null;
  onDone: () => void;
}) {
  const tx = useTemplateText();

  const { setData, updateTeammate } = useDemo(),
    [draft, setDraft] = useState({
      name: person?.name ?? "",
      email: person?.email ?? "",
      role: person?.role ?? "Support Agent",
      avatar: person?.avatar,
    }),
    [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const next = {
          ...draft,
          name: draft.name.trim(),
          email: draft.email.trim(),
        };
        const issues = {
          name: next.name.length < 2 ? "Enter a full name" : undefined,
          email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email)
            ? undefined
            : "Enter a valid email address",
        };
        setErrors(issues);
        if (issues.name || issues.email) return;
        if (person) {
          updateTeammate(person.id, next);
          toast.success(tx(`${next.name} updated`));
        } else {
          const teammate: Teammate = {
            ...next,
            id: crypto.randomUUID(),
            initials: next.name
              .split(/\s+/)
              .slice(0, 2)
              .map((part) => part[0])
              .join("")
              .toUpperCase(),
            presence: "offline",
            status: "invited",
          };
          setData((old) => ({ ...old, team: [...old.team, teammate] }));
          toast.success(tx(`Invite sent to ${next.email}`));
        }
        onDone();
      }}
    >
      {person && (
        <AvatarPicker
          value={draft.avatar}
          initials={person.initials}
          gallery={avatarGallery}
          resolveImage={sourceImage}
          onChange={(avatar) => setDraft({ ...draft, avatar })}
        />
      )}
      <div className="space-y-2">
        <Label htmlFor="tm-name">{tx("Full name")}</Label>
        <Input
          id="tm-name"
          placeholder={tx("Jane Cooper")}
          value={draft.name}
          onChange={(event) => setDraft({ ...draft, name: event.target.value })}
          aria-invalid={!!errors.name}
        />
        {errors.name && (
          <p className="text-destructive text-xs">{tx(errors.name)}</p>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor="tm-email">{tx("Email address")}</Label>
        <Input
          id="tm-email"
          type="email"
          placeholder={tx("jane@company.com")}
          value={draft.email}
          onChange={(event) =>
            setDraft({ ...draft, email: event.target.value })
          }
          aria-invalid={!!errors.email}
        />
        {errors.email && (
          <p className="text-destructive text-xs">{errors.email}</p>
        )}
      </div>
      <SettingsSelect
        id="tm-role"
        label={tx("Role")}
        items={tx(teamRoles)}
        value={draft.role}
        onChange={(role) => setDraft({ ...draft, role })}
      />
      <DialogFooter>
        <DialogClose
          render={<Button type="button" variant="outline" size="compact" />}
        >
          {tx("Cancel")}
        </DialogClose>
        <Button type="submit" size="compact">
          {tx(person ? "Save changes" : "Send invite")}
        </Button>
      </DialogFooter>
    </form>
  );
}
export function TeammatesPage() {
  const tx = useTemplateText();

  const { data, setData, setAssignment } = useDemo(),
    [open, setOpen] = useState(false),
    [editing, setEditing] = useState<Teammate | null>(null),
    [removing, setRemoving] = useState<Teammate | null>(null);
  return (
    <>
      <DemoPage
        title={tx("Teammates")}
        description={tx(
          `${data.team.length} ${data.team.length === 1 ? "person" : "people"} in this workspace`,
        )}
        action={
          <Button
            size="lg"
            className="max-sm:size-8"
            onClick={() => {
              setEditing(null);
              setOpen(true);
            }}
          >
            <PlusIcon />
            <span className="max-sm:hidden">{tx("Invite teammate")}</span>
          </Button>
        }
      >
        <Card className="overflow-hidden py-0 shadow-none">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-muted-foreground first:pl-4">
                  {tx("Teammate")}
                </TableHead>
                <TableHead className="text-muted-foreground">
                  {tx("Role")}
                </TableHead>
                <TableHead className="text-muted-foreground">
                  {tx("Status")}
                </TableHead>
                <TableHead className="text-muted-foreground w-12 text-right last:px-4">
                  <span className="sr-only">{tx("Actions")}</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.team.map((person) => (
                <TableRow key={person.id}>
                  <TableCell className="h-14 first:pl-4">
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage
                          src={sourceImage(person.avatar)}
                          alt={person.name}
                        />
                        <AvatarFallback>{person.initials}</AvatarFallback>
                        {person.status !== "invited" && (
                          <AvatarBadge
                            className={`group-data-[size=default]/avatar:size-1.5 ${person.presence === "online" ? "bg-green-500" : person.presence === "away" ? "bg-amber-500" : "bg-muted-foreground"}`}
                          />
                        )}
                      </Avatar>
                      <div className="flex min-w-0 flex-col">
                        <span className="flex items-center gap-2 truncate text-sm font-medium">
                          {person.name}
                          {person.id === data.currentUserId && (
                            <span className="text-muted-foreground text-xs font-normal">
                              {tx("(You)")}
                            </span>
                          )}
                        </span>
                        <span className="text-muted-foreground truncate text-xs">
                          {person.email}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="h-14">
                    <Badge variant="outline" className="text-xs font-normal">
                      {tx(person.role)}
                    </Badge>
                  </TableCell>
                  <TableCell className="h-14">
                    {person.status === "invited" ? (
                      <span className="font-normal text-sky-400">
                        {tx("Invite pending")}
                      </span>
                    ) : (
                      <span
                        className={`text-sm ${person.presence === "online" ? "text-green-600 dark:text-green-400" : person.presence === "away" ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground"}`}
                      >
                        {tx(
                          person.presence[0].toUpperCase() +
                            person.presence.slice(1),
                        )}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="h-14 text-right last:px-4">
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={tx(`Actions for ${person.name}`)}
                          />
                        }
                      >
                        <MoreHorizontalIcon />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => {
                            setEditing(person);
                            setOpen(true);
                          }}
                        >
                          <PencilIcon />
                          {tx("Edit")}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          variant="destructive"
                          disabled={person.id === data.currentUserId}
                          onClick={() => setRemoving(person)}
                        >
                          <Trash2Icon />
                          {tx("Remove")}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </DemoPage>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {tx(editing ? "Edit teammate" : "Invite teammate")}
            </DialogTitle>
            <DialogDescription>
              {tx(
                editing
                  ? "Update this teammate’s details. Changes apply everywhere they appear."
                  : "Send an invite. They’ll appear in assignment and the inbox right away.",
              )}
            </DialogDescription>
          </DialogHeader>
          <TeammateForm
            key={editing?.id ?? "new"}
            person={editing}
            onDone={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(value) => !value && setRemoving(null)}
        title={tx("Remove teammate")}
        confirmLabel={tx("Remove")}
        description={
          removing && (
            <>
              {tx("Remove")}{" "}
              <span className="text-foreground font-medium">
                {removing.name}
              </span>{" "}
              {tx(
                "from the workspace? Their existing conversations and tickets stay, but they’ll no longer be assignable.",
              )}
            </>
          )
        }
        onConfirm={() => {
          if (!removing || removing.id === data.currentUserId) return;
          setData((old) => ({
            ...old,
            team: old.team.filter((person) => person.id !== removing.id),
          }));
          setAssignment((old) =>
            old.defaultAssigneeId === removing.id
              ? { ...old, defaultAssigneeId: null }
              : old,
          );
          toast.success(tx(`${removing.name} removed`));
          setRemoving(null);
        }}
      />
    </>
  );
}
