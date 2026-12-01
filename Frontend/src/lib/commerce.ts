export type CartLineForTotals = { price: number; quantity: number; deliveryCharge?: number };

export type CartTotals = {
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
};

export type ShippingSettings = {
  enabled: boolean; // Whether to charge shipping at all
  freeShippingThreshold: number; // Free shipping above this amount (0 = always free)
  standardFee: number; // Standard shipping fee
};

// Default shipping settings (can be overridden from localStorage)
export const DEFAULT_SHIPPING_SETTINGS: ShippingSettings = {
  enabled: false, // Set to false for free shipping by default
  freeShippingThreshold: 1499,
  standardFee: 99,
};

export function calculateCartTotals(
  lines: CartLineForTotals[], 
  couponPercent = 0,
  shippingSettings: ShippingSettings = DEFAULT_SHIPPING_SETTINGS
): CartTotals {
  const subtotal = lines.reduce((sum, line) => sum + line.price * Math.max(0, line.quantity), 0);
  const normalizedPercent = Math.min(100, Math.max(0, couponPercent));
  const discount = Math.round((subtotal * normalizedPercent) / 100);
  
  // Calculate shipping: per-product custom delivery charge takes priority if set, otherwise store-wide rule
  let shipping = 0;
  if (subtotal > 0) {
    const productDelivery = Math.max(0, ...lines.map((line) => Math.max(0, line.deliveryCharge ?? 0)));
    if (productDelivery > 0) {
      shipping = productDelivery;
    } else if (shippingSettings.enabled) {
      // If free shipping threshold is 0, always free shipping
      if (shippingSettings.freeShippingThreshold === 0) {
        shipping = 0;
      } else if (subtotal < shippingSettings.freeShippingThreshold) {
        shipping = shippingSettings.standardFee;
      }
    }
  }

  return { subtotal, discount, shipping, total: Math.max(0, subtotal - discount + shipping) };
}

export function deductOrderedStock<T extends { id: string; stock: number }>(
  products: T[],
  items: Array<{ productId: string; quantity: number }>,
): T[] {
  return products.map((product) => {
    const orderedQuantity = items
      .filter((item) => item.productId === product.id)
      .reduce((sum, item) => sum + Math.max(0, item.quantity), 0);
    return orderedQuantity > 0
      ? { ...product, stock: Math.max(0, product.stock - orderedQuantity) }
      : product;
  });
}

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function slugify(value: string): string {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}