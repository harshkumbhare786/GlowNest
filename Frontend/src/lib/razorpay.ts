/**
 * Razorpay integration utility.
 *
 * Flow:
 *  1. Backend creates a Razorpay order  → POST /api/payment/create-order
 *  2. Frontend opens the Razorpay popup with that order id
 *  3. User pays → Razorpay calls onSuccess with { razorpay_payment_id, razorpay_order_id, razorpay_signature }
 *  4. Backend verifies the signature   → POST /api/payment/verify
 *  5. Frontend places the GlowNest order and navigates to confirmation
 */

import { getAuthToken } from "@/lib/api";

const API_BASE = (import.meta.env["VITE_API_URL"] || "http://localhost:5000").replace(/\/$/, "");

export type RazorpaySuccessPayload = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

export type CreateOrderResponse = {
  orderId: string;
  amount: number;    // in paise
  currency: string;
  keyId: string;
};

/** Dynamically loads the Razorpay checkout.js script (only once). */
function loadRazorpayScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") return reject(new Error("Not a browser environment."));
    if ((window as Window & { Razorpay?: unknown }).Razorpay) return resolve(); // already loaded

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Razorpay checkout script."));
    document.head.appendChild(script);
  });
}

async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const token = getAuthToken();
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  const data = (await res.json()) as { message?: string } & T;
  if (!res.ok) throw new Error((data as { message?: string }).message || `Request failed (${res.status})`);
  return data;
}

/** Step 1 — Ask backend to create a Razorpay order. */
export async function createRazorpayOrder(amountINR: number, receipt: string): Promise<CreateOrderResponse> {
  return apiPost<CreateOrderResponse>("/api/payment/create-order", {
    amount: amountINR,
    receipt,
  });
}

/** Step 4 — Ask backend to verify the payment signature. */
export async function verifyRazorpayPayment(payload: RazorpaySuccessPayload): Promise<{ verified: boolean; paymentId: string }> {
  return apiPost<{ verified: boolean; paymentId: string }>("/api/payment/verify", payload);
}

export type OpenRazorpayOptions = {
  amountINR: number;
  receipt: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  description?: string;
  onSuccess: (payload: RazorpaySuccessPayload & { paymentId: string }) => void;
  onFailure: (error: string) => void;
};

/**
 * Full Razorpay flow — creates order on backend, opens popup, verifies on success.
 */
export async function openRazorpayCheckout(opts: OpenRazorpayOptions): Promise<void> {
  // Load SDK
  await loadRazorpayScript();

  // Create backend order
  const order = await createRazorpayOrder(opts.amountINR, opts.receipt);

  const keyId = order.keyId || import.meta.env["VITE_RAZORPAY_KEY_ID"] || "";

  return new Promise((resolve) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rzp = new (window as any).Razorpay({
      key: keyId,
      amount: order.amount,
      currency: order.currency,
      name: "GlowNest",
      description: opts.description || "GlowNest Skincare Order",
      image: "", // optional logo URL
      order_id: order.orderId,
      prefill: {
        name: opts.customerName,
        email: opts.customerEmail,
        contact: opts.customerPhone,
      },
      theme: {
        color: "#254C3A", // GlowNest primary green
      },
      handler: async (response: RazorpaySuccessPayload) => {
        try {
          console.log("Payment successful! Closing modal...");
          
          // Close modal using multiple methods for reliability
          if (rzp && typeof rzp.close === 'function') {
            rzp.close();
          }
          
          // Force remove any Razorpay overlays from DOM
          setTimeout(() => {
            const overlays = document.querySelectorAll('.razorpay-container, [class*="razorpay"]');
            overlays.forEach(el => {
              if (el.parentNode) {
                el.parentNode.removeChild(el);
              }
            });
            // Re-enable body scroll
            document.body.style.overflow = '';
          }, 100);
          
          const verified = await verifyRazorpayPayment(response);
          if (verified.verified) {
            console.log("Payment verified, navigating...");
            // Add delay to ensure modal is fully closed and DOM is clean
            setTimeout(() => {
              opts.onSuccess({ ...response, paymentId: verified.paymentId });
            }, 400);
          } else {
            opts.onFailure("Payment could not be verified. Please contact support.");
          }
        } catch (err) {
          console.error("Payment verification error:", err);
          opts.onFailure(err instanceof Error ? err.message : "Payment verification failed.");
        }
        resolve();
      },
      modal: {
        ondismiss: () => {
          opts.onFailure("Payment was cancelled.");
          resolve();
        },
      },
    });

    rzp.on("payment.failed", (response: { error: { description: string } }) => {
      opts.onFailure(response.error?.description || "Payment failed. Please try again.");
      resolve();
    });

    rzp.open();
  });
}
