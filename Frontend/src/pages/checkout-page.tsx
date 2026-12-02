import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  PackageCheck,
  Truck,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/store-ui";
import { useShop, type StoreAddress } from "@/components/shop-provider";
import { getAuthToken, orderApi } from "@/lib/api";
import { calculateCartTotals, formatPrice } from "@/lib/commerce";
import { openRazorpayCheckout } from "@/lib/razorpay";

type AddressFields = Omit<StoreAddress, "id">;
const emptyAddress: AddressFields = { house: "", street: "", city: "", state: "", pin: "" };

type PaymentMethod = "cod" | "razorpay";

export function CheckoutPage() {
  const {
    cart, products, currentUser,
    addOrder, clearCart,
    appliedCoupon, clearAppliedCoupon,
    saveAddress, hydrated,
    shippingSettings,
  } = useShop();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState<AddressFields>(emptyAddress);
  const [saveForLater, setSaveForLater] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("razorpay");
  const [paymentError, setPaymentError] = useState("");
  const [processing, setProcessing] = useState(false);

  /* Redirect to login if not authenticated */
  useEffect(() => {
    if (hydrated && !currentUser) {
      toast.error("Please login to checkout", {
        description: "You need to be logged in to place an order.",
      });
      void navigate({ to: "/login" });
    }
  }, [hydrated, currentUser, navigate]);

  /* Prefill from logged-in user */
  useEffect(() => {
    if (!currentUser) return;
    setName((v) => v || currentUser.name);
    setEmail((v) => v || currentUser.email);
    setPhone((v) => v || currentUser.phone);
    const saved = currentUser.addresses?.[0];
    if (saved) {
      setAddress((v) =>
        v.house
          ? v
          : { house: saved.house, street: saved.street, city: saved.city, state: saved.state, pin: saved.pin },
      );
    }
  }, [currentUser]);

  const lines = cart.flatMap((item) => {
    const product = products.find((p) => p.id === item.productId);
    return product ? [{ product, quantity: item.quantity }] : [];
  });

  const totals = calculateCartTotals(
    lines.map(({ product, quantity }) => ({
      price: product.price,
      quantity,
      deliveryCharge: product.deliveryCharge ?? 0,
    })),
    appliedCoupon?.percent ?? 0,
    shippingSettings,
  );
  const stockAvailable = lines.every(({ product, quantity }) => product.stock >= quantity);

  function updateAddress(field: keyof AddressFields, value: string) {
    setAddress((cur) => ({ ...cur, [field]: value }));
  }

  function validateForm(): string | null {
    if (!name.trim()) return "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return "Please enter a valid email address.";
    if (!/^\d{10}$/.test(phone.trim())) return "Phone number must be exactly 10 digits.";
    if (!address.house.trim()) return "Please enter your house/flat number.";
    if (!address.street.trim()) return "Please enter your street address.";
    if (!address.city.trim()) return "Please enter your city.";
    if (!address.state.trim()) return "Please enter your state.";
    if (!/^\d{6}$/.test(address.pin.trim())) return "PIN code must be exactly 6 digits.";
    return null;
  }

  async function finaliseOrder(razorpayPaymentId?: string) {
    console.log("=== finaliseOrder called ===");
    console.log("Payment ID:", razorpayPaymentId);
    
    // Reset processing state to allow navigation
    setProcessing(false);
    
    const savedOrder = addOrder({
      customer: { name: name.trim(), email: email.trim(), phone: phone.trim() },
      address: { ...address },
      items: lines.map(({ product, quantity }) => ({
        productId: product.id,
        name: product.name,
        image: product.images[0] ?? "",
        price: product.price,
        quantity,
      })),
      subtotal: totals.subtotal,
      discount: totals.discount,
      shipping: totals.shipping,
      total: totals.total,
      status: razorpayPaymentId ? "Confirmed" : "Pending",
      paymentMethod: razorpayPaymentId ? "Online payment" : "Cash on delivery",
    });

    console.log("Order created locally:", savedOrder.id);

    // Persist all orders (Online payment & Cash on delivery) to backend for cross-device sync
    if (getAuthToken()) {
      try {
        console.log("Syncing order to backend...");
        const data = await orderApi.createOrder({
          orderId: savedOrder.id,
          customer: { name: name.trim(), email: email.trim(), phone: phone.trim() },
          address: { ...address },
          items: lines.map(({ product, quantity }) => ({
            productId: product.id,
            name: product.name,
            image: product.images[0] ?? "",
            price: product.price,
            quantity,
          })),
          subtotal: totals.subtotal,
          discount: totals.discount,
          shipping: totals.shipping,
          total: totals.total,
          status: savedOrder.status,
          paymentMethod: savedOrder.paymentMethod,
          ...(razorpayPaymentId ? { paymentId: razorpayPaymentId } : {}),
          createdAt: savedOrder.createdAt,
        });

        console.log("Order synced to backend successfully");
        
        if (data.pdfBase64) {
          localStorage.setItem(`invoice_pdf_${savedOrder.id}`, data.pdfBase64);
          console.log("Invoice PDF saved to localStorage");
        }
        if (razorpayPaymentId) {
          toast.success("Invoice sent!", { description: "Check your email for the invoice." });
        }
      } catch (error) {
        console.error("Failed to sync order to backend:", error);
        // Don't block order completion if backend sync fails temporarily
        // Order is still saved locally and will sync later
        if (razorpayPaymentId) {
          toast.warning("Order placed but invoice delayed", {
            description: "Your order is confirmed. Invoice will be sent shortly.",
          });
        }
      }
    }

    if (saveForLater && currentUser) saveAddress(address);
    clearCart();
    clearAppliedCoupon();

    toast.success("Order placed!", {
      description: `Order ${savedOrder.id} is confirmed. ${razorpayPaymentId ? "Payment received ✓" : "Pay on delivery."}`,
      duration: 6000,
    });

    console.log("Navigating to order confirmation...");
    
    // Use setTimeout to ensure navigation happens after all state updates
    setTimeout(() => {
      void navigate({ to: "/order-confirmation" });
    }, 100);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPaymentError("");

    const validationError = validateForm();
    if (validationError) { setPaymentError(validationError); return; }
    if (!stockAvailable) { setPaymentError("Some items in your cart exceed available stock."); return; }

    if (paymentMethod === "cod") {
      finaliseOrder();
      return;
    }

    /* ── Razorpay online payment ── */
    setProcessing(true);
    try {
      await openRazorpayCheckout({
        amountINR: totals.total,
        receipt: `gn_${Date.now()}`,
        customerName: name.trim(),
        customerEmail: email.trim(),
        customerPhone: phone.trim(),
        description: `GlowNest order — ${lines.length} item${lines.length > 1 ? "s" : ""}`,
        onSuccess: ({ paymentId }) => {
          console.log("Payment successful, calling finaliseOrder...");
          // Ensure processing is false before finalizing
          setProcessing(false);
          finaliseOrder(paymentId);
        },
        onFailure: (error) => {
          console.error("Payment failed:", error);
          setProcessing(false); // Reset processing on failure
          if (error !== "Payment was cancelled.") {
            setPaymentError(error);
            toast.error("Payment failed", { description: error });
          } else {
            toast.info("Payment cancelled");
          }
        },
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not open payment window.";
      setPaymentError(msg);
      toast.error("Payment error", { description: msg });
      setProcessing(false);
    }
  }

  /* ── Loading / empty states ── */
  if (!hydrated) {
    return (
      <div className="store-container py-12" aria-busy="true">
        <div className="h-9 w-48 animate-pulse rounded-lg bg-muted" />
        <div className="mt-8 h-72 animate-pulse rounded-2xl bg-muted" />
      </div>
    );
  }
  if (lines.length === 0) {
    return (
      <div className="store-container py-10 md:py-14">
        <EmptyState
          icon={<PackageCheck />}
          title="Your cart is empty"
          copy="Add items to your cart before checking out."
          action={<Button asChild><Link to="/shop">Browse skincare <ArrowRight /></Link></Button>}
        />
      </div>
    );
  }

  return (
    <div className="store-container py-10 md:py-14">
      {/* Header */}
      <div className="mb-8 border-b border-border pb-7 animate-fade-up">
        <span className="eyebrow"><Lock className="size-3.5" />Secure checkout</span>
        <h1 className="store-heading mt-3">Complete your order</h1>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        {/* ── Left column ── */}
        <div className="space-y-6">

          {/* Contact details */}
          <section className="animate-fade-up rounded-2xl border border-border bg-card p-6">
            <h2 className="mb-4 flex items-center gap-2 font-display text-2xl">
              <User className="size-5 text-primary" /> Your details
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-xs font-medium text-muted-foreground">
                Full name *
                <Input required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ananya Sharma" className="text-sm" />
              </label>
              <label className="grid gap-1.5 text-xs font-medium text-muted-foreground">
                Email address *
                <Input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="text-sm" />
              </label>
              <label className="grid gap-1.5 text-xs font-medium text-muted-foreground sm:col-span-2">
                Phone number * (10 digits)
                <Input required type="tel" autoComplete="tel" maxLength={10} value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} placeholder="9876543210" className="text-sm" />
              </label>
            </div>
          </section>

          {/* Delivery address */}
          <section className="animate-fade-up rounded-2xl border border-border bg-card p-6" style={{ animationDelay: "60ms" }}>
            <h2 className="mb-4 flex items-center gap-2 font-display text-2xl">
              <MapPin className="size-5 text-primary" /> Delivery address
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-xs font-medium text-muted-foreground">
                House / flat *
                <Input required autoComplete="address-line1" value={address.house} onChange={(e) => updateAddress("house", e.target.value)} placeholder="12B, Sunrise Apartments" className="text-sm" />
              </label>
              <label className="grid gap-1.5 text-xs font-medium text-muted-foreground">
                Street *
                <Input required autoComplete="address-line2" value={address.street} onChange={(e) => updateAddress("street", e.target.value)} placeholder="MG Road" className="text-sm" />
              </label>
              <label className="grid gap-1.5 text-xs font-medium text-muted-foreground">
                City *
                <Input required autoComplete="address-level2" value={address.city} onChange={(e) => updateAddress("city", e.target.value)} placeholder="Mumbai" className="text-sm" />
              </label>
              <label className="grid gap-1.5 text-xs font-medium text-muted-foreground">
                State *
                <Input required autoComplete="address-level1" value={address.state} onChange={(e) => updateAddress("state", e.target.value)} placeholder="Maharashtra" className="text-sm" />
              </label>
              <label className="grid gap-1.5 text-xs font-medium text-muted-foreground">
                PIN code * (6 digits)
                <Input required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="postal-code" value={address.pin} onChange={(e) => updateAddress("pin", e.target.value.replace(/\D/g, ""))} placeholder="400001" className="text-sm" />
              </label>
            </div>
            {currentUser && (
              <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={saveForLater}
                  onChange={(e) => setSaveForLater(e.target.checked)}
                  className="size-3.5 accent-primary"
                />
                Save this address to my account
              </label>
            )}
          </section>

          {/* Payment method */}
          <section className="animate-fade-up rounded-2xl border border-border bg-card p-6" style={{ animationDelay: "120ms" }}>
            <h2 className="mb-4 flex items-center gap-2 font-display text-2xl">
              <CreditCard className="size-5 text-primary" /> Payment method
            </h2>
            <div className="grid gap-3 grid-cols-1 sm:grid-cols-2">
              {/* Razorpay */}
              <button
                type="button"
                onClick={() => setPaymentMethod("razorpay")}
                className={`flex items-center gap-3 rounded-xl border-2 p-4 text-left transition-all duration-200 ${
                  paymentMethod === "razorpay"
                    ? "border-primary bg-primary/5 shadow-sm"
                    : "border-border hover:border-primary/40"
                }`}
              >
                <div className={`flex size-9 items-center justify-center rounded-lg ${paymentMethod === "razorpay" ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
                  <CreditCard className="size-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Pay online</p>
                  <p className="text-[11px] text-muted-foreground">Cards, UPI, Net banking</p>
                </div>
                {paymentMethod === "razorpay" && (
                  <CheckCircle2 className="ml-auto size-4 shrink-0 text-primary" />
                )}
              </button>

              {/* COD */}
              <button
                type="button"
                onClick={() => setPaymentMethod("cod")}
                className={`flex items-center gap-3 rounded-xl border-2 p-4 text-left transition-all duration-200 ${
                  paymentMethod === "cod"
                    ? "border-primary bg-primary/5 shadow-sm"
                    : "border-border hover:border-primary/40"
                }`}
              >
                <div className={`flex size-9 items-center justify-center rounded-lg ${paymentMethod === "cod" ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
                  <Truck className="size-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Cash on delivery</p>
                  <p className="text-[11px] text-muted-foreground">Pay when it arrives</p>
                </div>
                {paymentMethod === "cod" && (
                  <CheckCircle2 className="ml-auto size-4 shrink-0 text-primary" />
                )}
              </button>
            </div>

            {paymentMethod === "razorpay" && (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-secondary/60 px-3 py-2.5 text-xs text-muted-foreground">
                <Lock className="size-3.5 shrink-0 text-primary" />
                Payments are secured by Razorpay. We never store your card details.
              </div>
            )}
          </section>
        </div>

        {/* ── Right column: order summary ── */}
        <aside className="animate-fade-up space-y-4 self-start lg:sticky lg:top-28" style={{ animationDelay: "80ms" }}>
          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="font-display text-2xl font-semibold">Your order</h2>

            {/* Items */}
            <div className="mt-4 space-y-3">
              {lines.map(({ product, quantity }) => (
                <div key={product.id} className="flex items-center gap-3">
                  <div className="size-12 shrink-0 overflow-hidden rounded-lg bg-secondary">
                    <img src={product.images[0]} alt={product.name} className="size-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium">{product.name}</p>
                    <p className="text-[11px] text-muted-foreground">Qty {quantity}</p>
                  </div>
                  <span className="shrink-0 text-xs font-semibold">{formatPrice(product.price * quantity)}</span>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="mt-5 grid gap-2.5 border-t border-border pt-4 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span><span>{formatPrice(totals.subtotal)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-primary">
                  <span>Discount {appliedCoupon && `(${appliedCoupon.code})`}</span>
                  <span>−{formatPrice(totals.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted-foreground">
                <span>Delivery</span>
                <span className={totals.shipping === 0 ? "text-primary font-medium" : ""}>
                  {totals.shipping > 0 ? formatPrice(totals.shipping) : "Free"}
                </span>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base font-bold">
                <span>Total</span><span>{formatPrice(totals.total)}</span>
              </div>
            </div>
          </div>

          {/* Error */}
          {paymentError && (
            <div
              role="alert"
              className="animate-scale-in rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
            >
              {paymentError}
            </div>
          )}

          {/* Stock warning */}
          {!stockAvailable && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              Some items exceed available stock. Please update your cart.
            </div>
          )}

          {/* Submit */}
          <Button
            type="submit"
            size="lg"
            disabled={processing || !stockAvailable}
            className="w-full gap-2 shadow-lg shadow-primary/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-60"
          >
            {processing ? (
              <><Loader2 className="size-4 animate-spin" /> Opening payment…</>
            ) : paymentMethod === "razorpay" ? (
              <><Lock className="size-4" /> Pay {formatPrice(totals.total)}</>
            ) : (
              <>Place order <ArrowRight className="size-4" /></>
            )}
          </Button>

          <p className="text-center text-[11px] text-muted-foreground">
            By placing your order you agree to our terms of service.
          </p>
        </aside>
      </form>
    </div>
  );
}
