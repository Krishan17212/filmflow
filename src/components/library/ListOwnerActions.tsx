"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { deleteList, toggleListItem, type TitleInput } from "@/lib/actions";

const ListOwnerActions = ({ listId }: { listId: string }) => {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const handleDelete = () => {
    if (!confirm("Delete this list? The titles stay in your library.")) return;
    startTransition(async () => {
      const res = await deleteList(listId);
      if (!res.ok) return void toast.error(res.error);
      toast.success("List deleted");
      router.push("/library?tab=lists");
    });
  };

  return (
    <button type="button" className="btn btn-ghost btn-sm hover:border-destructive hover:text-destructive" disabled={pending} onClick={handleDelete}>
      <Trash2 /> Delete
    </button>
  );
};

export const RemoveFromList = ({ listId, title }: { listId: string; title: TitleInput }) => {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const handleRemove = () => {
    startTransition(async () => {
      const res = await toggleListItem(listId, title);
      if (!res.ok) return void toast.error(res.error);
      toast.success(`Removed ${title.name}`);
      router.refresh();
    });
  };

  return (
    <button type="button" className="grid size-9 place-items-center rounded-full border border-border text-muted-foreground hover:border-destructive hover:text-destructive" disabled={pending} onClick={handleRemove} aria-label={`Remove ${title.name} from list`}>
      <X className="size-4" />
    </button>
  );
};

export default ListOwnerActions;
