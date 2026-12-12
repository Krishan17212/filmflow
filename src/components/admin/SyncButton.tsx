"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { syncUsers } from "@/lib/actions";

const SyncButton = () => {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const handleSync = () => {
    startTransition(async () => {
      const res = await syncUsers();
      if (!res.ok) return void toast.error(res.error);
      toast.success(res.removed || res.updated ? `Synced: ${res.removed} removed, ${res.updated} updated` : "Everything is already in sync");
      router.refresh();
    });
  };

  return (
    <button type="button" className="btn btn-ghost btn-sm" disabled={pending} onClick={handleSync}>
      <RefreshCw className={pending ? "animate-spin" : ""} /> {pending ? "Syncing…" : "Sync with Clerk"}
    </button>
  );
};

export default SyncButton;
