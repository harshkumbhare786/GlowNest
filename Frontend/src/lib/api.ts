import type { CartItem, Order, OrderStatus, StoreAddress, StoreUser } from "@/components/shop-provider";
import type { Product } from "@/data/products";
import type { ShippingSettings } from "@/lib/commerce";

const API_BASE_URL = (import.meta.env["VITE_API_URL"] || "http://localhost:5000").replace(/\/$/, "");
const TOKEN_STORAGE_KEY = "glownest.token";
const ADMIN_TOKEN_STORAGE_KEY = "glownest.admin.token";

export type AuthResponse = {
  token: string;
  user: StoreUser;
};

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in non-browser environments
  }
}

export function getAdminToken(): string | null {
  try {
    return localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAdminToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error("Cannot reach the authentication server. Make sure Backend is running.");
  }

  const data = (await response.json().catch(() => ({}))) as { message?: string } & T;
  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }

  return data;
}

async function requestFormData<T>(path: string, formData: FormData): Promise<T> {
  const token = getAdminToken() || getAuthToken();
  const headers: Record<string, string> = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      headers,
      body: formData,
    });
  } catch {
    throw new Error("Cannot reach the authentication server. Make sure Backend is running.");
  }

  const data = (await response.json().catch(() => ({}))) as { message?: string } & T;
  if (!response.ok) {
    throw new Error(data.message || `Upload failed (${response.status})`);
  }

  return data;
}

