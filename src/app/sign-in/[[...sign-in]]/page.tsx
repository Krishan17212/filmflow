import { Suspense } from "react";
import type { Metadata } from "next";
import { SignIn } from "@clerk/nextjs";
import { clerkAppearance } from "@/components/auth/clerkAppearance";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <main className="grid min-h-[calc(100dvh-64px)] place-items-center px-4 py-10">
      <Suspense fallback={<div className="h-[480px] w-full max-w-[400px] animate-pulse rounded-[20px] bg-secondary" />}>
        <SignIn appearance={clerkAppearance} />
      </Suspense>
    </main>
  );
}
