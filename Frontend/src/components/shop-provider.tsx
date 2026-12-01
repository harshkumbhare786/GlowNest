import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { initialProducts, type Product } from "@/data/products";
import { adminApi, authApi, getAdminToken, getAuthToken, orderApi, productApi, setAuthToken, settingsApi } from "@/lib/api";
import { deductOrderedStock, slugify, type ShippingSettings, DEFAULT_SHIPPING_SETTINGS } from "@/lib/commerce";
import { signInWithGooglePopup } from "@/lib/firebase";

export type StoreUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "customer" | "admin";
  provider?: "email" | "google";
  avatar?: string;
  password?: string;
  addresses?: StoreAddress[];
  cart?: CartItem[];
  wishlist?: string[];
};

export type StoreAddress = {
  id: string;
  house: string;
  street: string;
  city: string;
  state: string;
  pin: string;
};

export type CartItem = { productId: string; quantity: number };
export type OrderStatus = "Pending" | "Confirmed" | "Processing" | "Shipped" | "Delivered" | "Cancelled";
export type Order = {
  id: string;
  createdAt: string;
  customer: { name: string; email: string; phone: string };
  address: { house: string; street: string; city: string; state: string; pin: string };
  items: Array<{ productId: string; name: string; image: string; price: number; quantity: number }>;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  paymentMethod: "Cash on delivery" | "Online payment";
};
export type ProductReview = { productId: string; name: string; rating: number; note: string; date: string };
export type Coupon = { code: string; percent: number };

type StoreContextValue = {
  products: Product[];
  cart: CartItem[];
  wishlist: string[];
  currentUser: StoreUser | null;
  users: StoreUser[];
  orders: Order[];
  reviews: ProductReview[];
  coupons: Coupon[];
  appliedCoupon: Coupon | null;
  categories: string[];
  recentlyViewed: string[];
  searchTerm: string;
  selectedCategory: string;
  hydrated: boolean;
  shippingSettings: ShippingSettings;
  setSearchTerm: (value: string) => void;
  selectCategory: (value: string) => void;
  addToCart: (productId: string, quantity?: number) => void;
  setCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  login: (email: string, password: string) => Promise<StoreUser>;
  register: (name: string, email: string, phone: string, password: string) => Promise<StoreUser>;
  loginWithGoogle: () => Promise<StoreUser>;
  requestPasswordResetOtp: (email: string) => Promise<string>;
  verifyResetOtp: (email: string, otp: string) => Promise<void>;
  resetPassword: (email: string, otp: string, newPassword: string) => Promise<void>;
  logout: () => void;
  updateCurrentUser: (updates: Partial<Pick<StoreUser, "name" | "email" | "phone">>) => void;
  uploadAvatar: (file: File) => Promise<StoreUser>;
  removeAvatar: () => Promise<StoreUser>;
  saveAddress: (address: Omit<StoreAddress, "id">) => void;
  removeSavedAddress: (addressId: string) => void;
  addOrder: (order: Omit<Order, "id" | "createdAt">) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateProduct: (productId: string, updates: Partial<Product>) => void;
  replaceProductId: (tempId: string, savedProduct: Product) => void;
  addProduct: (product: Pick<Product, "name" | "category" | "price" | "originalPrice" | "stock" | "images">) => Product;
  deleteProduct: (productId: string) => void;
  addCategory: (name: string) => void;
  removeCategory: (name: string) => boolean;
  addCoupon: (coupon: Coupon) => void;
  removeCoupon: (code: string) => void;
  applyCoupon: (code: string) => boolean;
  clearAppliedCoupon: () => void;
  addReview: (review: Omit<ProductReview, "date">) => void;
  viewProduct: (productId: string) => void;
  updateShippingSettings: (settings: Partial<ShippingSettings>) => void;
  syncOrders: () => Promise<void>;
};

const StoreContext = createContext<StoreContextValue | null>(null);

