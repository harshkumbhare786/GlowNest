import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useShop, type Order, type OrderStatus } from "@/components/shop-provider";
import type { Product } from "@/data/products";
import { adminApi, getAdminToken, orderApi } from "@/lib/api";
import { INITIAL_ADMIN_ORDERS } from "@/admin/data/mockData";
import { adminService } from "@/admin/services/adminService";
import type {
  AdminCoupon,
  AdminCustomer,
  AdminNotification,
  AdminProduct,
  AdminProductMeta,
  AdminSettings,
  CustomerStatus,
  PaymentTransaction,
  StockAdjustmentEntry,
  StockAdjustmentType,
} from "@/admin/types";

export type CreateOrUpdateProductInput = {
  name: string;
  description: string;
  category: string;
  images: string[];
  price: number;
  originalPrice: number;
  discount: number;
  stock: number;
  deliveryCharge?: number;
  sku: string;
  brand: string;
  skinType: string[];
  ingredients: string[];
  benefits: string[];
  usageInstructions: string;
  status: AdminProductMeta["status"];
  featured: boolean;
  bestSeller: boolean;
};

type AdminDataContextValue = {
  products: AdminProduct[];
  categories: string[];
  orders: Order[];
  payments: PaymentTransaction[];
  customers: AdminCustomer[];
  coupons: AdminCoupon[];
  stockHistory: StockAdjustmentEntry[];
  notifications: AdminNotification[];
  settings: AdminSettings;
  globalSearch: string;
  setGlobalSearch: (value: string) => void;
  createProduct: (input: CreateOrUpdateProductInput) => AdminProduct;
  editProduct: (productId: string, input: Partial<CreateOrUpdateProductInput>) => void;
  removeProduct: (productId: string) => void;
  adjustStock: (productId: string, newStock: number, type: StockAdjustmentType, note: string) => void;
  addCategory: (name: string) => void;
  removeCategory: (name: string) => boolean;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  refundPayment: (transactionId: string, reason: string) => void;
  updateCustomerStatus: (customerId: string, status: CustomerStatus) => void;
  createCoupon: (coupon: Omit<AdminCoupon, "id" | "usedCount" | "createdAt">) => void;
  updateCoupon: (couponId: string, updates: Partial<AdminCoupon>) => void;
  deleteCoupon: (couponId: string) => void;
  markAllNotificationsRead: () => void;
  updateSettings: (updates: Partial<AdminSettings>) => void;
};

const AdminDataContext = createContext<AdminDataContextValue | null>(null);

const SEEDED_ORDERS_KEY = "glownest.admin.seededOrders";

