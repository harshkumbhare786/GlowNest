export type CartLineForTotals = { price: number; quantity: number };

export type CartTotals = {
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
};

export const FREE_SHIPPING_THRESHOLD = 1499;
export const STANDARD_SHIPPING_FEE = 99;

export function calculateCartTotals(lines: CartLineForTotals[], couponPercent = 0): CartTotals {
  const subtotal = lines.reduce((sum, line) => sum + line.price * Math.max(0, line.quantity), 0);
  const normalizedPercent = Math.min(100, Math.max(0, couponPercent));
  const discount = Math.round((subtotal * normalizedPercent) / 100);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;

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