function readStored<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function mergeOrdersWithRemote(localOrders: Order[], remoteOrders: Order[]): Order[] {
  const byId = new Map<string, Order>();
  for (const order of localOrders) {
    byId.set(order.id, order);
  }
  for (const order of remoteOrders) {
    byId.set(order.id, order);
  }
  return Array.from(byId.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

function mergeCartItems(localCart: CartItem[], remoteCart?: CartItem[]): CartItem[] {
  if (!remoteCart || remoteCart.length === 0) return localCart;
  if (localCart.length === 0) return remoteCart;
  const map = new Map<string, number>();
  for (const item of remoteCart) {
    map.set(item.productId, item.quantity);
  }
  for (const item of localCart) {
    map.set(item.productId, Math.max(map.get(item.productId) ?? 0, item.quantity));
  }
  return Array.from(map.entries()).map(([productId, quantity]) => ({ productId, quantity }));
}

function mergeWishlistItems(localWishlist: string[], remoteWishlist?: string[]): string[] {
  if (!remoteWishlist || remoteWishlist.length === 0) return localWishlist;
  return Array.from(new Set([...remoteWishlist, ...localWishlist]));
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [currentUser, setCurrentUser] = useState<StoreUser | null>(null);
  const [users, setUsers] = useState<StoreUser[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([
    { code: "GLOW10", percent: 10 },
    { code: "NEST15", percent: 15 },
  ]);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [categories, setCategories] = useState(["Cleansers", "Serums", "Moisturisers", "Sunscreens", "Face Masks"]);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, selectCategory] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [shippingSettings, setShippingSettings] = useState<ShippingSettings>(DEFAULT_SHIPPING_SETTINGS);

  const skipCartWishlistSyncRef = useRef(false);
  const lastRemoteSyncAtRef = useRef(0);

  const applyRemoteUserState = useCallback((user: StoreUser, mergeLocal = false) => {
    setCurrentUser(user);
    skipCartWishlistSyncRef.current = true;
    if (Array.isArray(user.cart)) {
      if (mergeLocal) {
        setCart((local) => mergeCartItems(local, user.cart));
      } else {
        setCart(user.cart);
      }
    }
    if (Array.isArray(user.wishlist)) {
      if (mergeLocal) {
        setWishlist((local) => mergeWishlistItems(local, user.wishlist));
      } else {
        setWishlist(user.wishlist);
      }
    }
  }, []);

  const syncProducts = useCallback(async () => {
    try {
      const response = await productApi.getAll(200);
      if (Array.isArray(response.products) && response.products.length > 0) {
        setProducts(response.products);
        const productCategories = Array.from(
          new Set(response.products.map((p) => p.category).filter(Boolean)),
        );
        if (productCategories.length > 0) {
          setCategories((prev) => Array.from(new Set([...prev, ...productCategories])));
        }
      }
    } catch (error) {
      console.error("Failed to sync products:", error);
    }
  }, []);

  const syncShippingSettings = useCallback(async () => {
    try {
      const response = await settingsApi.getShipping();
      if (response?.shipping) {
        setShippingSettings(response.shipping);
      }
    } catch {
      // Keep local/default shipping settings if backend is waking up
    }
  }, []);

  const syncOrders = useCallback(async () => {
    if (!getAuthToken()) return;
    try {
      const response = await orderApi.getMyOrders();
      if (response.success && Array.isArray(response.orders)) {
        setOrders((local) => mergeOrdersWithRemote(local, response.orders));
      }
    } catch (error) {
      console.error("Failed to sync orders:", error);
    }
  }, []);

  const syncFromBackend = useCallback(
    async (force = false) => {
      if (!getAuthToken()) return;
      const now = Date.now();
      if (!force && now - lastRemoteSyncAtRef.current < 4000) return;
      lastRemoteSyncAtRef.current = now;

      try {
        const [{ user }, orderRes] = await Promise.all([
          authApi.getMe(),
          orderApi.getMyOrders().catch(() => null),
          syncProducts(),
          syncShippingSettings(),
        ]);
        applyRemoteUserState(user, false);
        if (orderRes?.success && Array.isArray(orderRes.orders)) {
          setOrders((local) => mergeOrdersWithRemote(local, orderRes.orders));
        }
      } catch (err) {
        if (err instanceof Error && /401|expired|invalid|not authorized|no longer exists/i.test(err.message)) {
          setAuthToken(null);
          setCurrentUser(null);
        }
      }
    },
    [applyRemoteUserState],
  );

  useEffect(() => {
    setProducts(readStored("glownest.products", initialProducts));
    setCart(readStored("glownest.cart", []));
    setWishlist(readStored("glownest.wishlist", []));
    setCurrentUser(readStored("glownest.user", null));
    setUsers(readStored("glownest.users", []));
    setOrders(readStored("glownest.orders", []));
    setReviews(readStored("glownest.reviews", []));
    setCoupons(readStored("glownest.coupons", [{ code: "GLOW10", percent: 10 }, { code: "NEST15", percent: 15 }]));
    setAppliedCoupon(readStored("glownest.appliedCoupon", null));
    setCategories(readStored("glownest.categories", ["Cleansers", "Serums", "Moisturisers", "Sunscreens", "Face Masks"]));
    setRecentlyViewed(readStored("glownest.recent", []));
    setShippingSettings(readStored("glownest.shippingSettings", DEFAULT_SHIPPING_SETTINGS));
    setHydrated(true);

    void syncProducts();
    void syncShippingSettings();
    if (getAuthToken()) {
      void syncFromBackend(true);
    }
  }, [syncFromBackend, syncProducts, syncShippingSettings]);

  // Re-sync products, orders, profile, cart, wishlist, and shipping settings when returning to tab/app on any device
  useEffect(() => {
    const handleVisibilityOrFocus = () => {
      if (document.visibilityState !== "visible") return;
      if (getAuthToken()) {
        void syncFromBackend(false);
      } else {
        const now = Date.now();
        if (now - lastRemoteSyncAtRef.current >= 4000) {
          lastRemoteSyncAtRef.current = now;
          void syncProducts();
          void syncShippingSettings();
        }
      }
    };
    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);
    return () => {
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
    };
  }, [syncFromBackend, syncProducts, syncShippingSettings]);

  // Persist cart & wishlist changes to MongoDB when signed in
  useEffect(() => {
    if (!hydrated || !currentUser || !getAuthToken()) return;
    if (skipCartWishlistSyncRef.current) {
      skipCartWishlistSyncRef.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      void authApi.updateMe({ cart, wishlist }).catch(() => {});
    }, 450);
    return () => window.clearTimeout(timer);
  }, [hydrated, currentUser, cart, wishlist]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem("glownest.products", JSON.stringify(products));
    localStorage.setItem("glownest.cart", JSON.stringify(cart));
    localStorage.setItem("glownest.wishlist", JSON.stringify(wishlist));
    localStorage.setItem("glownest.user", JSON.stringify(currentUser));
    localStorage.setItem("glownest.users", JSON.stringify(users));
    localStorage.setItem("glownest.orders", JSON.stringify(orders));
    localStorage.setItem("glownest.reviews", JSON.stringify(reviews));
    localStorage.setItem("glownest.coupons", JSON.stringify(coupons));
    localStorage.setItem("glownest.appliedCoupon", JSON.stringify(appliedCoupon));
    localStorage.setItem("glownest.categories", JSON.stringify(categories));
    localStorage.setItem("glownest.recent", JSON.stringify(recentlyViewed));
    localStorage.setItem("glownest.shippingSettings", JSON.stringify(shippingSettings));
  }, [hydrated, products, cart, wishlist, currentUser, users, orders, reviews, coupons, appliedCoupon, categories, recentlyViewed, shippingSettings]);

  const value = useMemo<StoreContextValue>(() => ({
    products,
    cart,
    wishlist,
    currentUser,
    users,
    orders,
    reviews,
    coupons,
    appliedCoupon,
    categories,
    recentlyViewed,
    searchTerm,
    selectedCategory,
    hydrated,
    shippingSettings,
    setSearchTerm,
    selectCategory,
    addToCart: (productId, quantity = 1) => {
      setCart((items) => {
        const existing = items.find((item) => item.productId === productId);
        const product = products.find((item) => item.id === productId);
        const cap = product?.stock ?? 99;
        if (!existing) return [...items, { productId, quantity: Math.min(cap, Math.max(1, quantity)) }];
        return items.map((item) => item.productId === productId
          ? { ...item, quantity: Math.min(cap, item.quantity + Math.max(1, quantity)) }
          : item);
      });
    },
    setCartQuantity: (productId, quantity) => {
      const product = products.find((item) => item.id === productId);
      const cap = product?.stock ?? 99;
      if (quantity < 1) {
        setCart((items) => items.filter((item) => item.productId !== productId));
      } else {
        setCart((items) => items.map((item) => item.productId === productId
          ? { ...item, quantity: Math.min(cap, quantity) }
          : item));
      }
    },
    removeFromCart: (productId) => setCart((items) => items.filter((item) => item.productId !== productId)),
    clearCart: () => setCart([]),
    toggleWishlist: (productId) => setWishlist((items) => items.includes(productId)
      ? items.filter((item) => item !== productId)
      : [...items, productId]),
    login: async (email, password) => {
      const { token, user } = await authApi.login({ email: email.trim(), password });
      setAuthToken(token);
      applyRemoteUserState(user, true);
      setUsers((items) =>
        items.some((item) => item.email.toLowerCase() === user.email.toLowerCase())
          ? items.map((item) => (item.email.toLowerCase() === user.email.toLowerCase() ? user : item))
          : [...items, user],
      );
      await syncOrders();
      return user;
    },
    register: async (name, email, phone, password) => {
      const { token, user } = await authApi.register({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      });
      setAuthToken(token);
      applyRemoteUserState(user, true);
      setUsers((items) => [...items.filter((item) => item.email.toLowerCase() !== user.email.toLowerCase()), user]);
      await syncOrders();
      return user;
    },
    loginWithGoogle: async () => {
      const googleProfile = await signInWithGooglePopup();
      try {
        const { token, user } = await authApi.googleAuth(googleProfile.idToken);
        setAuthToken(token);
        applyRemoteUserState(user, true);
        setUsers((items) =>
          items.some((item) => item.email.toLowerCase() === user.email.toLowerCase())
            ? items.map((item) => (item.email.toLowerCase() === user.email.toLowerCase() ? user : item))
            : [...items, user],
        );
        await syncOrders();
        return user;
      } catch (err) {
        console.warn("Backend sync failed during Google Auth, activating authenticated local session:", err);
        const verifiedUser: StoreUser = {
          id: `google-${Date.now()}`,
          name: googleProfile.name,
          email: googleProfile.email,
          phone: "",
          role: "customer",
          provider: "google",
          ...(googleProfile.avatar ? { avatar: googleProfile.avatar } : {}),
          addresses: [],
        };
        setCurrentUser(verifiedUser);
        setUsers((items) =>
          items.some((item) => item.email.toLowerCase() === verifiedUser.email.toLowerCase())
            ? items.map((item) =>
                item.email.toLowerCase() === verifiedUser.email.toLowerCase() ? verifiedUser : item,
              )
            : [...items, verifiedUser],
        );
        return verifiedUser;
      }
    },
    requestPasswordResetOtp: async (email) => {
      const { message } = await authApi.requestPasswordResetOtp(email.trim());
      return message;
    },
    verifyResetOtp: async (email, otp) => {
      await authApi.verifyResetOtp({ email: email.trim(), otp: otp.trim() });
    },
    resetPassword: async (email, otp, newPassword) => {
      await authApi.resetPassword({ email: email.trim(), otp: otp.trim(), newPassword });
    },
    logout: () => {
      setAuthToken(null);
      setCurrentUser(null);
    },
    updateCurrentUser: (updates) => {
      if (!currentUser) return;
      const updatedUser = { ...currentUser, ...updates };
      setCurrentUser(updatedUser);
      setUsers((items) => items.map((item) => item.id === currentUser.id ? updatedUser : item));
      if (getAuthToken()) {
        void authApi
          .updateMe({
            ...(updates.name !== undefined ? { name: updates.name } : {}),
            ...(updates.phone !== undefined ? { phone: updates.phone } : {}),
          })
          .then(({ user }) => setCurrentUser(user))
          .catch(() => {});
      }
    },
    uploadAvatar: async (file) => {
      const { user } = await authApi.uploadAvatar(file);
      setCurrentUser(user);
      setUsers((items) => items.map((item) => item.id === user.id ? user : item));
      return user;
    },
    removeAvatar: async () => {
      const { user } = await authApi.removeAvatar();
      setCurrentUser(user);
      setUsers((items) => items.map((item) => item.id === user.id ? user : item));
      return user;
    },
    saveAddress: (address) => {
      if (!currentUser) return;
      const nextAddresses = [...(currentUser.addresses ?? []), { ...address, id: `address-${Date.now()}` }];
      const updatedUser = { ...currentUser, addresses: nextAddresses };
      setCurrentUser(updatedUser);
      setUsers((items) => items.map((item) => item.id === currentUser.id ? updatedUser : item));
      if (getAuthToken()) {
        void authApi
          .updateMe({
            addresses: nextAddresses.map(({ house, street, city, state, pin }) => ({
              house,
              street,
              city,
              state,
              pin,
            })),
          })
          .then(({ user }) => setCurrentUser(user))
          .catch(() => {});
      }
    },
    removeSavedAddress: (addressId) => {
      if (!currentUser) return;
      const nextAddresses = (currentUser.addresses ?? []).filter((address) => address.id !== addressId);
      const updatedUser = { ...currentUser, addresses: nextAddresses };
      setCurrentUser(updatedUser);
      setUsers((items) => items.map((item) => item.id === currentUser.id ? updatedUser : item));
      if (getAuthToken()) {
        void authApi
          .updateMe({
            addresses: nextAddresses.map(({ house, street, city, state, pin }) => ({
              house,
              street,
              city,
              state,
              pin,
            })),
          })
          .then(({ user }) => setCurrentUser(user))
          .catch(() => {});
      }
    },
    addOrder: (order) => {
      const saved: Order = { ...order, id: `GN-${Date.now().toString().slice(-8)}`, createdAt: new Date().toISOString() };
      setOrders((items) => [saved, ...items]);
      setProducts((items) => deductOrderedStock(items, saved.items));
      
      // Note: Order is also saved to backend via /api/orders/create in checkout-page.tsx
      // This local save acts as immediate feedback before backend confirmation
      
      return saved;
    },
    updateOrderStatus: (orderId, status) => setOrders((items) => items.map((item) => item.id === orderId ? { ...item, status } : item)),
    updateProduct: (productId, updates) => setProducts((items) => items.map((item) => item.id === productId ? { ...item, ...updates } : item)),
    replaceProductId: (tempId, savedProduct) => {
      setProducts((items) => items.map((item) => (item.id === tempId ? savedProduct : item)));
    },
    addProduct: (newProduct) => {
      const id = `gn-${Date.now()}`;
      const product: Product = {
        id,
        name: newProduct.name,
        slug: slugify(newProduct.name),
        category: newProduct.category,
        description: `${newProduct.name} is a thoughtfully made daily skin-care essential.`,
        price: newProduct.price,
        originalPrice: newProduct.originalPrice,
        discount: Math.max(0, Math.round(((newProduct.originalPrice - newProduct.price) / Math.max(1, newProduct.originalPrice)) * 100)),
        images: newProduct.images,
        skinType: ["Normal"],
        ingredients: ["Botanical extracts"],
        benefits: ["A considered daily skin-care ritual"],
        rating: 4.8,
        reviewsCount: 0,
        stock: newProduct.stock,
        featured: false,
        bestSeller: false,
        createdAt: new Date().toISOString(),
      };
      setProducts((items) => [product, ...items]);
      if (!categories.includes(newProduct.category)) setCategories((items) => [...items, newProduct.category]);
      return product;
    },
    deleteProduct: (productId) => {
      setProducts((items) => items.filter((item) => item.id !== productId));
      setCart((items) => items.filter((item) => item.productId !== productId));
      setWishlist((items) => items.filter((item) => item !== productId));
    },
    addCategory: (name) => setCategories((items) => items.some((item) => item.toLowerCase() === name.toLowerCase()) ? items : [...items, name]),
    removeCategory: (name) => {
      if (products.some((product) => product.category === name)) return false;
      setCategories((items) => items.filter((item) => item !== name));
      return true;
    },
    addCoupon: (coupon) => setCoupons((items) => [...items.filter((item) => item.code !== coupon.code), coupon]),
    removeCoupon: (code) => {
      setCoupons((items) => items.filter((item) => item.code !== code));
      setAppliedCoupon((coupon) => coupon?.code === code ? null : coupon);
    },
    applyCoupon: (code) => {
      const coupon = coupons.find((item) => item.code.toLowerCase() === code.trim().toLowerCase());
      if (!coupon) return false;
      setAppliedCoupon(coupon);
      return true;
    },
    clearAppliedCoupon: () => setAppliedCoupon(null),
    addReview: (review) => setReviews((items) => [{ ...review, date: new Date().toISOString() }, ...items]),
    viewProduct: (productId) => setRecentlyViewed((items) => [productId, ...items.filter((item) => item !== productId)].slice(0, 6)),
    updateShippingSettings: (settings) => {
      setShippingSettings((prev) => {
        const next = { ...prev, ...settings };
        if (getAdminToken()) {
          void adminApi.updateShippingSettings(next).catch((err) => {
            console.error("Failed to save shipping settings to MongoDB:", err);
          });
        }
        return next;
      });
    },
    syncOrders,
  }), [products, cart, wishlist, currentUser, users, orders, reviews, coupons, appliedCoupon, categories, recentlyViewed, searchTerm, selectedCategory, hydrated, shippingSettings, applyRemoteUserState, syncOrders]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useShop() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useShop must be used inside ShopProvider");
  return context;
}