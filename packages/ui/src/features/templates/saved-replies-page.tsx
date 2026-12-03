import { useTemplateText } from "./template-locale";
import { useState } from "react";
import {
  MessageSquareTextIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react";
import { ConfirmDialog } from "../../components/layout/confirm-dialog";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardAction,
} from "../../components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "../../components/ui/dialog";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";
import { toast } from "../../components/ui/toast";
import { useDemo, type DemoData } from "./demo-state";
import { DemoPage } from "./settings-layout";
type SavedReply = DemoData["savedReplies"][number];
function ReplyForm({
  reply,
  onDone,
}: {
  reply: SavedReply | null;
  onDone: () => void;
}) {
  const tx = useTemplateText();

  const { setData } = useDemo();
  const [draft, setDraft] = useState({
      title: reply?.title ?? "",
      body: reply?.body ?? "",
    }),
    [errors, setErrors] = useState<{ title?: string; body?: string }>({});
  return (
    <form
      className="space-y-4"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const next = { title: draft.title.trim(), body: draft.body.trim() };
        const issues = {
          title: next.title ? undefined : "Give this reply a short title",
          body: next.body ? undefined : "Add the reply text",
        };
        setErrors(issues);
        if (issues.title || issues.body) return;
        setData((old) => ({
          ...old,
          savedReplies: reply
            ? old.savedReplies.map((item) =>
                item.id === reply.id ? { ...item, ...next } : item,
              )
            : [...old.savedReplies, { id: crypto.randomUUID(), ...next }],
        }));
        toast.success(
          tx(reply ? "Saved reply updated" : "Saved reply created"),
        );
        onDone();
      }}
    >
      <div className="space-y-2">
        <Label htmlFor="sr-title">{tx("Title")}</Label>
        <Input
          id="sr-title"
          placeholder={tx("e.g. Refund policy")}
          value={draft.title}
          onChange={(event) =>
            setDraft({ ...draft, title: event.target.value })
          }
          aria-invalid={!!errors.title}
        />
        {errors.title && (
          <p className="text-destructive text-xs">{tx(errors.title)}</p>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor="sr-body">{tx("Reply")}</Label>
        <Textarea
          id="sr-body"
          placeholder={tx("Write the message…")}
          className="max-h-40 min-h-32 resize-none"
          value={draft.body}
          onChange={(event) => setDraft({ ...draft, body: event.target.value })}
          aria-invalid={!!errors.body}
        />
        {errors.body && (
          <p className="text-destructive text-xs">{errors.body}</p>
        )}
      </div>
      <DialogFooter>
        <DialogClose
          render={<Button type="button" variant="outline" size="compact" />}
        >
          {tx("Cancel")}
        </DialogClose>
        <Button type="submit" size="compact">
          {tx(reply ? "Save changes" : "Create reply")}
        </Button>
      </DialogFooter>
    </form>
  );
}
export function SavedRepliesPage() {
  const tx = useTemplateText();

  const { data, setData } = useDemo(),
    [open, setOpen] = useState(false),
    [editing, setEditing] = useState<SavedReply | null>(null),
    [removing, setRemoving] = useState<SavedReply | null>(null);
  const create = () => {
    setEditing(null);
    setOpen(true);
  };
  return (
    <>
      <DemoPage
        title={tx("Saved replies")}
        description={tx(
          "Reusable answers your team can insert in the conversation composer.",
        )}
        action={
          <Button size="lg" className="max-sm:size-8" onClick={create}>
            <PlusIcon />
            <span className="max-sm:hidden">{tx("New saved reply")}</span>
          </Button>
        }
      >
        {data.savedReplies.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed py-16 text-center">
            <span className="bg-muted text-muted-foreground flex size-12 items-center justify-center rounded-xl">
              <MessageSquareTextIcon className="size-6" />
            </span>
            <div className="space-y-1">
              <p className="text-sm font-medium">
                {tx("No saved replies yet")}
              </p>
              <p className="text-muted-foreground text-sm">
                {tx("Create one to speed up common answers.")}
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              className="mt-1 gap-2"
              onClick={create}
            >
              <PlusIcon />
              {tx("New saved reply")}
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {data.savedReplies.map((reply) => (
              <Card key={reply.id} className="group shadow-none">
                <CardHeader className="flex items-center justify-between gap-2">
                  <CardTitle className="text-base">{reply.title}</CardTitle>
                  <CardAction className="flex items-center gap-0.5">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={tx(`Edit ${reply.title}`)}
                      onClick={() => {
                        setEditing(reply);
                        setOpen(true);
                      }}
                    >
                      <PencilIcon />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="hover:text-destructive"
                      aria-label={tx(`Delete ${reply.title}`)}
                      onClick={() => setRemoving(reply)}
                    >
                      <Trash2Icon />
                    </Button>
                  </CardAction>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground line-clamp-4 text-sm">
                    {reply.body}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </DemoPage>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {tx(editing ? "Edit saved reply" : "New saved reply")}
            </DialogTitle>
            <DialogDescription>
              {tx("Reusable text your team can drop into any conversation.")}
            </DialogDescription>
          </DialogHeader>
          <ReplyForm
            key={editing?.id ?? "new"}
            reply={editing}
            onDone={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(value) => !value && setRemoving(null)}
        title={tx("Delete saved reply")}
        description={
          removing && (
            <>
              {tx("Delete")}{" "}
              <span className="text-foreground font-medium">
                {removing.title}
              </span>
              {tx("? This can’t be undone.")}
            </>
          )
        }
        onConfirm={() => {
          if (removing)
            setData((old) => ({
              ...old,
              savedReplies: old.savedReplies.filter(
                (reply) => reply.id !== removing.id,
              ),
            }));
          toast.success(tx("Saved reply deleted"));
          setRemoving(null);
        }}
      />
    </>
  );
}
