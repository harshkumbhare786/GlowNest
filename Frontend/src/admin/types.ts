import type { Order, OrderStatus } from "@/components/shop-provider";
import type { Product } from "@/data/products";

export type { Order, OrderStatus, Product };

export type AdminProductStatus = "Active" | "Draft" | "Archived";

export type AdminProductMeta = {
  sku: string;
  brand: string;
  usageInstructions: string;
  status: AdminProductStatus;
};

export type AdminProduct = import("@/data/products").Product & AdminProductMeta;

export type StockAdjustmentType = "Restock" | "Manual Adjustment" | "Order Deduction" | "Return";

export type StockAdjustmentEntry = {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  previousStock: number;
  change: number;
  newStock: number;
  type: StockAdjustmentType;
  note: string;
  updatedBy: string;
  createdAt: string;
};

export type PaymentMethod = "Cash on Delivery (COD)" | "Dummy Online Payment";
export type PaymentStatus = "Successful" | "Pending" | "Failed" | "Refunded";

export type PaymentTransaction = {
  id: string;
  orderId: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  paymentDate: string;
  method: PaymentMethod;
  amount: number;
  status: PaymentStatus;
  gatewayRef: string;
  refundedAt?: string | undefined;
  refundReason?: string | undefined;
};

export type CustomerStatus = "Active" | "Inactive" | "Suspended";

export type AdminCustomer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  registrationDate: string;
  status: CustomerStatus;
  notes?: string | undefined;
};

export type CouponDiscountType = "percentage" | "fixed";

export type AdminCoupon = {
  id: string;
  code: string;
  description: string;
  discountType: CouponDiscountType;
  discountValue: number;
  minOrderValue: number;
  maxDiscount: number;
  expiryDate: string;
  usageLimit: number;
  usedCount: number;
  active: boolean;
  createdAt: string;
};

export type AdminNotification = {
  id: string;
  title: string;
  message: string;
  type: "order" | "stock" | "payment" | "system";
  read: boolean;
  createdAt: string;
};

export type AdminSettings = {
  storeName: string;
  supportEmail: string;
  supportPhone: string;
  currency: string;
  lowStockThreshold: number;
  freeShippingThreshold: number;
  standardShippingFee: number;
  codEnabled: boolean;
  onlinePaymentEnabled: boolean;
  orderNotifications: boolean;
  lowStockAlerts: boolean;
};

export type AdminUserSession = {
  id: string;
  name: string;
  email: string;
  role: "Super Admin" | "Store Manager";
  avatarInitials: string;
  loggedInAt: string;
};
