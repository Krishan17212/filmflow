import { Suspense } from "react";
import type { Metadata } from "next";
import { SignUp } from "@clerk/nextjs";
import { clerkAppearance } from "@/components/auth/clerkAppearance";

export const metadata: Metadata = { title: "Sign up" };

export default function SignUpPage() {
  return (
    <main className="grid min-h-[calc(100dvh-64px)] place-items-center px-4 py-10">
      <Suspense fallback={<div className="h-[480px] w-full max-w-[400px] animate-pulse rounded-[20px] bg-secondary" />}>
        <SignUp appearance={clerkAppearance} />
      </Suspense>
    </main>
  );
}
