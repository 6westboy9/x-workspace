import { useTemplateText } from "./template-locale";
import { useMemo, useState } from "react";
import {
  MoreHorizontalIcon,
  PencilIcon,
  PlusIcon,
  TagIcon,
  Trash2Icon,
} from "lucide-react";
import { ConfirmDialog } from "../../components/layout/confirm-dialog";
import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import { ScrollArea } from "../../components/ui/scroll-area";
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
import { useDemo } from "./demo-state";
import { DemoPage } from "./settings-layout";
function TagForm({
  tag,
  onSubmit,
}: {
  tag: string | null;
  onSubmit: (value: string) => void;
}) {
  const tx = useTemplateText();

  const [name, setName] = useState(tag ?? ""),
    [error, setError] = useState("");
  return (
    <form
      className="space-y-4"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const value = name.trim();
        if (!value) {
          setError("Enter a tag name");
          return;
        }
        onSubmit(value);
      }}
    >
      <div className="space-y-2">
        <Label htmlFor="tag-name">{tx("Tag name")}</Label>
        <Input
          id="tag-name"
          placeholder={tx("e.g. billing")}
          value={name}
          onChange={(event) => setName(event.target.value)}
          aria-invalid={!!error}
        />
        {error && <p className="text-destructive text-xs">{tx(error)}</p>}
      </div>
      <DialogFooter>
        <DialogClose
          render={<Button type="button" variant="outline" size="compact" />}
        >
          {tx("Cancel")}
        </DialogClose>
        <Button type="submit" size="compact">
          {tx(tag ? "Rename tag" : "Create tag")}
        </Button>
      </DialogFooter>
    </form>
  );
}
export function TagsPage() {
  const tx = useTemplateText();

  const { data, setData, createdTags, setCreatedTags } = useDemo(),
    [open, setOpen] = useState(false),
    [editing, setEditing] = useState<string | null>(null),
    [removing, setRemoving] = useState<string | null>(null);
  const tags = useMemo(() => {
    const counts = new Map<
      string,
      { name: string; tickets: number; conversations: number }
    >();
    const get = (name: string) => {
      let value = counts.get(name);
      if (!value) {
        value = { name, tickets: 0, conversations: 0 };
        counts.set(name, value);
      }
      return value;
    };
    data.tickets.forEach((ticket) =>
      ticket.tags.forEach((tag) => get(tag).tickets++),
    );
    data.conversations.forEach((conversation) =>
      conversation.tags.forEach((tag) => get(tag).conversations++),
    );
    createdTags.forEach(get);
    return [...counts.values()].sort(
      (a, b) =>
        b.tickets + b.conversations - a.tickets - a.conversations ||
        a.name.localeCompare(b.name),
    );
  }, [data.tickets, data.conversations, createdTags]);
  const create = () => {
    setEditing(null);
    setOpen(true);
  };
  const changeEverywhere = (oldName: string, nextName?: string) => {
    const change = (tags: string[]) => [
      ...new Set(
        tags.flatMap((tag) =>
          tag === oldName ? (nextName ? [nextName] : []) : [tag],
        ),
      ),
    ];
    setData((old) => ({
      ...old,
      tickets: old.tickets.map((ticket) => ({
        ...ticket,
        tags: change(ticket.tags),
      })),
      conversations: old.conversations.map((conversation) => ({
        ...conversation,
        tags: change(conversation.tags),
      })),
    }));
    setCreatedTags(change);
  };
  return (
    <>
      <DemoPage
        title={tx("Tags")}
        description={tx(
          `${tags.length} ${tags.length === 1 ? "tag" : "tags"} across tickets & conversations`,
        )}
        action={
          <Button size="lg" className="max-sm:size-8" onClick={create}>
            <PlusIcon />
            <span className="max-sm:hidden">{tx("New tag")}</span>
          </Button>
        }
        contentClassName="overflow-hidden"
      >
        {tags.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed py-16 text-center">
            <span className="bg-muted text-muted-foreground flex size-12 items-center justify-center rounded-xl">
              <TagIcon className="size-6" />
            </span>
            <div className="space-y-1">
              <p className="text-sm font-medium">{tx("No tags yet")}</p>
              <p className="text-muted-foreground text-sm">
                {tx("Tags added to tickets and conversations show up here.")}
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              className="mt-1 gap-2"
              onClick={create}
            >
              <PlusIcon />
              {tx("New tag")}
            </Button>
          </div>
        ) : (
          <Card className="h-full min-h-0 py-0 shadow-none">
            <ScrollArea className="h-full">
              <div className="h-full [&>div]:h-full">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-muted bg-muted sticky top-0">
                      <TableHead className="text-muted-foreground first:pl-4">
                        {tx("Tag")}
                      </TableHead>
                      <TableHead className="text-muted-foreground text-center">
                        {tx("Tickets")}
                      </TableHead>
                      <TableHead className="text-muted-foreground text-center">
                        {tx("Conversations")}
                      </TableHead>
                      <TableHead className="text-muted-foreground w-12 text-right last:px-4">
                        {tx("Actions")}
                        <span className="sr-only">{tx("Actions")}</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tags.map((tag) => (
                      <TableRow key={tag.name}>
                        <TableCell className="h-14 first:pl-4">
                          <div className="flex items-center gap-2">
                            <TagIcon className="text-muted-foreground size-3.5" />
                            <span className="text-sm font-medium">
                              {tag.name}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="h-14 text-center tabular-nums">
                          {tx(tag.tickets)}
                        </TableCell>
                        <TableCell className="h-14 text-center tabular-nums">
                          {tx(tag.conversations)}
                        </TableCell>
                        <TableCell className="h-14 text-right last:px-4">
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              render={
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  aria-label={tx(`Actions for ${tag.name}`)}
                                />
                              }
                            >
                              <MoreHorizontalIcon />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => {
                                  setEditing(tag.name);
                                  setOpen(true);
                                }}
                              >
                                <PencilIcon />
                                {tx("Rename")}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                variant="destructive"
                                onClick={() => setRemoving(tag.name)}
                              >
                                <Trash2Icon />
                                {tx("Delete")}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </ScrollArea>
          </Card>
        )}
      </DemoPage>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{tx(editing ? "Rename tag" : "New tag")}</DialogTitle>
            <DialogDescription>
              {tx(
                editing
                  ? "The new name is applied everywhere this tag is used."
                  : "Create a tag you can apply to tickets and conversations.",
              )}
            </DialogDescription>
          </DialogHeader>
          <TagForm
            key={editing ?? "new"}
            tag={editing}
            onSubmit={(name) => {
              if (
                (!editing || name.toLowerCase() !== editing.toLowerCase()) &&
                tags.some(
                  (tag) => tag.name.toLowerCase() === name.toLowerCase(),
                )
              ) {
                toast.error(tx(`“${name}” already exists`));
                return;
              }
              if (editing) {
                if (editing !== name) {
                  changeEverywhere(editing, name);
                  toast.success(tx(`Renamed to “${name}”`));
                }
              } else {
                setCreatedTags((old) => [...old, name]);
                toast.success(tx(`Tag “${name}” created`));
              }
              setOpen(false);
            }}
          />
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(value) => !value && setRemoving(null)}
        title={tx("Delete tag")}
        description={
          removing && (
            <>
              {tx("Delete")}{" "}
              <span className="text-foreground font-medium">{removing}</span>
              {tx(
                "? It will be removed from every ticket and conversation it’s on.",
              )}
            </>
          )
        }
        onConfirm={() => {
          if (removing) {
            changeEverywhere(removing);
            toast.success(tx("Tag deleted"));
          }
          setRemoving(null);
        }}
      />
    </>
  );
}
