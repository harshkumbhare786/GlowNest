import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { useShop } from "@/components/shop-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

type RecoveryStep = "email" | "otp" | "password";

export function ForgotPasswordPage() {
  const { requestPasswordResetOtp, verifyResetOtp, resetPassword } = useShop();
  const navigate = useNavigate();

  const [step, setStep] = useState<RecoveryStep>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  async function handleSendOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setInfoMessage("");
    setIsSubmitting(true);
    try {
      const message = await requestPasswordResetOtp(email);
      setInfoMessage(message);
      setStep("otp");
      setResendCooldown(30);
      toast.success("Verification code sent to your email.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send verification code.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResendOtp() {
    if (resendCooldown > 0 || isSubmitting) return;
    setError("");
    setIsSubmitting(true);
    try {
      const message = await requestPasswordResetOtp(email);
      setInfoMessage(message);
      setOtp("");
      setResendCooldown(30);
      toast.success("A new 6-digit code has been sent.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend verification code.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleVerifyOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (otp.trim().length !== 6) {
      setError("Enter the 6-digit code sent to your email.");
      return;
    }
    setIsSubmitting(true);
    try {
      await verifyResetOtp(email, otp);
      setStep("password");
      toast.success("Code verified. Choose your new password.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid verification code.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResetPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setIsSubmitting(true);
    try {
      await resetPassword(email, otp, newPassword);
      toast.success("Password updated. You can now sign in.");
      void navigate({ to: "/login" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reset password.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const stepNumber = step === "email" ? 1 : step === "otp" ? 2 : 3;

  return (
    <div className="store-container py-12 md:py-16">
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-8 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="eyebrow">
            <Sparkles className="size-3.5" />
            Account recovery
          </span>
          <span className="text-[11px] font-medium text-muted-foreground">
            Step {stepNumber} of 3
          </span>
        </div>

        <h1 className="font-display mt-3 text-4xl text-ink">
          {step === "email" && "Reset your password"}
          {step === "otp" && "Enter verification code"}
          {step === "password" && "Create a new password"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {step === "email" &&
            "Enter the email linked to your GlowNest account. We'll send a 6-digit OTP to verify it's you."}
          {step === "otp" && (
            <>
              We sent a 6-digit code to <span className="font-medium text-foreground">{email}</span>. It expires in 10 minutes.
            </>
          )}
          {step === "password" &&
            "Your email is verified. Choose a strong new password for your GlowNest account."}
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {infoMessage && step === "otp" && !error && (
          <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-primary/25 bg-primary/5 px-3.5 py-2.5 text-xs text-foreground">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>{infoMessage}</span>
          </div>
        )}

        {step === "email" && (
          <form onSubmit={(event) => void handleSendOtp(event)} className="mt-6 grid gap-4">
            <label className="grid gap-1.5 text-xs font-medium">
              Email address
              <Input
                required
                disabled={isSubmitting}
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
              />
            </label>

            <Button type="submit" disabled={isSubmitting} className="mt-2 h-11 w-full">
              {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <Mail />}
              {isSubmitting ? "Sending code..." : "Send 6-digit OTP"}
              {!isSubmitting && <ArrowRight />}
            </Button>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={(event) => void handleVerifyOtp(event)} className="mt-6 grid gap-5">
            <div className="grid justify-center gap-2">
              <InputOTP
                maxLength={6}
                value={otp}
                disabled={isSubmitting}
                onChange={(value) => setOtp(value.replace(/\D/g, ""))}
                aria-label="6-digit verification code"
              >
                <InputOTPGroup>
                  <InputOTPSlot index={0} className="h-11 w-11 text-base font-semibold" />
                  <InputOTPSlot index={1} className="h-11 w-11 text-base font-semibold" />
                  <InputOTPSlot index={2} className="h-11 w-11 text-base font-semibold" />
                  <InputOTPSlot index={3} className="h-11 w-11 text-base font-semibold" />
                  <InputOTPSlot index={4} className="h-11 w-11 text-base font-semibold" />
                  <InputOTPSlot index={5} className="h-11 w-11 text-base font-semibold" />
                </InputOTPGroup>
              </InputOTP>
            </div>

            <Button type="submit" disabled={isSubmitting || otp.length !== 6} className="h-11 w-full">
              {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <ShieldCheck />}
              {isSubmitting ? "Verifying..." : "Verify code"}
              {!isSubmitting && <ArrowRight />}
            </Button>

            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setError("");
                  setOtp("");
                  setStep("email");
                }}
                className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                Change email
              </button>

              <button
                type="button"
                disabled={resendCooldown > 0 || isSubmitting}
                onClick={() => void handleResendOtp()}
                className="inline-flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RotateCcw className="size-3" />
                {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend code"}
              </button>
            </div>
          </form>
        )}

        {step === "password" && (
          <form onSubmit={(event) => void handleResetPassword(event)} className="mt-6 grid gap-4">
            <label className="grid gap-1.5 text-xs font-medium">
              New password
              <div className="relative">
                <Input
                  required
                  disabled={isSubmitting}
                  type={showNewPassword ? "text" : "password"}
                  minLength={6}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  placeholder="Min. 6 characters"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  aria-label={showNewPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
                >
                  {showNewPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </label>

            <label className="grid gap-1.5 text-xs font-medium">
              Confirm new password
              <div className="relative">
                <Input
                  required
                  disabled={isSubmitting}
                  type={showConfirmPassword ? "text" : "password"}
                  minLength={6}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Repeat new password"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
                >
                  {showConfirmPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </label>

            <Button type="submit" disabled={isSubmitting} className="mt-2 h-11 w-full">
              {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <KeyRound />}
              {isSubmitting ? "Updating..." : "Update password"}
              {!isSubmitting && <ArrowRight />}
            </Button>
          </form>
        )}

        <div className="mt-6 border-t border-border pt-4 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="size-3.5" />
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
