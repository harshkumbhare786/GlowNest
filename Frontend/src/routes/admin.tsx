import { Outlet, createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/admin/components/AdminLayout";
import { AdminAuthProvider } from "@/admin/context/AdminAuthContext";
import { AdminDataProvider } from "@/admin/context/AdminDataContext";
import { pageMeta } from "@/lib/metadata";

function AdminRootLayout() {
  return (
    <AdminAuthProvider>
      <AdminDataProvider>
        <AdminLayout>
          <Outlet />
        </AdminLayout>
      </AdminDataProvider>
    </AdminAuthProvider>
  );
}

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: pageMeta("Admin Console | GlowNest", "Manage GlowNest products, orders, payments, and analytics."),
  }),
  component: AdminRootLayout,
});
