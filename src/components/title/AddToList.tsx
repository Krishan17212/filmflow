"use client";

import { useState, useTransition } from "react";
import { Check, ListPlus, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useLibrary } from "@/components/LibraryProvider";
import { createList, getMyLists, toggleListItem, type TitleInput } from "@/lib/actions";

const AddToList = ({ title }: { title: TitleInput }) => {
  const { signedIn, goSignIn } = useLibrary();
  const [open, setOpen] = useState(false);
  const [lists, setLists] = useState<{ id: string; name: string; has: boolean }[] | null>(null);
  const [name, setName] = useState("");
  const [pending, startTransition] = useTransition();

  const handleOpen = (next: boolean) => {
    if (next && !signedIn) return goSignIn();
    setOpen(next);
    if (next) {
      setLists(null);
      getMyLists(title).then(setLists);
    }
  };

  const handleToggle = (listId: string) => {
    startTransition(async () => {
      const res = await toggleListItem(listId, title);
      if (!res.ok) return void toast.error(res.error);
      setLists((all) => all?.map((l) => (l.id === listId ? { ...l, has: res.on } : l)) || null);
      toast.success(res.on ? "Added to list" : "Removed from list");
    });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await createList({ name, description: "", isPublic: true }, title);
      if (!res.ok) return void toast.error(res.error);
      setLists((all) => [{ id: res.id, name: name.trim(), has: true }, ...(all || [])]);
      setName("");
      toast.success(`Added to ${name.trim()}`);
    });
  };

  return (
    <Popover open={open} onOpenChange={handleOpen}>
      <PopoverTrigger className="btn btn-ghost">
        <ListPlus /> Add to list
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72 rounded-2xl p-2">
        <p className="px-2 pt-1 pb-2 text-xs font-bold tracking-[0.06em] text-muted-foreground uppercase">Your lists</p>
        {!lists ? (
          <div className="grid place-items-center py-4">
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
          </div>
        ) : lists.length ? (
          <ul className="max-h-56 overflow-y-auto">
            {lists.map((l) => (
              <li key={l.id}>
                <button type="button" disabled={pending} onClick={() => handleToggle(l.id)} className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-left text-sm font-semibold hover:bg-secondary">
                  <span className="truncate">{l.name}</span>
                  {l.has && <Check className="size-4 shrink-0 text-link" />}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-2 pb-2 text-sm text-muted-foreground">No lists yet. Make your first one below.</p>
        )}
        <form onSubmit={handleCreate} className="mt-2 flex gap-2 border-t border-border px-1 pt-2">
          <label htmlFor="new-list" className="sr-only">
            New list name
          </label>
          <input id="new-list" value={name} onChange={(e) => setName(e.target.value)} placeholder="New list name" maxLength={60} className="field h-9 text-sm" />
          <button className="btn btn-primary btn-sm h-9 w-9 shrink-0 px-0" disabled={pending || name.trim().length < 2} aria-label="Create list">
            <Plus />
          </button>
        </form>
      </PopoverContent>
    </Popover>
  );
};

export default AddToList;
