import { useEffect, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { useAdminAuth } from "@/admin/context/AdminAuthContext";
import { Sidebar } from "@/admin/components/Sidebar";
import { Header } from "@/admin/components/Header";

type PageMeta = { title: string; subtitle?: string };

function getPageMeta(pathname: string): PageMeta {
  if (pathname.startsWith("/admin/products")) {
    return { title: "Products", subtitle: "Manage your skincare catalog, pricing, and visibility" };
  }
  if (pathname.startsWith("/admin/add-product")) {
    return { title: "Add & Edit Product", subtitle: "Create a new formulation or update product details" };
  }
  if (pathname.startsWith("/admin/categories")) {
    return { title: "Categories", subtitle: "Organize GlowNest product collections" };
  }
  if (pathname.startsWith("/admin/inventory")) {
    return { title: "Inventory Management", subtitle: "Monitor stock levels, low-stock alerts, and restock logs" };
  }
  if (pathname.startsWith("/admin/orders")) {
    return { title: "Order Management", subtitle: "Track customer orders, update fulfillment status, and print invoices" };
  }
  if (pathname.startsWith("/admin/payments")) {
    return { title: "Payment Monitoring", subtitle: "Track collected revenue, pending COD, failed payments, and simulated refunds" };
  }
  if (pathname.startsWith("/admin/customers")) {
    return { title: "Customers", subtitle: "Inspect customer profiles, order history, and account status" };
  }
  if (pathname.startsWith("/admin/coupons")) {
    return { title: "Coupons & Promotions", subtitle: "Create and manage promotional discount codes" };
  }
  if (pathname.startsWith("/admin/analytics")) {
    return { title: "Analytics & Reports", subtitle: "Revenue trends, category performance, and CSV exports" };
  }
  if (pathname.startsWith("/admin/settings")) {
    return { title: "Store Settings", subtitle: "Configure shipping rules, thresholds, and alerts" };
  }
  return { title: "Dashboard Overview", subtitle: "Real-time snapshot of GlowNest operations" };
}

export function AdminLayout({ children }: { children: ReactNode }) {
  const { isAuthenticated, hydrated } = useAdminAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLoginRoute = location.pathname.startsWith("/admin/login");

  useEffect(() => {
    if (!hydrated) return;
    if (!isAuthenticated && !isLoginRoute) {
      void navigate({ to: "/admin/login" });
    }
  }, [hydrated, isAuthenticated, isLoginRoute, navigate]);

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF7F2] text-sm text-[#254C3A]">
        Loading GlowNest Admin...
      </div>
    );
  }

  if (isLoginRoute) {
    return <>{children}</>;
  }

  if (!isAuthenticated) {
    return null;
  }

  const meta = getPageMeta(location.pathname);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1E3B2D]">
      <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
      <div className="flex min-h-screen flex-col lg:pl-64">
        <Header
          title={meta.title}
          subtitle={meta.subtitle}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
