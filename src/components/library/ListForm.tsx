"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { createList, updateList } from "@/lib/actions";
import { cn } from "@/lib/utils";

interface ListFormProps {
  list?: { id: string; name: string; description: string; isPublic: boolean };
  trigger?: "card" | "button";
}

// New list (library) or edit list (list page)
const ListForm = ({ list, trigger = "button" }: ListFormProps) => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(list?.name || "");
  const [description, setDescription] = useState(list?.description || "");
  const [isPublic, setIsPublic] = useState(list?.isPublic ?? true);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    startTransition(async () => {
      const values = { name, description, isPublic };
      const res = list ? await updateList(list.id, values) : await createList(values);
      if (!res.ok) return setError(res.error);
      setOpen(false);
      toast.success(list ? "List saved" : "List created");
      if (!list && "id" in res) router.push(`/lists/${res.id}`);
      else router.refresh();
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        className={cn(
          trigger === "card"
            ? "grid min-h-[190px] content-center justify-items-center gap-1.5 rounded-2xl border-2 border-dashed border-border font-bold text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
            : "btn btn-ghost btn-sm"
        )}
      >
        {list ? <Pencil /> : <Plus className={trigger === "card" ? "size-6" : undefined} />}
        {list ? "Edit" : "New list"}
      </DialogTrigger>
      <DialogContent className="rounded-2xl sm:max-w-md">
        <DialogTitle className="text-lg font-extrabold">{list ? "Edit list" : "New list"}</DialogTitle>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <label className="label">
            Name
            <input className="field" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Weekend thrillers" autoFocus aria-invalid={!!error} />
          </label>
          <label className="label">
            Description
            <textarea className="field" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={300} placeholder="What's this list for?" />
          </label>
          <label className="flex items-center gap-2.5 text-sm font-semibold">
            <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} className="size-4 accent-[var(--primary)]" />
            Public (shows on your profile, anyone with the link can see it)
          </label>
          {error && <p className="text-[12.5px] font-semibold text-destructive">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button className="btn btn-primary btn-sm" disabled={pending}>
              {pending ? "Saving…" : list ? "Save" : "Create list"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ListForm;
