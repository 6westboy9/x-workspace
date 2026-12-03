import { useComponentLocale } from "../../lib/component-locale";
import { useEffect, useRef, useState } from "react";
import { CheckIcon, UploadIcon } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "../ui/avatar";
import { Button } from "../ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Separator } from "../ui/separator";
import { toast } from "../ui/toast";
import { cn } from "../../lib/utils";

export function AvatarPicker({
  value,
  initials,
  onChange,
  gallery,
  resolveImage = (value) => value,
}: {
  value?: string;
  initials: string;
  onChange: (value: string | undefined) => void;
  gallery: readonly string[];
  resolveImage?: (value?: string) => string | undefined;
}) {
  const { t } = useComponentLocale();
  const [open, setOpen] = useState(false),
    fileInput = useRef<HTMLInputElement>(null),
    request = useRef(0),
    pendingReader = useRef<FileReader | null>(null),
    latestOnChange = useRef(onChange);
  useEffect(() => {
    latestOnChange.current = onChange;
  }, [onChange]);
  const cancelPending = () => {
    request.current++;
    pendingReader.current?.abort();
    pendingReader.current = null;
  };
  useEffect(
    () => () => {
      request.current++;
      pendingReader.current?.abort();
    },
    [],
  );
  return (
    <div className="flex items-center gap-4">
      <Avatar className="size-16">
        <AvatarImage src={resolveImage(value)} alt={t("Your avatar")} />
        <AvatarFallback className="text-lg">{initials}</AvatarFallback>
      </Avatar>
      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        aria-label={t("Avatar file")}
        className="sr-only"
        onChange={async (event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          cancelPending();
          const currentRequest = request.current;
          if (!file.type.startsWith("image/")) {
            toast.error(t("Please choose an image file."));
            return;
          }
          if (file.size > 2097152) {
            toast.error(t("Image is too large (max 2 MB)."));
            return;
          }
          try {
            const url = await new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              pendingReader.current = reader;
              reader.onload = () => resolve(String(reader.result));
              reader.onerror = reject;
              reader.onabort = reject;
              reader.readAsDataURL(file);
            });
            if (currentRequest !== request.current) return;
            latestOnChange.current(url);
            setOpen(false);
          } catch {
            if (currentRequest !== request.current) return;
            toast.error(t("Could not read that image. Try another file."));
          } finally {
            if (currentRequest === request.current)
              pendingReader.current = null;
          }
        }}
      />
      <div className="flex flex-col items-start gap-1">
        <div className="flex gap-2 max-md:flex-col md:items-center">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="gap-2"
            onClick={() => fileInput.current?.click()}
          >
            <UploadIcon />
            {t("Upload photo")}
          </Button>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
              render={<Button type="button" variant="outline" size="sm" />}
            >
              {t("Choose")}
            </PopoverTrigger>
            <PopoverContent align="start" className="w-64">
              <p className="text-muted-foreground mb-2 text-xs font-medium">
                {t("Pick from the gallery")}
              </p>
              <div className="grid grid-cols-5 gap-2">
                {gallery.map((image) => (
                  <Button
                    type="button"
                    key={image}
                    variant="ghost"
                    aria-label={t("Select avatar")}
                    aria-pressed={image === value}
                    className={cn(
                      "relative size-9 shrink-0 overflow-hidden rounded-full p-0",
                      image === value && "ring-primary ring-2 ring-offset-2",
                    )}
                    onClick={() => {
                      cancelPending();
                      onChange(image);
                      setOpen(false);
                    }}
                  >
                    <Avatar className="size-9">
                      <AvatarImage src={resolveImage(image)} alt="" />
                    </Avatar>
                    {image === value && (
                      <span className="bg-primary/40 absolute inset-0 flex items-center justify-center">
                        <CheckIcon className="text-primary-foreground size-4" />
                      </span>
                    )}
                  </Button>
                ))}
              </div>
              {value && (
                <>
                  <Separator className="my-2" />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground w-full justify-start"
                    onClick={() => {
                      cancelPending();
                      onChange(undefined);
                      setOpen(false);
                    }}
                  >
                    {t("Remove photo")}
                  </Button>
                </>
              )}
            </PopoverContent>
          </Popover>
        </div>
        <p className="text-muted-foreground text-xs">
          {t("JPG, PNG or GIF — up to 2 MB.")}
        </p>
      </div>
    </div>
  );
}
