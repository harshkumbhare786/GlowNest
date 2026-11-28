import type { Order, OrderStatus } from "@/components/shop-provider";
import type {
  AdminCoupon,
  AdminCustomer,
  AdminNotification,
  AdminProductMeta,
  AdminSettings,
  AdminUserSession,
  PaymentTransaction,
  StockAdjustmentEntry,
} from "@/admin/types";
import {
  DEFAULT_ADMIN_SETTINGS,
  DEFAULT_PRODUCT_META,
  INITIAL_ADMIN_COUPONS,
  INITIAL_ADMIN_CUSTOMERS,
  INITIAL_ADMIN_ORDERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PAYMENTS,
  INITIAL_STOCK_HISTORY,
} from "@/admin/data/mockData";

const KEYS = {
  session: "glownest.admin.session",
  productMeta: "glownest.admin.productMeta",
  stockHistory: "glownest.admin.stockHistory",
  payments: "glownest.admin.payments",
  customers: "glownest.admin.customers",
  coupons: "glownest.admin.coupons",
  notifications: "glownest.admin.notifications",
  settings: "glownest.admin.settings",
  ordersSeeded: "glownest.admin.ordersSeeded",
} as const;

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

/**
 * Modular admin service layer.
 * Uses localStorage now and can be swapped to Express/MongoDB REST calls later
 * without changing UI components.
 */
export const adminService = {
  getSession(): AdminUserSession | null {
    return readStorage<AdminUserSession | null>(KEYS.session, null);
  },

  saveSession(session: AdminUserSession | null): void {
    if (!session) {
      if (typeof window !== "undefined") window.localStorage.removeItem(KEYS.session);
      return;
    }
    writeStorage(KEYS.session, session);
  },

  getProductMeta(): Record<string, AdminProductMeta> {
    return readStorage(KEYS.productMeta, DEFAULT_PRODUCT_META);
  },

  saveProductMeta(meta: Record<string, AdminProductMeta>): void {
    writeStorage(KEYS.productMeta, meta);
  },

  getStockHistory(): StockAdjustmentEntry[] {
    return readStorage(KEYS.stockHistory, INITIAL_STOCK_HISTORY);
  },

  saveStockHistory(entries: StockAdjustmentEntry[]): void {
    writeStorage(KEYS.stockHistory, entries);
  },

  getPayments(): PaymentTransaction[] {
    return readStorage(KEYS.payments, INITIAL_PAYMENTS);
  },

  savePayments(payments: PaymentTransaction[]): void {
    writeStorage(KEYS.payments, payments);
  },

  getCustomers(): AdminCustomer[] {
    return readStorage(KEYS.customers, INITIAL_ADMIN_CUSTOMERS);
  },

  saveCustomers(customers: AdminCustomer[]): void {
    writeStorage(KEYS.customers, customers);
  },

  getCoupons(): AdminCoupon[] {
    return readStorage(KEYS.coupons, INITIAL_ADMIN_COUPONS);
  },

  saveCoupons(coupons: AdminCoupon[]): void {
    writeStorage(KEYS.coupons, coupons);
  },

  getNotifications(): AdminNotification[] {
    return readStorage(KEYS.notifications, INITIAL_NOTIFICATIONS);
  },

  saveNotifications(notifications: AdminNotification[]): void {
    writeStorage(KEYS.notifications, notifications);
  },

  getSettings(): AdminSettings {
    return readStorage(KEYS.settings, DEFAULT_ADMIN_SETTINGS);
  },

  saveSettings(settings: AdminSettings): void {
    writeStorage(KEYS.settings, settings);
  },

  seedInitialOrdersIfEmpty(existingOrders: Order[]): Order[] | null {
    if (typeof window === "undefined") return null;
    const alreadySeeded = window.localStorage.getItem(KEYS.ordersSeeded);
    if (alreadySeeded || existingOrders.length > 0) return null;
    window.localStorage.setItem(KEYS.ordersSeeded, "true");
    return INITIAL_ADMIN_ORDERS;
  },

  nextOrderStatusOptions(): OrderStatus[] {
    return ["Pending", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled"];
  },

  exportCsv(filename: string, headers: string[], rows: Array<Array<string | number>>): void {
    const escapeCell = (value: string | number) => {
      const str = String(value ?? "");
      if (/[",\n]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };
    const csvContent = [headers, ...rows].map((row) => row.map(escapeCell).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  },
};
