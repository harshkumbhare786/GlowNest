import { describe, expect, it } from "vitest";
import { calculateCartTotals, deductOrderedStock } from "@/lib/commerce";

describe("cart totals", () => {
  it("applies a 10% coupon and waives shipping at the free-shipping threshold", () => {
    expect(calculateCartTotals([{ price: 799, quantity: 2 }], 10)).toEqual({
      subtotal: 1598,
      discount: 160,
      shipping: 0,
      total: 1438,
    });
  });

  it("adds the standard delivery charge below the free-shipping threshold", () => {
    expect(calculateCartTotals([{ price: 699, quantity: 1 }])).toEqual({
      subtotal: 699,
      discount: 0,
      shipping: 99,
      total: 798,
    });
  });

  it("deducts ordered units from stock without allowing negative inventory", () => {
    expect(deductOrderedStock(
      [{ id: "serum", stock: 3 }, { id: "cream", stock: 1 }],
      [{ productId: "serum", quantity: 2 }, { productId: "cream", quantity: 4 }],
    )).toEqual([{ id: "serum", stock: 1 }, { id: "cream", stock: 0 }]);
  });
});