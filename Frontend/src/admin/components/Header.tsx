import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Bell, CheckCheck, ChevronDown, LogOut, Menu, Search, Settings, ShieldCheck } from "lucide-react";
import { useAdminAuth } from "@/admin/context/AdminAuthContext";
import { useAdminData } from "@/admin/context/AdminDataContext";
import { cn } from "@/lib/utils";

type HeaderProps = {
  title: string;
  subtitle?: string | undefined;
  onOpenMobileMenu: () => void;
};

export function Header({ title, subtitle, onOpenMobileMenu }: HeaderProps) {
  const { adminUser, logout } = useAdminAuth();
  const { notifications, markAllNotificationsRead, globalSearch, setGlobalSearch } = useAdminData();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();

  const unreadCount = notifications.filter((item) => !item.read).length;

  function handleLogout() {
    setProfileOpen(false);
    logout();
    void navigate({ to: "/admin/login" });
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#E6DFD3] bg-[#FAF7F2]/95 px-4 py-3 backdrop-blur sm:px-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="rounded-lg border border-[#E2D9CB] bg-white p-2 text-[#254C3A] hover:bg-[#F1E9DE] lg:hidden"
            aria-label="Open admin menu"
          >
            <Menu className="size-4" />
          </button>
          <div>
            <h1 className="font-display text-2xl font-semibold leading-tight text-[#254C3A]">
              {title}
            </h1>
            {subtitle && <p className="text-xs text-[#647167]">{subtitle}</p>}
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="relative hidden md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#6F7C72]" />
            <input
              type="search"
              value={globalSearch}
              onChange={(event) => setGlobalSearch(event.target.value)}
              placeholder="Quick filter..."
              aria-label="Quick filter"
              className="h-9 w-56 rounded-xl border border-[#E2D9CB] bg-white pl-9 pr-3 text-xs text-[#1F3529] placeholder:text-[#869188] focus:border-[#254C3A] focus:outline-none lg:w-64"
            />
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setProfileOpen(false);
              }}
              className="relative flex size-9 items-center justify-center rounded-xl border border-[#E2D9CB] bg-white text-[#254C3A] transition-colors hover:bg-[#F1E9DE]"
              aria-label="Notifications"
            >
              <Bell className="size-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-[#C0564B] text-[10px] font-semibold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-[#E2D9CB] bg-white p-3 shadow-lg">
                <div className="mb-2 flex items-center justify-between border-b border-[#F1E9DE] pb-2">
                  <span className="text-xs font-semibold text-[#254C3A]">Notifications</span>
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#254C3A] hover:underline"
                  >
                    <CheckCheck className="size-3" /> Mark all read
                  </button>
                </div>
                <div className="max-h-64 space-y-2 overflow-y-auto">
                  {notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={cn(
                        "rounded-xl border p-2.5 text-xs",
                        notif.read ? "border-[#F1E9DE] bg-[#FAF7F2]/60" : "border-[#D7E2D9] bg-[#F1E9DE]/55",
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#254C3A]">{notif.title}</span>
                        {!notif.read && <span className="size-2 rounded-full bg-[#254C3A]" />}
                      </div>
                      <p className="mt-0.5 text-[#566359]">{notif.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              className="flex items-center gap-2 rounded-xl border border-[#E2D9CB] bg-white py-1.5 pl-2 pr-2.5 text-left transition-colors hover:bg-[#F1E9DE]"
            >
              <span className="flex size-7 items-center justify-center rounded-lg bg-[#254C3A] text-xs font-semibold text-[#FAF7F2]">
                {adminUser?.avatarInitials ?? "AD"}
              </span>
              <span className="hidden text-xs sm:block">
                <span className="block font-semibold text-[#254C3A]">
                  {adminUser?.name ?? "Admin"}
                </span>
                <span className="block text-[10px] text-[#6A766C]">{adminUser?.role ?? "Admin"}</span>
              </span>
              <ChevronDown className="size-3.5 text-[#6A766C]" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#E2D9CB] bg-white p-2 shadow-lg">
                <div className="border-b border-[#F1E9DE] px-3 py-2">
                  <p className="text-xs font-semibold text-[#254C3A]">{adminUser?.name}</p>
                  <p className="truncate text-[11px] text-[#6A766C]">{adminUser?.email}</p>
                </div>
                <div className="mt-1 space-y-1">
                  <Link
                    to="/admin/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#254C3A] hover:bg-[#F1E9DE]"
                  >
                    <Settings className="size-3.5" /> Store Settings
                  </Link>
                  <div className="flex items-center gap-2 px-3 py-1.5 text-[11px] text-[#6A766C]">
                    <ShieldCheck className="size-3.5 text-[#254C3A]" /> Secured Admin Session
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#B94A40] hover:bg-[#FDF2F1]"
                  >
                    <LogOut className="size-3.5" /> Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
