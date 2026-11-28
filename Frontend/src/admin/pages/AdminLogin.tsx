import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, Eye, EyeOff, KeyRound, LogIn, ShieldCheck } from "lucide-react";
import { useAdminAuth } from "@/admin/context/AdminAuthContext";
import { signInWithGooglePopup } from "@/lib/firebase";

type Step = "google" | "key";

export function AdminLoginPage() {
  const { login, isAuthenticated } = useAdminAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>("google");
  const [googleProfile, setGoogleProfile] = useState<{ idToken: string; name: string; email: string; avatar?: string } | null>(null);
  const [accessKey, setAccessKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) void navigate({ to: "/admin" });
  }, [isAuthenticated, navigate]);

  // ── Step 1: Google sign-in ───────────────────────────────────────────────
  async function handleGoogleSignIn() {
    setError("");
    setLoading(true);
    try {
      const profile = await signInWithGooglePopup();
      setGoogleProfile(profile);
      setStep("key");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // ── Step 2: Submit access key ────────────────────────────────────────────
  async function handleKeySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!accessKey.trim()) {
      setError("Admin access key is required.");
      return;
    }
    if (!googleProfile) {
      setError("Google verification expired. Please start over.");
      setStep("google");
      return;
    }

    setLoading(true);
    try {
      await login(googleProfile.idToken, accessKey.trim());
      void navigate({ to: "/admin" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
    } finally {
      setLoading(false);
    }
  }

  function resetToGoogle() {
    setStep("google");
    setGoogleProfile(null);
    setAccessKey("");
    setError("");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAF7F2] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#E6DFD3] bg-white p-8 shadow-[0_12px_36px_rgba(37,76,58,0.08)]">

        {/* Header */}
        <div className="text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[#254C3A] text-[#FAF7F2]">
            <ShieldCheck className="size-6" />
          </div>
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#647167]">
            GlowNest Operations
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#254C3A]">
            Admin Console
          </h1>
          <p className="mt-1 text-xs text-[#647167]">
            Two-step verification required to access the admin panel.
          </p>
        </div>

        {/* Step indicators */}
        <div className="mt-6 flex items-center gap-3">
          <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${step === "google" ? "bg-[#254C3A] text-white" : "bg-[#D6EDE3] text-[#254C3A]"}`}>
            {googleProfile ? <CheckCircle2 className="size-4" /> : "1"}
          </div>
          <span className="text-xs font-medium text-[#465349]">Verify with Google</span>
          <div className="h-px flex-1 bg-[#E6DFD3]" />
          <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${step === "key" ? "bg-[#254C3A] text-white" : "bg-[#E6DFD3] text-[#8A9E8F]"}`}>
            2
          </div>
          <span className={`text-xs font-medium ${step === "key" ? "text-[#465349]" : "text-[#9EB0A0]"}`}>Enter access key</span>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-4 rounded-xl border border-[#EDC8C3] bg-[#FDF2F1] px-3.5 py-2.5 text-xs text-[#B94A40]">
            {error}
          </div>
        )}

        {/* ── Step 1: Google ── */}
        {step === "google" && (
          <div className="mt-6 space-y-4">
            <p className="text-xs text-[#647167]">
              Sign in with the Google account registered as admin. This confirms your identity.
            </p>
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="inline-flex h-11 w-full items-center justify-center gap-3 rounded-xl border border-[#E2D9CB] bg-white text-sm font-medium text-[#1E3B2D] shadow-sm transition-colors hover:bg-[#FAF7F2] disabled:opacity-60"
            >
              {/* Google G logo */}
              <svg className="size-5" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              {loading ? "Opening Google..." : "Continue with Google"}
            </button>
          </div>
        )}

        {/* ── Step 2: Access key ── */}
        {step === "key" && googleProfile && (
          <form onSubmit={handleKeySubmit} className="mt-6 space-y-4">
            {/* Verified Google account pill */}
            <div className="flex items-center gap-3 rounded-xl border border-[#D6EDE3] bg-[#F0F9F4] px-3.5 py-2.5">
              {googleProfile.avatar ? (
                <img src={googleProfile.avatar} alt={googleProfile.name} className="size-8 rounded-full object-cover" />
              ) : (
                <div className="flex size-8 items-center justify-center rounded-full bg-[#254C3A] text-xs font-bold text-white">
                  {googleProfile.name.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-[#1E3B2D]">{googleProfile.name}</p>
                <p className="truncate text-[11px] text-[#647167]">{googleProfile.email}</p>
              </div>
              <CheckCircle2 className="size-4 shrink-0 text-[#2E7D52]" />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#465349]">
                Admin Access Key
              </label>
              <p className="mb-2 text-[11px] text-[#647167]">
                Enter the secret key set in <code className="rounded bg-[#F1E9DE] px-1 py-0.5">ADMIN_ACCESS_KEY</code> in your server <code className="rounded bg-[#F1E9DE] px-1 py-0.5">.env</code>.
              </p>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#6F7C72]" />
                <input
                  type={showKey ? "text" : "password"}
                  value={accessKey}
                  onChange={(e) => setAccessKey(e.target.value)}
                  placeholder="Enter admin access key"
                  autoFocus
                  className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] pl-9 pr-10 text-xs focus:border-[#254C3A] focus:outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowKey((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6F7C72] hover:text-[#254C3A]"
                  aria-label={showKey ? "Hide key" : "Show key"}
                >
                  {showKey ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#254C3A] text-xs font-semibold text-[#FAF7F2] transition-colors hover:bg-[#1C3B2D] disabled:opacity-60"
            >
              {loading ? "Verifying..." : "Enter Admin Dashboard"}
              <ArrowRight className="size-4" />
            </button>

            <button
              type="button"
              onClick={resetToGoogle}
              className="w-full text-center text-[11px] text-[#647167] hover:text-[#254C3A] hover:underline"
            >
              <LogIn className="mr-1 inline size-3" />
              Use a different Google account
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link to="/" className="text-xs font-medium text-[#647167] hover:text-[#254C3A] hover:underline">
            ← Back to GlowNest Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
