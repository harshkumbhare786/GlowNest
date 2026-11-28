import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Loader2,
  LogOut,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import heroImage from "@/assets/glownest-hero.jpg";
import { useShop } from "@/components/shop-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  getPasswordChecks,
  validateSignIn,
  validateSignUp,
  type SignInFieldErrors,
  type SignUpFieldErrors,
} from "@/lib/auth-validation";

type AuthMode = "signin" | "signup";

const MEMBER_PERKS = [
  "Save delivery addresses for faster checkout",
  "Track your GlowNest orders from dispatch to doorstep",
  "Keep your skincare wishlist synced across sessions",
];

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function FieldError({ message }: { message?: string | undefined }) {
  if (!message) return null;
  return <span className="text-[11px] font-normal text-destructive">{message}</span>;
}

function PasswordInput({
  id,
  value,
  onChange,
  placeholder = "Enter your password",
  autoComplete,
  disabled,
  hasError,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  disabled?: boolean;
  hasError?: boolean;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Input
        id={id}
        type={visible ? "text" : "password"}
        disabled={disabled}
        autoComplete={autoComplete}
        aria-invalid={hasError || undefined}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={`pr-10 ${hasError ? "border-destructive focus-visible:ring-destructive" : ""}`}
      />
      <button
        type="button"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground transition-colors hover:text-foreground"
      >
        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

export function AuthPage({ initialMode = "signin" }: { initialMode?: AuthMode }) {
  const { currentUser, hydrated, login, register, loginWithGoogle, logout } = useShop();
  const navigate = useNavigate();

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // Sign-in state
  const [signInEmail, setSignInEmail] = useState("");
  const [signInPassword, setSignInPassword] = useState("");
  const [signInErrors, setSignInErrors] = useState<SignInFieldErrors>({});

  // Sign-up state
  const [signUpName, setSignUpName] = useState("");
  const [signUpEmail, setSignUpEmail] = useState("");
  const [signUpPhone, setSignUpPhone] = useState("");
  const [signUpPassword, setSignUpPassword] = useState("");
  const [signUpConfirm, setSignUpConfirm] = useState("");
  const [signUpErrors, setSignUpErrors] = useState<SignUpFieldErrors>({});

  const busy = isSubmitting || isGoogleLoading;
  const passwordChecks = getPasswordChecks(signUpPassword);

  function handleModeChange(nextMode: string) {
    if (busy) return;
    setError("");
    setSignInErrors({});
    setSignUpErrors({});
    setMode(nextMode === "signup" ? "signup" : "signin");
  }

  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const fieldErrors = validateSignIn(signInEmail, signInPassword);
    setSignInErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const user = await login(signInEmail, signInPassword);
      toast.success(`Welcome back, ${user.name}.`);
      void navigate({ to: "/account" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSignUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const fieldErrors = validateSignUp({
      name: signUpName,
      email: signUpEmail,
      phone: signUpPhone,
      password: signUpPassword,
      confirmPassword: signUpConfirm,
    });
    setSignUpErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const user = await register(signUpName, signUpEmail, signUpPhone, signUpPassword);
      toast.success(`Welcome to GlowNest, ${user.name}.`);
      void navigate({ to: "/account" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create your account.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleAuth() {
    setError("");
    setIsGoogleLoading(true);
    try {
      const user = await loginWithGoogle();
      toast.success(
        mode === "signin"
          ? `Signed in with Google as ${user.name}.`
          : `Account ready — welcome, ${user.name}.`,
      );
      void navigate({ to: "/account" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google authentication failed.");
    } finally {
      setIsGoogleLoading(false);
    }
  }

  if (!hydrated) {
    return (
      <div className="store-container py-12" aria-busy="true">
        <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-2">
          <div className="h-96 animate-pulse rounded-xl bg-muted" />
          <div className="h-96 animate-pulse rounded-xl bg-muted" />
        </div>
      </div>
    );
  }

  if (currentUser) {
    return (
      <div className="store-container py-12 md:py-16">
        <div className="mx-auto max-w-lg rounded-xl border border-border bg-card p-8 text-center shadow-xs">
          <span className="eyebrow justify-center">
            <Sparkles className="size-3.5" />
            Signed in
          </span>
          <h1 className="font-display mt-3 text-4xl text-ink">Hello, {currentUser.name}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            You are signed in as <span className="font-medium text-foreground">{currentUser.email}</span>
            {currentUser.provider === "google" ? " via Google" : ""}.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link to="/account">
                Go to my account <ArrowRight />
              </Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                logout();
                toast.success("You have been signed out.");
              }}
            >
              <LogOut /> Sign out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="store-container py-10 md:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-2xl border border-border bg-card shadow-sm lg:grid-cols-[1.02fr_0.98fr]">
        {/* Editorial skincare panel */}
        <aside className="relative hidden flex-col justify-between bg-sage/60 p-10 lg:flex">
          <div>
            <span className="eyebrow">
              <Sparkles className="size-3.5" />
              GlowNest Member Club
            </span>
            <h1 className="store-heading mt-4">
              {mode === "signin" ? "Welcome back to your ritual." : "Begin your GlowNest ritual."}
            </h1>
            <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">
              Thoughtful botanical formulations, saved preferences, and effortless reorders — all in one calm space.
            </p>

            <ul className="mt-7 grid gap-3 text-sm text-foreground">
              {MEMBER_PERKS.map((perk) => (
                <li key={perk} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Check className="size-3.5" />
                  </span>
                  <span>{perk}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 overflow-hidden rounded-xl border border-border/80 bg-background">
            <img
              src={heroImage}
              alt="GlowNest botanical skincare collection"
              className="h-48 w-full object-cover"
            />
            <div className="flex items-center justify-between px-4 py-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5 font-medium text-foreground">
                <ShieldCheck className="size-4 text-primary" />
                Dermatologist tested
              </span>
              <span>Complimentary delivery over ₹1,499</span>
            </div>
          </div>
        </aside>

        {/* Auth form panel */}
        <div className="p-6 sm:p-10">
          <div className="mb-6 lg:hidden">
            <span className="eyebrow">
              <Sparkles className="size-3.5" />
              GlowNest
            </span>
            <h1 className="font-display mt-2 text-4xl text-ink">
              {mode === "signin" ? "Welcome back" : "Create your account"}
            </h1>
          </div>

          <Tabs value={mode} onValueChange={handleModeChange} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="signin" disabled={busy}>
                Sign in
              </TabsTrigger>
              <TabsTrigger value="signup" disabled={busy}>
                Create account
              </TabsTrigger>
            </TabsList>

            <div className="mt-6">
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                className="h-11 w-full gap-2.5 bg-background font-medium"
                onClick={() => void handleGoogleAuth()}
              >
                {isGoogleLoading ? <Loader2 className="size-4 animate-spin" /> : <GoogleIcon />}
                {mode === "signin" ? "Sign in with Google" : "Sign up with Google"}
              </Button>

              <div className="relative my-6 flex items-center">
                <div className="grow border-t border-border" />
                <span className="mx-3 shrink-0 text-[11px] uppercase tracking-wider text-muted-foreground">
                  or continue with email
                </span>
                <div className="grow border-t border-border" />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <TabsContent value="signin" className="mt-0">
              <form noValidate onSubmit={(event) => void handleSignIn(event)} className="grid gap-4">
                <label className="grid gap-1.5 text-xs font-medium">
                  Email address
                  <Input
                    disabled={busy}
                    type="email"
                    autoComplete="email"
                    aria-invalid={Boolean(signInErrors.email) || undefined}
                    value={signInEmail}
                    onChange={(event) => {
                      setSignInEmail(event.target.value);
                      if (signInErrors.email) setSignInErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="you@example.com"
                    className={signInErrors.email ? "border-destructive focus-visible:ring-destructive" : ""}
                  />
                  <FieldError message={signInErrors.email} />
                </label>

                <div className="grid gap-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="signin-password" className="font-medium">
                      Password
                    </label>
                    <Link
                      to="/forgot-password"
                      className="text-muted-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <PasswordInput
                    id="signin-password"
                    disabled={busy}
                    autoComplete="current-password"
                    hasError={Boolean(signInErrors.password)}
                    value={signInPassword}
                    onChange={(value) => {
                      setSignInPassword(value);
                      if (signInErrors.password) setSignInErrors((prev) => ({ ...prev, password: undefined }));
                    }}
                    placeholder="Enter your password"
                  />
                  <FieldError message={signInErrors.password} />
                </div>

                <Button type="submit" disabled={busy} className="mt-2 h-11 w-full">
                  {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
                  {isSubmitting ? "Signing in..." : "Sign in"}
                  {!isSubmitting && <ArrowRight />}
                </Button>

                <p className="text-center text-xs text-muted-foreground">
                  New to GlowNest?{" "}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleModeChange("signup")}
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    Create an account
                  </button>
                </p>
              </form>
            </TabsContent>

            <TabsContent value="signup" className="mt-0">
              <form noValidate onSubmit={(event) => void handleSignUp(event)} className="grid gap-4">
                <label className="grid gap-1.5 text-xs font-medium">
                  Full name
                  <Input
                    disabled={busy}
                    autoComplete="name"
                    aria-invalid={Boolean(signUpErrors.name) || undefined}
                    value={signUpName}
                    onChange={(event) => {
                      setSignUpName(event.target.value);
                      if (signUpErrors.name) setSignUpErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="Ananya Sharma"
                    className={signUpErrors.name ? "border-destructive focus-visible:ring-destructive" : ""}
                  />
                  <FieldError message={signUpErrors.name} />
                </label>

                <div className="grid items-start gap-4 sm:grid-cols-2">
                  <label className="grid gap-1.5 text-xs font-medium">
                    Email address
                    <Input
                      disabled={busy}
                      type="email"
                      autoComplete="email"
                      aria-invalid={Boolean(signUpErrors.email) || undefined}
                      value={signUpEmail}
                      onChange={(event) => {
                        setSignUpEmail(event.target.value);
                        if (signUpErrors.email) setSignUpErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder="you@example.com"
                      className={signUpErrors.email ? "border-destructive focus-visible:ring-destructive" : ""}
                    />
                    <FieldError message={signUpErrors.email} />
                  </label>

                  <label className="grid gap-1.5 text-xs font-medium">
                    Phone number (10 digits)
                    <Input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      disabled={busy}
                      autoComplete="tel-national"
                      aria-invalid={Boolean(signUpErrors.phone) || undefined}
                      value={signUpPhone}
                      onChange={(event) => {
                        const digitsOnly = event.target.value.replace(/\D/g, "").slice(0, 10);
                        setSignUpPhone(digitsOnly);
                        if (signUpErrors.phone) setSignUpErrors((prev) => ({ ...prev, phone: undefined }));
                      }}
                      placeholder="9876543210"
                      className={signUpErrors.phone ? "border-destructive focus-visible:ring-destructive" : ""}
                    />
                    <FieldError message={signUpErrors.phone} />
                  </label>
                </div>

                <div className="grid items-start gap-4 sm:grid-cols-2">
                  <label htmlFor="signup-password" className="grid gap-1.5 text-xs font-medium">
                    Password
                    <PasswordInput
                      id="signup-password"
                      disabled={busy}
                      autoComplete="new-password"
                      hasError={Boolean(signUpErrors.password)}
                      value={signUpPassword}
                      onChange={(value) => {
                        setSignUpPassword(value);
                        if (signUpErrors.password) setSignUpErrors((prev) => ({ ...prev, password: undefined }));
                      }}
                      placeholder="Min. 8 characters"
                    />
                    <FieldError message={signUpErrors.password} />
                  </label>

                  <label htmlFor="signup-confirm" className="grid gap-1.5 text-xs font-medium">
                    Confirm password
                    <PasswordInput
                      id="signup-confirm"
                      disabled={busy}
                      autoComplete="new-password"
                      hasError={Boolean(signUpErrors.confirmPassword)}
                      value={signUpConfirm}
                      onChange={(value) => {
                        setSignUpConfirm(value);
                        if (signUpErrors.confirmPassword) {
                          setSignUpErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                        }
                      }}
                      placeholder="Repeat password"
                    />
                    <FieldError message={signUpErrors.confirmPassword} />
                  </label>
                </div>

                {signUpPassword.length > 0 && (
                  <ul className="grid grid-cols-3 gap-2 rounded-lg border border-border/70 bg-muted/40 px-3 py-2 text-[11px]">
                    <li className={passwordChecks.minLength ? "text-primary font-medium" : "text-muted-foreground"}>
                      {passwordChecks.minLength ? "✓" : "•"} 8+ chars
                    </li>
                    <li className={passwordChecks.hasUpperAndLower ? "text-primary font-medium" : "text-muted-foreground"}>
                      {passwordChecks.hasUpperAndLower ? "✓" : "•"} Upper & lower
                    </li>
                    <li className={passwordChecks.hasNumber ? "text-primary font-medium" : "text-muted-foreground"}>
                      {passwordChecks.hasNumber ? "✓" : "•"} 1 number
                    </li>
                  </ul>
                )}

                <Button type="submit" disabled={busy} className="mt-2 h-11 w-full">
                  {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
                  {isSubmitting ? "Creating account..." : "Create account"}
                  {!isSubmitting && <ArrowRight />}
                </Button>

                <p className="text-center text-xs text-muted-foreground">
                  Already have an account?{" "}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleModeChange("signin")}
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    Sign in
                  </button>
                </p>
              </form>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
