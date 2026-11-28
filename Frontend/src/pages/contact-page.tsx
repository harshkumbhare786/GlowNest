import { type FormEvent, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Clock, Leaf, Mail, MessageSquare, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type FormState = "idle" | "loading" | "success" | "error";

const SUBJECTS = [
  "General enquiry",
  "Order support",
  "Product question",
  "Returns & refunds",
  "Wholesale & partnerships",
  "Something else",
];

export function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [emailError, setEmailError] = useState("");
  const [formState, setFormState] = useState<FormState>("idle");

  function validateEmail(value: string) {
    if (!value) return "Email address is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Please enter a valid email address.";
    return "";
  }

  function handleEmailBlur() {
    setEmailError(validateEmail(email));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const err = validateEmail(email);
    if (err) {
      setEmailError(err);
      return;
    }
    setEmailError("");
    setFormState("loading");

    // Simulated async submit — no real backend needed
    setTimeout(() => {
      // 95% success rate simulation
      if (Math.random() > 0.05) {
        setFormState("success");
      } else {
        setFormState("error");
      }
    }, 1400);
  }

  function handleReset() {
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
    setEmailError("");
    setFormState("idle");
  }

  return (
    <>
      {/* ══════════════════════════════════════
          PAGE HEADER
      ══════════════════════════════════════ */}
      <section className="border-b border-border bg-gradient-to-br from-secondary via-background to-blush/30 py-14 md:py-18">
        <div className="store-container">
          <span className="eyebrow">
            <Leaf className="size-3.5" />Say hello
          </span>
          <h1 className="store-heading mt-3 animate-fade-up">Get in touch</h1>
          <p
            className="mt-3 max-w-xl animate-fade-up text-sm leading-7 text-muted-foreground"
            style={{ animationDelay: "60ms" }}
          >
            We'd love to hear from you. Whether it's a question about a product, an order, or just a note — we read everything and reply within one business day.
          </p>
        </div>
      </section>

      {/* ══════════════════════════════════════
          MAIN CONTENT — form + info cards
      ══════════════════════════════════════ */}
      <section className="store-container py-14 md:py-18">
        <div className="grid gap-10 lg:grid-cols-[1fr_380px] lg:gap-16">
          {/* ── Contact form ── */}
          <div>
            {formState === "success" ? (
              <div className="animate-scale-in flex flex-col items-start rounded-2xl border border-primary/20 bg-primary/5 p-8 md:p-12">
                <span className="flex size-14 items-center justify-center rounded-full bg-primary/15 text-primary">
                  <Sparkles className="size-7" />
                </span>
                <h2 className="mt-5 font-display text-4xl">Message sent.</h2>
                <p className="mt-3 max-w-md text-sm leading-7 text-muted-foreground">
                  Thank you for reaching out, {name}. We've received your message and someone from the team will be in touch within one business day.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Button onClick={handleReset} variant="outline" className="transition-all duration-200 hover:-translate-y-0.5">
                    Send another message
                  </Button>
                  <Button asChild className="transition-all duration-200 hover:-translate-y-0.5">
                    <Link to="/shop">Browse the collection <ArrowRight /></Link>
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <h2 className="font-display text-3xl">Send us a message</h2>
                <p className="text-sm text-muted-foreground">
                  Fill in the form and we'll get back to you as soon as we can.
                </p>

                <div className="grid gap-5 sm:grid-cols-2">
                  {/* Name */}
                  <label className="grid gap-1.5 text-xs font-medium">
                    Your name <span className="text-rose" aria-hidden>*</span>
                    <Input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Priya Sharma"
                      disabled={formState === "loading"}
                      className="h-11 rounded-xl transition-all duration-200 focus:ring-2 focus:ring-primary/25"
                    />
                  </label>

                  {/* Email */}
                  <label className="grid gap-1.5 text-xs font-medium">
                    Email address <span className="text-rose" aria-hidden>*</span>
                    <Input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); if (emailError) setEmailError(""); }}
                      onBlur={handleEmailBlur}
                      placeholder="hello@example.com"
                      disabled={formState === "loading"}
                      aria-describedby={emailError ? "email-error" : undefined}
                      className={`h-11 rounded-xl transition-all duration-200 focus:ring-2 focus:ring-primary/25 ${
                        emailError ? "border-rose/60 focus:ring-rose/20" : ""
                      }`}
                    />
                    {emailError && (
                      <span id="email-error" className="text-[11px] text-rose animate-fade-up" role="alert">
                        {emailError}
                      </span>
                    )}
                  </label>
                </div>

                {/* Subject */}
                <label className="grid gap-1.5 text-xs font-medium">
                  Subject <span className="text-rose" aria-hidden>*</span>
                  <select
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    disabled={formState === "loading"}
                    className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary cursor-pointer disabled:opacity-50"
                  >
                    <option value="" disabled>Choose a subject…</option>
                    {SUBJECTS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </label>

                {/* Message */}
                <label className="grid gap-1.5 text-xs font-medium">
                  Your message <span className="text-rose" aria-hidden>*</span>
                  <textarea
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={5}
                    placeholder="Tell us what's on your mind…"
                    disabled={formState === "loading"}
                    className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary resize-none disabled:opacity-50"
                  />
                </label>

                {/* Error state */}
                {formState === "error" && (
                  <div
                    role="alert"
                    className="rounded-xl border border-destructive/30 bg-destructive/8 px-4 py-3 text-xs text-destructive animate-fade-up"
                  >
                    Something went wrong sending your message. Please try again or email us directly at hello@glownest.in
                  </div>
                )}

                {/* Submit */}
                <Button
                  type="submit"
                  size="lg"
                  disabled={formState === "loading"}
                  className="w-full gap-2 shadow-lg shadow-primary/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-70"
                >
                  {formState === "loading" ? (
                    <>
                      <span className="size-4 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground" />
                      Sending…
                    </>
                  ) : (
                    <>
                      Send message <ArrowRight className="size-4" />
                    </>
                  )}
                </Button>

                <p className="text-[11px] text-muted-foreground">
                  <span className="text-rose">*</span> Required fields. We'll never share your email with anyone.
                </p>
              </form>
            )}
          </div>

          {/* ── Info cards column ── */}
          <div className="space-y-4 lg:sticky lg:top-28 lg:self-start">
            {/* Email card */}
            <div className="rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:border-primary/20">
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Mail className="size-5" />
              </span>
              <h3 className="mt-4 font-display text-2xl">Email us</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                For general questions and product support.
              </p>
              <a
                href="mailto:hello@glownest.in"
                className="mt-3 inline-block text-sm font-medium text-primary hover-underline transition-colors duration-200"
              >
                hello@glownest.in
              </a>
            </div>

            {/* Response time card */}
            <div className="rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:border-primary/20">
              <span className="flex size-11 items-center justify-center rounded-xl bg-sage/80 text-primary">
                <Clock className="size-5" />
              </span>
              <h3 className="mt-4 font-display text-2xl">Response time</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                We reply to every message within one business day — usually much sooner.
              </p>
              <div className="mt-4 rounded-xl bg-secondary px-4 py-3 text-xs text-muted-foreground">
                Monday – Friday, 9am – 6pm IST
              </div>
            </div>

            {/* Chat card */}
            <div className="rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:border-primary/20">
              <span className="flex size-11 items-center justify-center rounded-xl bg-blush/70 text-primary">
                <MessageSquare className="size-5" />
              </span>
              <h3 className="mt-4 font-display text-2xl">Order support</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Have a question about your order? Include your order number in the subject line and we'll sort it out fast.
              </p>
            </div>

            {/* FAQ nudge */}
            <div className="rounded-2xl bg-gradient-to-br from-sage/50 to-blush/40 p-6">
              <h3 className="font-display text-xl">Looking for quick answers?</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Most shipping and returns questions are answered on our policy pages.
              </p>
              <Button asChild size="sm" variant="outline" className="mt-4 bg-background/80 transition-all duration-200 hover:-translate-y-0.5">
                <Link to="/about">Read our story <ArrowRight /></Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
