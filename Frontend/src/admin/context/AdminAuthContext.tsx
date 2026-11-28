import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { adminApi, getAdminToken, setAdminToken } from "@/lib/api";
import { adminService } from "@/admin/services/adminService";
import type { AdminUserSession } from "@/admin/types";

type AdminAuthContextValue = {
  adminUser: AdminUserSession | null;
  isAuthenticated: boolean;
  hydrated: boolean;
  /** Step 1 — Google popup gives us idToken. Step 2 — user enters accessKey. Both go here. */
  login: (idToken: string, accessKey: string) => Promise<AdminUserSession>;
  logout: () => void;
};

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [adminUser, setAdminUser] = useState<AdminUserSession | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const session = adminService.getSession();
    // Drop stale session if the backend token was cleared
    if (session && !getAdminToken()) {
      adminService.saveSession(null);
      setAdminUser(null);
    } else {
      setAdminUser(session);
    }
    setHydrated(true);
  }, []);

  const value = useMemo<AdminAuthContextValue>(
    () => ({
      adminUser,
      isAuthenticated: Boolean(adminUser),
      hydrated,
      login: async (idToken: string, accessKey: string) => {
        const response = await adminApi.login({ idToken, accessKey });

        setAdminToken(response.token);

        const session: AdminUserSession = {
          id: response.admin.id,
          name: response.admin.name,
          email: response.admin.email,
          role: "Super Admin",
          avatarInitials: response.admin.avatarInitials,
          loggedInAt: new Date().toISOString(),
        };

        adminService.saveSession(session);
        setAdminUser(session);
        return session;
      },
      logout: () => {
        setAdminToken(null);
        adminService.saveSession(null);
        setAdminUser(null);
      },
    }),
    [adminUser, hydrated],
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth must be used inside AdminAuthProvider");
  }
  return context;
}
