import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";

// Bottom nav "Profile" goes here, then on to the real profile url
const GoToProfile = async () => {
  const user = await requireUser();
  redirect(`/u/${user.username}`);
  return null;
};

export default function MePage() {
  return (
    <Suspense fallback={<main className="wrap min-h-[60vh]" />}>
      <GoToProfile />
    </Suspense>
  );
}
