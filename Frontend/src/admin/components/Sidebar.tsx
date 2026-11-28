import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  BarChart3,
  Boxes,
  CreditCard,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Package,
  PlusCircle,
  Settings,
  ShoppingCart,
  TicketPercent,
  Users,
  X,
} from "lucide-react";
import { useAdminAuth } from "@/admin/context/AdminAuthContext";
import { cn } from "@/lib/utils";

type SidebarProps = {
  mobileOpen: boolean;
  onCloseMobile: () => void;
};

const NAV_ITEMS = [
  { label: "Dashboard", to: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Products", to: "/admin/products", icon: Package },
  { label: "Add Product", to: "/admin/add-product", icon: PlusCircle },
  { label: "Categories", to: "/admin/categories", icon: FolderTree },
  { label: "Inventory", to: "/admin/inventory", icon: Boxes },
  { label: "Orders", to: "/admin/orders", icon: ShoppingCart },
  { label: "Payments", to: "/admin/payments", icon: CreditCard },
  { label: "Customers", to: "/admin/customers", icon: Users },
  { label: "Coupons", to: "/admin/coupons", icon: TicketPercent },
  { label: "Analytics & Reports", to: "/admin/analytics", icon: BarChart3 },
  { label: "Settings", to: "/admin/settings", icon: Settings },
] as const;

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAdminAuth();

  function handleLogout() {
    logout();
    onCloseMobile();
    void navigate({ to: "/admin/login" });
  }

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#E6DFD3] bg-[#254C3A] text-[#FAF7F2] transition-transform duration-200 lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <Link to="/admin" onClick={onCloseMobile} className="flex flex-col leading-none">
            <span className="font-display text-2xl font-semibold tracking-wide text-[#FAF7F2]">
              glownest
            </span>
            <span className="mt-0.5 text-[10px] uppercase tracking-[0.18em] text-[#D7E2D9]">
              Admin Console
            </span>
          </Link>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-[#FAF7F2]/80 hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="size-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Admin navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              "exact" in item && item.exact
                ? location.pathname === item.to || location.pathname === "/admin/"
                : location.pathname.startsWith(item.to);

            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onCloseMobile}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#FAF7F2] text-[#254C3A] shadow-sm"
                    : "text-[#E9E4DA] hover:bg-white/10 hover:text-white",
                )}
              >
                <Icon className="size-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1.5 border-t border-white/10 p-3">
          <Link
            to="/"
            className="flex items-center justify-between rounded-xl px-3.5 py-2 text-xs font-medium text-[#D7E2D9] transition-colors hover:bg-white/10 hover:text-white"
          >
            <span>View Storefront</span>
            <ExternalLink className="size-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#FADAD7] transition-colors hover:bg-white/10"
          >
            <LogOut className="size-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
