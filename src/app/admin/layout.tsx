import { Suspense } from "react";
import AdminNav from "@/components/admin/AdminNav";

// Each admin page checks the role itself (requireAdmin), the layout is only chrome
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <main className="admin wrap grid gap-5 pt-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-6">
      <Suspense>
        <AdminNav />
      </Suspense>
      <div className="min-w-0">{children}</div>
    </main>
  );
}