export function AdminDataProvider({ children }: { children: ReactNode }) {
  const shop = useShop();
  const [productMeta, setProductMeta] = useState<Record<string, AdminProductMeta>>({});
  const [stockHistory, setStockHistory] = useState<StockAdjustmentEntry[]>([]);
  const [payments, setPayments] = useState<PaymentTransaction[]>([]);
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [settings, setSettings] = useState<AdminSettings>(adminService.getSettings());
  const [seededOrders, setSeededOrders] = useState<Order[]>([]);
  const [globalSearch, setGlobalSearch] = useState("");

  useEffect(() => {
    setProductMeta(adminService.getProductMeta());
    setStockHistory(adminService.getStockHistory());
    setPayments(adminService.getPayments());
    setCustomers(adminService.getCustomers());
    setCoupons(adminService.getCoupons());
    setNotifications(adminService.getNotifications());
    setSettings(adminService.getSettings());

    if (typeof window !== "undefined") {
      try {
        const stored = window.localStorage.getItem(SEEDED_ORDERS_KEY);
        if (stored) {
          setSeededOrders(JSON.parse(stored) as Order[]);
        } else {
          window.localStorage.setItem(SEEDED_ORDERS_KEY, JSON.stringify(INITIAL_ADMIN_ORDERS));
          setSeededOrders(INITIAL_ADMIN_ORDERS);
        }
      } catch {
        setSeededOrders(INITIAL_ADMIN_ORDERS);
      }
    }

    if (getAdminToken()) {
      void orderApi
        .getAllAdminOrders()
        .then((res) => {
          if (res.success && Array.isArray(res.orders) && res.orders.length > 0) {
            setSeededOrders((prev) => {
              const byId = new Map<string, Order>();
              for (const o of prev) byId.set(o.id, o);
              for (const o of res.orders) byId.set(o.id, o);
              return Array.from(byId.values()).sort(
                (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
              );
            });
          }
        })
        .catch(() => {});
    }
  }, []);

  const products = useMemo<AdminProduct[]>(() => {
    return shop.products.map((product) => {
      const meta = productMeta[product.id] ?? {
        sku: `GN-${product.category.slice(0, 3).toUpperCase()}-${product.id.slice(-3).toUpperCase()}`,
        brand: "GlowNest Botanicals",
        usageInstructions: "Apply onto clean skin morning and evening.",
        status: "Active" as const,
      };
      return { ...product, ...meta };
    });
  }, [shop.products, productMeta]);

  const orders = useMemo<Order[]>(() => {
    const map = new Map<string, Order>();
    for (const order of seededOrders) {
      map.set(order.id, order);
    }
    for (const order of shop.orders) {
      map.set(order.id, order);
    }
    return Array.from(map.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [seededOrders, shop.orders]);

  const value = useMemo<AdminDataContextValue>(
    () => ({
      products,
      categories: shop.categories,
      orders,
      payments,
      customers,
      coupons,
      stockHistory,
      notifications,
      settings,
      globalSearch,
      setGlobalSearch,

      createProduct: (input) => {
        const created = shop.addProduct({
          name: input.name,
          category: input.category,
          price: input.price,
          originalPrice: input.originalPrice,
          stock: input.stock,
          images: input.images,
        });

        shop.updateProduct(created.id, {
          description: input.description,
          discount: input.discount,
          deliveryCharge: Math.max(0, Number(input.deliveryCharge) || 0),
          skinType: input.skinType,
          ingredients: input.ingredients,
          benefits: input.benefits,
          featured: input.featured,
          bestSeller: input.bestSeller,
        });

        const meta: AdminProductMeta = {
          sku: input.sku,
          brand: input.brand,
          usageInstructions: input.usageInstructions,
          status: input.status,
        };
        const nextMeta = { ...productMeta, [created.id]: meta };
        setProductMeta(nextMeta);
        adminService.saveProductMeta(nextMeta);

        if (getAdminToken()) {
          void adminApi
            .createProduct({
              name: input.name,
              description: input.description,
              category: input.category,
              brand: input.brand || "GlowNest Botanicals",
              price: input.price,
              originalPrice: input.originalPrice,
              images: input.images,
              skinType: input.skinType,
              ingredients: input.ingredients,
              benefits: input.benefits,
              usageInstructions: input.usageInstructions,
              stock: input.stock,
              deliveryCharge: Math.max(0, Number(input.deliveryCharge) || 0),
              sku: input.sku,
              status: input.status,
              featured: input.featured,
              bestSeller: input.bestSeller,
            })
            .then(({ product }) => {
              shop.replaceProductId(created.id, product);
              setProductMeta((prev) => {
                const updated = { ...prev, [product.id]: meta };
                adminService.saveProductMeta(updated);
                return updated;
              });
            })
            .catch((err) => {
              console.error("Failed to save product to MongoDB:", err);
            });
        }

        return { ...created, ...input, ...meta };
      },

      editProduct: (productId, input) => {
        const productUpdates: Partial<Product> = {};
        if (input.name !== undefined) productUpdates.name = input.name;
        if (input.description !== undefined) productUpdates.description = input.description;
        if (input.category !== undefined) productUpdates.category = input.category;
        if (input.images !== undefined) productUpdates.images = input.images;
        if (input.price !== undefined) productUpdates.price = input.price;
        if (input.originalPrice !== undefined) productUpdates.originalPrice = input.originalPrice;
        if (input.discount !== undefined) productUpdates.discount = input.discount;
        if (input.stock !== undefined) productUpdates.stock = input.stock;
        if (input.deliveryCharge !== undefined) productUpdates.deliveryCharge = Math.max(0, Number(input.deliveryCharge) || 0);
        if (input.skinType !== undefined) productUpdates.skinType = input.skinType;
        if (input.ingredients !== undefined) productUpdates.ingredients = input.ingredients;
        if (input.benefits !== undefined) productUpdates.benefits = input.benefits;
        if (input.featured !== undefined) productUpdates.featured = input.featured;
        if (input.bestSeller !== undefined) productUpdates.bestSeller = input.bestSeller;

        shop.updateProduct(productId, productUpdates);

        const existingMeta = productMeta[productId] ?? {
          sku: `GN-${productId.slice(-4).toUpperCase()}`,
          brand: "GlowNest Botanicals",
          usageInstructions: "",
          status: "Active" as const,
        };
        const nextMeta: Record<string, AdminProductMeta> = {
          ...productMeta,
          [productId]: {
            sku: input.sku ?? existingMeta.sku,
            brand: input.brand ?? existingMeta.brand,
            usageInstructions: input.usageInstructions ?? existingMeta.usageInstructions,
            status: input.status ?? existingMeta.status,
          },
        };
        setProductMeta(nextMeta);
        adminService.saveProductMeta(nextMeta);

        if (getAdminToken() && /^[a-f\d]{24}$/i.test(productId)) {
          void adminApi.updateProduct(productId, input).catch((err) => {
            console.error("Failed to update product in MongoDB:", err);
          });
        }
      },

      removeProduct: (productId) => {
        shop.deleteProduct(productId);
        const nextMeta = { ...productMeta };
        delete nextMeta[productId];
        setProductMeta(nextMeta);
        adminService.saveProductMeta(nextMeta);

        if (getAdminToken() && /^[a-f\d]{24}$/i.test(productId)) {
          void adminApi.deleteProduct(productId).catch((err) => {
            console.error("Failed to delete product in MongoDB:", err);
          });
        }
      },

      adjustStock: (productId, newStock, type, note) => {
        const target = products.find((p) => p.id === productId);
        if (!target) return;

        const safeNewStock = Math.max(0, Math.round(newStock));
        const change = safeNewStock - target.stock;
        shop.updateProduct(productId, { stock: safeNewStock });

        if (getAdminToken() && /^[a-f\d]{24}$/i.test(productId)) {
          void adminApi.updateProduct(productId, { stock: safeNewStock }).catch((err) => {
            console.error("Failed to sync stock to MongoDB:", err);
          });
        }

        const entry: StockAdjustmentEntry = {
          id: `stk-${Date.now()}`,
          productId,
          productName: target.name,
          sku: target.sku,
          previousStock: target.stock,
          change,
          newStock: safeNewStock,
          type,
          note: note.trim() || "Manual inventory update",
          updatedBy: "Admin",
          createdAt: new Date().toISOString(),
        };
        const nextHistory = [entry, ...stockHistory];
        setStockHistory(nextHistory);
        adminService.saveStockHistory(nextHistory);
      },

      addCategory: (name) => {
        shop.addCategory(name);
      },

      removeCategory: (name) => {
        return shop.removeCategory(name);
      },

      updateOrderStatus: (orderId, status) => {
        shop.updateOrderStatus(orderId, status);
        setSeededOrders((prev) => {
          const updated = prev.map((order) => (order.id === orderId ? { ...order, status } : order));
          if (typeof window !== "undefined") {
            window.localStorage.setItem(SEEDED_ORDERS_KEY, JSON.stringify(updated));
          }
          return updated;
        });

        if (getAdminToken()) {
          void orderApi.updateAdminOrderStatus(orderId, status).catch((err) => {
            console.error("Failed to update order status in MongoDB:", err);
          });
        }

        if (status === "Delivered") {
          setPayments((prev) => {
            const updated = prev.map((txn) =>
              txn.orderId === orderId && txn.method === "Cash on Delivery (COD)" && txn.status === "Pending"
                ? { ...txn, status: "Successful" as const }
                : txn,
            );
            adminService.savePayments(updated);
            return updated;
          });
        }
      },

      refundPayment: (transactionId, reason) => {
        const nextPayments = payments.map((txn) =>
          txn.id === transactionId && txn.method === "Dummy Online Payment" && txn.status === "Successful"
            ? {
                ...txn,
                status: "Refunded" as const,
                refundedAt: new Date().toISOString(),
                refundReason: reason.trim() || "Admin simulated refund",
              }
            : txn,
        );
        setPayments(nextPayments);
        adminService.savePayments(nextPayments);
      },

      updateCustomerStatus: (customerId, status) => {
        const next = customers.map((customer) =>
          customer.id === customerId ? { ...customer, status } : customer,
        );
        setCustomers(next);
        adminService.saveCustomers(next);
      },

      createCoupon: (couponInput) => {
        const created: AdminCoupon = {
          ...couponInput,
          id: `cpn-${Date.now()}`,
          code: couponInput.code.trim().toUpperCase(),
          usedCount: 0,
          createdAt: new Date().toISOString(),
        };
        const next = [created, ...coupons];
        setCoupons(next);
        adminService.saveCoupons(next);
        if (created.active && created.discountType === "percentage") {
          shop.addCoupon({ code: created.code, percent: created.discountValue });
        }
      },

      updateCoupon: (couponId, updates) => {
        const next = coupons.map((coupon) =>
          coupon.id === couponId
            ? {
                ...coupon,
                ...updates,
                code: (updates.code ?? coupon.code).trim().toUpperCase(),
              }
            : coupon,
        );
        setCoupons(next);
        adminService.saveCoupons(next);

        const target = next.find((c) => c.id === couponId);
        if (target) {
          if (target.active && target.discountType === "percentage") {
            shop.addCoupon({ code: target.code, percent: target.discountValue });
          } else {
            shop.removeCoupon(target.code);
          }
        }
      },

      deleteCoupon: (couponId) => {
        const target = coupons.find((c) => c.id === couponId);
        const next = coupons.filter((c) => c.id !== couponId);
        setCoupons(next);
        adminService.saveCoupons(next);
        if (target) {
          shop.removeCoupon(target.code);
        }
      },

      markAllNotificationsRead: () => {
        const next = notifications.map((n) => ({ ...n, read: true }));
        setNotifications(next);
        adminService.saveNotifications(next);
      },

      updateSettings: (updates) => {
        const next = { ...settings, ...updates };
        setSettings(next);
        adminService.saveSettings(next);
      },
    }),
    [products, shop, orders, payments, customers, coupons, stockHistory, notifications, settings, globalSearch, productMeta],
  );

  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>;
}

export function useAdminData() {
  const context = useContext(AdminDataContext);
  if (!context) {
    throw new Error("useAdminData must be used inside AdminDataProvider");
  }
  return context;
}