export const authApi = {
  register(payload: { name: string; email: string; phone: string; password: string }) {
    return request<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  login(payload: { email: string; password: string }) {
    return request<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  googleAuth(idToken: string) {
    return request<AuthResponse>("/api/auth/google", {
      method: "POST",
      body: JSON.stringify({ idToken }),
    });
  },
  requestPasswordResetOtp(email: string) {
    return request<{ message: string }>("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },
  verifyResetOtp(payload: { email: string; otp: string }) {
    return request<{ message: string }>("/api/auth/verify-reset-otp", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  resetPassword(payload: { email: string; otp: string; newPassword: string }) {
    return request<{ message: string }>("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  getMe() {
    return request<{ user: StoreUser }>("/api/auth/me");
  },
  updateMe(updates: {
    name?: string;
    phone?: string;
    addresses?: Array<Omit<StoreAddress, "id">>;
    cart?: CartItem[];
    wishlist?: string[];
  }) {
    return request<{ user: StoreUser }>("/api/auth/me", {
      method: "PATCH",
      body: JSON.stringify(updates),
    });
  },
  uploadAvatar(file: File) {
    const formData = new FormData();
    formData.append("avatar", file);
    return requestFormData<{ user: StoreUser }>("/api/auth/avatar", formData);
  },
  removeAvatar() {
    return request<{ user: StoreUser }>("/api/auth/avatar", {
      method: "DELETE",
    });
  },
  uploadImage(file: File, folder = "glownest/images") {
    const formData = new FormData();
    formData.append("image", file);
    formData.append("folder", folder);
    return requestFormData<{ url: string; publicId: string; width: number; height: number }>(
      "/api/upload/image",
      formData,
    );
  },
  uploadImages(files: File[], folder = "glownest/products") {
    const formData = new FormData();
    files.forEach((file) => formData.append("images", file));
    formData.append("folder", folder);
    return requestFormData<{
      images: Array<{ url: string; publicId: string; width: number; height: number }>;
    }>("/api/upload/images", formData);
  },
};

export type CreateOrderPayload = {
  orderId: string;
  customer: { name: string; email: string; phone: string };
  address: { house: string; street: string; city: string; state: string; pin: string };
  items: Array<{ productId: string; name: string; image: string; price: number; quantity: number }>;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  paymentMethod: "Cash on delivery" | "Online payment";
  paymentId?: string;
  createdAt?: string;
};

export const productApi = {
  getAll(limit = 200) {
    return request<{ products: Product[]; total: number; page: number; pages: number }>(
      `/api/products?limit=${limit}`,
    );
  },
};

export const settingsApi = {
  getShipping() {
    return request<{ shipping: ShippingSettings }>("/api/settings/shipping");
  },
};

export const orderApi = {
  createOrder(payload: CreateOrderPayload) {
    return request<{
      success: boolean;
      orderId: string;
      order?: Order;
      pdfBase64?: string;
      message?: string;
    }>("/api/orders/create", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  getMyOrders() {
    return request<{ success: boolean; orders: Order[] }>("/api/orders/my");
  },
  getUserOrders(userId: string) {
    return request<{ success: boolean; orders: Order[] }>(`/api/orders/user/${userId}`);
  },
  getAllAdminOrders() {
    return adminRequest<{ success: boolean; orders: Order[] }>("/api/orders");
  },
  updateAdminOrderStatus(orderId: string, status: OrderStatus) {
    return adminRequest<{ success: boolean; order: Order }>(`/api/orders/${orderId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },
};

async function adminRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAdminToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  } catch {
    throw new Error("Cannot reach the admin server. Make sure Backend is running.");
  }

  const data = (await response.json().catch(() => ({}))) as { message?: string } & T;
  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }
  return data;
}

export type AdminLoginResponse = {
  token: string;
  admin: {
    id: string;
    name: string;
    email: string;
    role: string;
    avatar: string | null;
    avatarInitials: string;
  };
};

export type AdminStats = {
  totalUsers: number;
  totalAdmins: number;
  totalCustomers: number;
  newThisMonth: number;
};

export type AdminUserRecord = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  provider: string;
  avatar: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AdminProductPayload = {
  name: string;
  description: string;
  category: string;
  brand?: string;
  price: number;
  originalPrice: number;
  images: string[];
  skinType?: string[];
  ingredients?: string[];
  benefits?: string[];
  usageInstructions?: string;
  stock: number;
  deliveryCharge?: number;
  sku?: string;
  status?: "Active" | "Draft" | "Archived";
  featured?: boolean;
  bestSeller?: boolean;
};

export const adminApi = {
  login(payload: { idToken: string; accessKey: string }) {
    return adminRequest<AdminLoginResponse>("/api/admin/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  getStats() {
    return adminRequest<AdminStats>("/api/admin/stats");
  },
  getUsers(params: { page?: number; limit?: number; role?: string; search?: string } = {}) {
    const query = new URLSearchParams();
    if (params.page) query.set("page", String(params.page));
    if (params.limit) query.set("limit", String(params.limit));
    if (params.role) query.set("role", params.role);
    if (params.search) query.set("search", params.search);
    const qs = query.toString();
    return adminRequest<{ users: AdminUserRecord[]; pagination: { total: number; page: number; limit: number; totalPages: number } }>(
      `/api/admin/users${qs ? `?${qs}` : ""}`,
    );
  },
  updateUserRole(userId: string, role: "admin" | "customer") {
    return adminRequest<{ id: string; name: string; email: string; role: string }>(
      `/api/admin/users/${userId}/role`,
      { method: "PATCH", body: JSON.stringify({ role }) },
    );
  },
  createProduct(payload: AdminProductPayload) {
    return adminRequest<{ message: string; product: Product }>("/api/products", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  updateProduct(productId: string, payload: Partial<AdminProductPayload>) {
    return adminRequest<{ message: string; product: Product }>(`/api/products/${productId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },
  deleteProduct(productId: string) {
    return adminRequest<{ message: string }>(`/api/products/${productId}`, {
      method: "DELETE",
    });
  },
  updateShippingSettings(shipping: ShippingSettings) {
    return adminRequest<{ success: boolean; shipping: ShippingSettings }>("/api/settings/shipping", {
      method: "PUT",
      body: JSON.stringify(shipping),
    });
  },
};
