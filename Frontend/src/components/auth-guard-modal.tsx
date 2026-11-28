/**
 * AuthGuardModal
 * Shows a beautiful "sign in to continue" modal when a guest tries to
 * add to cart, wishlist, or buy now. Renders nothing when user is logged in.
 */
import { LogIn, ShieldCheck, ShoppingCart, X } from "lucide-react";
import { Link } from "@tanstack/react-router";

type Props = {
  open: boolean;
  onClose: () => void;
  /** What the user was trying to do — shown in the subtitle */
  action?: "cart" | "wishlist" | "checkout";
};

const ACTION_COPY = {
  cart: "add items to your cart",
  wishlist: "save items to your wishlist",
  checkout: "complete your purchase",
};

export function AuthGuardModal({ open, onClose, action = "cart" }: Props) {
  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Sign in required"
        className="fixed left-1/2 top-1/2 z-50 w-full max-w-sm -translate-x-1/2 -translate-y-1/2 animate-scale-in rounded-3xl border border-border bg-background p-8 shadow-2xl"
      >
        {/* Close */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 flex size-7 items-center justify-center rounded-full border border-border text-muted-foreground transition-all duration-200 hover:bg-secondary hover:text-foreground"
        >
          <X className="size-3.5" />
        </button>

        {/* Icon */}
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <ShoppingCart className="size-6" />
        </div>

        {/* Copy */}
        <div className="mt-5 text-center">
          <h2 className="font-display text-2xl font-semibold text-foreground">
            Sign in to continue
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            You need an account to {ACTION_COPY[action]}. It only takes a moment.
          </p>
        </div>

        {/* Benefits */}
        <ul className="mt-5 space-y-2 rounded-2xl bg-secondary/60 p-4 text-xs text-muted-foreground">
          {[
            "Save your wishlist across devices",
            "Track your orders in one place",
            "Faster checkout every time",
          ].map((item) => (
            <li key={item} className="flex items-center gap-2">
              <ShieldCheck className="size-3.5 shrink-0 text-primary" />
              {item}
            </li>
          ))}
        </ul>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-3">
          <Link
            to="/login"
            onClick={onClose}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/30"
          >
            <LogIn className="size-4" /> Sign in to your account
          </Link>
          <Link
            to="/register"
            onClick={onClose}
            className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-border bg-background text-sm font-medium text-foreground transition-all duration-200 hover:border-primary/40 hover:bg-primary/5 hover:-translate-y-0.5"
          >
            Create a free account
          </Link>
        </div>

        <p className="mt-4 text-center text-[11px] text-muted-foreground">
          Already have an account?{" "}
          <Link to="/login" onClick={onClose} className="font-medium text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </>
  );
}
