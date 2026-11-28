import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Facebook,
  Heart,
  Instagram,
  Leaf,
  LayoutDashboard,
  Menu,
  Search,
  ShoppingCart,
  Sparkles,
  Star,
  Twitter,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Product } from "@/data/products";
import { formatPrice } from "@/lib/commerce";
import { useShop } from "@/components/shop-provider";
import { AuthGuardModal } from "@/components/auth-guard-modal";

/* ═══════════════════════════════════════════════════
   STORE LAYOUT
═══════════════════════════════════════════════════ */
export function StoreLayout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin");
  if (isAdmin) return <>{children}</>;
  return (
    <div className="min-h-screen bg-background text-foreground">
      <AnnouncementBar />
      <Navbar />
      <main>{children}</main>
      <Footer />
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   ANNOUNCEMENT BAR — rotating 3 messages
═══════════════════════════════════════════════════ */
const ANNOUNCEMENTS = [
  "✦ Complimentary delivery on orders over ₹1,499 ✦",
  "✦ New arrivals: Sun Veil SPF 50 is finally here ✦",
  "✦ Use code GLOW10 for 10% off your first order ✦",
];

function AnnouncementBar() {
  const [index, setIndex] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length);
        setFade(true);
      }, 350);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-primary px-4 py-2.5 text-center text-xs text-primary-foreground tracking-wide overflow-hidden">
      <span
        className="inline-block transition-all duration-350"
        style={{ opacity: fade ? 1 : 0, transform: fade ? "translateY(0)" : "translateY(-6px)" }}
      >
        {ANNOUNCEMENTS[index]}
      </span>
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   NAVBAR
═══════════════════════════════════════════════════ */
function Navbar() {
  const { cart, wishlist, products, currentUser, setSearchTerm } = useShop();
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === "/";
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 60);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock body scroll when mobile drawer open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearchTerm(search.trim());
    setMobileOpen(false);
    setSearchOpen(false);
    void navigate({ to: "/shop" });
  }

  function openSearch() {
    setSearchOpen(true);
    setTimeout(() => searchInputRef.current?.focus(), 50);
  }

  const navBg = scrolled || !isHome
    ? "bg-background/97 shadow-[0_1px_24px_oklch(0.25_0.035_151/0.07)] border-border"
    : "bg-background/90 border-transparent";

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-md transition-all duration-300 ${navBg}`}
      >
        <div className="store-container flex min-h-[72px] items-center justify-between gap-4">
          {/* Mobile hamburger */}
          <Button
            className="lg:hidden shrink-0"
            variant="ghost"
            size="icon"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>

          {/* Logo */}
          <Link to="/" className="flex shrink-0 flex-col leading-none group" aria-label="GlowNest home">
            <span className="font-display text-[2.1rem] font-semibold tracking-normal transition-opacity duration-200 group-hover:opacity-75">
              glownest
            </span>
            <span className="mt-0.5 text-[8px] uppercase tracking-[0.2em] text-muted-foreground">
              skin, in season
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-8 text-sm lg:flex" aria-label="Main navigation">
            {[
              { to: "/shop", label: "Shop all" },
              { to: "/shop", label: "Face care" },
              { to: "/about", label: "Our story" },
              { to: "/contact", label: "Contact" },
            ].map((link) => (
              <Link
                key={link.label}
                to={link.to}
                className="hover-underline text-sm text-foreground/80 transition-colors duration-200 hover:text-primary"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Actions row */}
          <div className="flex items-center gap-0.5 sm:gap-1">
            {/* Search — expands inline */}
            {searchOpen ? (
              <form
                onSubmit={submitSearch}
                className="flex items-center border-b border-primary search-expand w-44 xl:w-56"
              >
                <Search className="size-4 shrink-0 text-muted-foreground" />
                <input
                  ref={searchInputRef}
                  aria-label="Search products"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Find your ritual…"
                  className="h-9 flex-1 border-0 bg-transparent px-2 text-xs outline-none placeholder:text-muted-foreground"
                />
                <button type="button" onClick={() => setSearchOpen(false)} className="p-1 text-muted-foreground hover:text-foreground">
                  <X className="size-3.5" />
                </button>
              </form>
            ) : (
              <Button variant="ghost" size="icon" aria-label="Open search" onClick={openSearch}
                className="transition-transform duration-200 hover:scale-110">
                <Search className="size-5" />
              </Button>
            )}

            {/* Wishlist */}
            <Button asChild variant="ghost" size="icon"
              aria-label={`Wishlist, ${wishlist.length} items`}
              className="relative transition-transform duration-200 hover:scale-110">
              <Link to="/wishlist">
                <Heart className="size-5" />
                {wishlist.length > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex size-3.5 items-center justify-center rounded-full bg-rose text-[8px] text-white font-bold">
                    {wishlist.length}
                  </span>
                )}
              </Link>
            </Button>

            {/* Cart */}
            <Button asChild variant="ghost" size="icon"
              aria-label={`Shopping cart, ${cartCount} items`}
              className="relative transition-transform duration-200 hover:scale-110">
              <Link to="/cart">
                <ShoppingCart className="size-5" />
                {cartCount > 0 && (
                  <span className="animate-gentle-pulse absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-rose text-[9px] text-white font-bold">
                    {cartCount}
                  </span>
                )}
              </Link>
            </Button>

            {/* Account */}
            <Button asChild variant="ghost" size="icon"
              aria-label={currentUser ? "My account" : "Sign in"}
              className="transition-transform duration-200 hover:scale-110">
              <Link to={currentUser ? "/account" : "/login"}>
                {currentUser?.avatar ? (
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="size-7 rounded-full border border-border object-cover ring-2 ring-transparent hover:ring-primary transition-all duration-200"
                  />
                ) : (
                  <UserRound className="size-5" />
                )}
              </Link>
            </Button>

            {/* Admin */}
            <Button asChild variant="ghost" size="sm"
              aria-label="Admin console"
              className="hidden items-center gap-1.5 px-2.5 text-xs font-medium sm:flex hover:bg-primary/10 transition-all duration-200">
              <Link to="/admin">
                <LayoutDashboard className="size-4" />
                <span>Admin</span>
              </Link>
            </Button>
            <Button asChild variant="ghost" size="icon"
              aria-label="Admin console"
              className="sm:hidden transition-transform duration-200 hover:scale-110">
              <Link to="/admin"><LayoutDashboard className="size-5" /></Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Mobile drawer — slides in from left with backdrop */}
      {mobileOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-50 backdrop-overlay animate-fade-in"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          {/* Drawer */}
          <nav
            className="fixed left-0 top-0 z-50 h-full w-72 max-w-[85vw] bg-background shadow-2xl animate-slide-left flex flex-col"
            aria-label="Mobile navigation"
          >
            {/* Drawer header */}
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <Link to="/" onClick={() => setMobileOpen(false)} className="font-display text-2xl font-semibold">
                glownest
              </Link>
              <Button variant="ghost" size="icon" onClick={() => setMobileOpen(false)} aria-label="Close menu">
                <X className="size-5" />
              </Button>
            </div>

            {/* Search in drawer */}
            <form onSubmit={submitSearch} className="flex items-center gap-2 border-b border-border px-5 py-3">
              <Search className="size-4 shrink-0 text-muted-foreground" />
              <input
                aria-label="Search products"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Find your ritual…"
                className="flex-1 bg-transparent py-1 text-sm outline-none placeholder:text-muted-foreground"
              />
              <button type="submit" className="text-muted-foreground hover:text-primary">
                <ArrowRight className="size-4" />
              </button>
            </form>

            {/* Links */}
            <div className="stagger flex flex-col gap-1 p-4">
              {[
                { to: "/shop", label: "Shop all", sub: `${products.length} essentials` },
                { to: "/about", label: "Our story", sub: null },
                { to: "/contact", label: "Contact", sub: null },
                { to: "/wishlist", label: "Wishlist", sub: wishlist.length > 0 ? `${wishlist.length} saved` : null },
                { to: "/cart", label: "Cart", sub: cartCount > 0 ? `${cartCount} items` : null },
                { to: currentUser ? "/account" : "/login", label: currentUser ? "My account" : "Sign in", sub: null },
              ].map((link) => (
                <Link
                  key={link.label}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between rounded-xl px-3 py-3 text-sm font-medium transition-colors duration-200 hover:bg-secondary hover:text-primary"
                >
                  <span>{link.label}</span>
                  {link.sub && <span className="text-xs text-muted-foreground">{link.sub}</span>}
                </Link>
              ))}
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-medium transition-colors duration-200 hover:bg-secondary hover:text-primary"
              >
                <LayoutDashboard className="size-4" /> Admin console
              </Link>
            </div>

            {/* Footer in drawer */}
            <div className="mt-auto border-t border-border px-5 py-4 text-xs text-muted-foreground">
              Thoughtful skincare · Kind to skin
            </div>
          </nav>
        </>
      )}
    </>
  );
}

/* ═══════════════════════════════════════════════════
   FOOTER
═══════════════════════════════════════════════════ */
function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    toast.success("You're on the list. A little glow is headed your way.", {
      description: "Watch your inbox for rituals, tips, and the occasional treat.",
      duration: 5000,
    });
  }

  return (
    <footer className="mt-20 border-t border-border">
      {/* Top gradient rule */}
      <div className="h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

      <div className="bg-secondary/40">
        <div className="store-container grid gap-10 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.5fr]">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link to="/" className="font-display text-3xl font-semibold transition-opacity duration-200 hover:opacity-75">
              glownest
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-7 text-muted-foreground">
              Thoughtful skincare for the moments that make up your day.
            </p>
            {/* Social icons */}
            <div className="mt-5 flex gap-3">
              {[
                { icon: <Instagram className="size-4" />, href: "https://www.instagram.com/", label: "Instagram" },
                { icon: <Facebook className="size-4" />, href: "https://www.facebook.com/", label: "Facebook" },
                { icon: <Twitter className="size-4" />, href: "https://twitter.com/", label: "Twitter" },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`GlowNest on ${s.label}`}
                  className="flex size-9 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-all duration-200 hover:scale-110 hover:border-primary/40 hover:text-primary"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Shop column */}
          <div>
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-foreground/70">Shop</h2>
            <div className="grid gap-2.5 text-sm text-muted-foreground">
              <Link to="/shop" className="hover-underline w-fit transition-colors duration-200 hover:text-foreground">All products</Link>
              {["Cleansers", "Serums", "Moisturisers", "Sunscreens", "Face Masks"].map((cat) => (
                <Link key={cat} to="/shop" className="hover-underline w-fit transition-colors duration-200 hover:text-foreground">
                  {cat}
                </Link>
              ))}
            </div>
          </div>

          {/* Help column */}
          <div>
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-foreground/70">Help</h2>
            <div className="grid gap-2.5 text-sm text-muted-foreground">
              <Link to="/contact" className="hover-underline w-fit transition-colors duration-200 hover:text-foreground">Contact us</Link>
              <Link to="/about" className="hover-underline w-fit transition-colors duration-200 hover:text-foreground">Our story</Link>
              <span className="cursor-default">Returns & refunds</span>
              <span className="cursor-default">Shipping policy</span>
              <span className="cursor-default">Privacy policy</span>
            </div>
          </div>

          {/* Account column */}
          <div>
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-foreground/70">Account</h2>
            <div className="grid gap-2.5 text-sm text-muted-foreground">
              <Link to="/account" className="hover-underline w-fit transition-colors duration-200 hover:text-foreground">My account</Link>
              <Link to="/wishlist" className="hover-underline w-fit transition-colors duration-200 hover:text-foreground">Wishlist</Link>
              <Link to="/cart" className="hover-underline w-fit transition-colors duration-200 hover:text-foreground">Shopping cart</Link>
              <Link to="/login" className="hover-underline w-fit transition-colors duration-200 hover:text-foreground">Sign in</Link>
            </div>
          </div>

          {/* Newsletter */}
          <div>
            <h2 className="font-display text-2xl leading-tight">Notes from<br />the nest</h2>
            <p className="mt-2 text-sm text-muted-foreground leading-6">
              New rituals, gentle reminders, and the occasional treat — straight to your inbox.
            </p>
            {subscribed ? (
              <p className="mt-4 text-sm font-medium text-primary animate-fade-up">
                ✓ You're on the list — thank you!
              </p>
            ) : (
              <form onSubmit={subscribe} className="mt-4 space-y-2">
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  aria-label="Email address for newsletter"
                  className="h-10 rounded-xl bg-background focus:ring-2 focus:ring-primary/30 transition-all duration-200"
                />
                <Button type="submit" className="w-full gap-2 transition-all duration-200 hover:-translate-y-0.5">
                  Subscribe <ArrowRight className="size-4" />
                </Button>
              </form>
            )}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-border">
          <div className="store-container flex flex-wrap items-center justify-between gap-3 py-5 text-xs text-muted-foreground">
            <span>© 2026 GlowNest. Made with care for your skin.</span>
            <span className="hidden sm:block">Thoughtful formulas · Kind to skin · Always yours</span>
            <div className="flex gap-4">
              <span className="cursor-default hover:text-foreground transition-colors duration-200">Terms</span>
              <span className="cursor-default hover:text-foreground transition-colors duration-200">Privacy</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ═══════════════════════════════════════════════════
   PRODUCT CARD — luxury redesign
═══════════════════════════════════════════════════ */
export function ProductCard({ product }: { product: Product }) {
  const { wishlist, toggleWishlist, addToCart, currentUser } = useShop();
  const isSaved = wishlist.includes(product.id);
  const image = product.images[0];
  const [authModal, setAuthModal] = useState<"cart" | "wishlist" | null>(null);

  function handleAddToCart() {
    if (!currentUser) { setAuthModal("cart"); return; }
    addToCart(product.id);
    toast.success("Added to your cart", {
      description: product.name,
      action: { label: "View cart", onClick: () => { window.location.href = "/cart"; } },
    });
  }

  function handleWishlist() {
    if (!currentUser) { setAuthModal("wishlist"); return; }
    toggleWishlist(product.id);
    toast.success(isSaved ? "Removed from your wishlist" : "Saved to your wishlist", {
      description: product.name,
    });
  }

  return (
    <>
      <AuthGuardModal
        open={authModal !== null}
        onClose={() => setAuthModal(null)}
        action={authModal ?? "cart"}
      />
      <article className="group min-w-0 animate-fade-up shimmer-card relative">
        {/* Image container */}
        <div className="product-photo relative overflow-hidden bg-secondary rounded-2xl card-luxury">
          <Link to="/product/$slug" params={{ slug: product.slug }} aria-label={`View ${product.name}`}>
            {image && (
              <img
                src={image}
                alt={product.name}
                className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                loading="lazy"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
          </Link>

          {/* Badges */}
          <div className="absolute left-3 top-3 flex flex-col gap-1.5">
            {product.discount > 0 && (
              <span className="badge-pill bg-rose text-white shadow-sm">
                -{product.discount}%
              </span>
            )}
            {product.bestSeller && (
              <span className="badge-pill bg-primary text-primary-foreground shadow-sm">
                Best seller
              </span>
            )}
          </div>

          {/* Wishlist button */}
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
            className="absolute right-3 top-3 size-9 rounded-full bg-background/90 border-0 shadow-md transition-all duration-200 hover:scale-110 hover:bg-background"
            onClick={handleWishlist}
          >
            <Heart
              className={`size-4 transition-all duration-300 ${
                isSaved ? "fill-rose text-rose scale-110" : "text-foreground/70"
              }`}
            />
          </Button>

          {/* Add to cart — slides up on hover */}
          <Button
            type="button"
            size="sm"
            className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100 shadow-lg gap-1.5 rounded-xl"
            onClick={handleAddToCart}
          >
            <ShoppingCart className="size-3.5" /> Add to cart
          </Button>
        </div>

        {/* Product info */}
        <Link to="/product/$slug" params={{ slug: product.slug }} className="mt-3.5 block group/title">
          <span className="text-[10px] uppercase text-muted-foreground tracking-widest">{product.category}</span>
          <span className="mt-1 block text-sm font-semibold transition-colors duration-200 group-hover/title:text-primary leading-snug">
            {product.name}
          </span>
        </Link>

        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-bold text-foreground">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-xs text-muted-foreground line-through">{formatPrice(product.originalPrice)}</span>
            )}
          </div>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Star className="size-3 fill-rose text-rose" />
            {product.rating.toFixed(1)}
          </span>
        </div>
      </article>
    </>
  );
}

/* ═══════════════════════════════════════════════════
   PRODUCT GRID
═══════════════════════════════════════════════════ */
export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4 lg:gap-y-12">
      {products.map((product, i) => (
        <div key={product.id} style={{ animationDelay: `${i * 60}ms` }}>
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   SECTION HEADING
═══════════════════════════════════════════════════ */
export function SectionHeading({
  eyebrow,
  title,
  copy,
  action,
}: {
  eyebrow: string;
  title: string;
  copy?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4 md:mb-10">
      <div className="max-w-2xl">
        <span className="eyebrow">
          <Sparkles className="size-3.5" />
          {eyebrow}
        </span>
        <h2 className="store-heading mt-3">{title}</h2>
        {copy && (
          <p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground">{copy}</p>
        )}
      </div>
      {action}
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   PAGE HEADING
═══════════════════════════════════════════════════ */
export function PageHeading({
  eyebrow,
  title,
  copy,
}: {
  eyebrow: string;
  title: string;
  copy?: string;
}) {
  return (
    <div className="mb-8 border-b border-border pb-7 md:mb-10">
      <span className="eyebrow">
        <Leaf className="size-3.5" />
        {eyebrow}
      </span>
      <h1 className="store-heading mt-3">{title}</h1>
      {copy && (
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">{copy}</p>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   EMPTY STATE
═══════════════════════════════════════════════════ */
export function EmptyState({
  icon,
  title,
  copy,
  action,
}: {
  icon: ReactNode;
  title: string;
  copy: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex min-h-72 flex-col items-center justify-center px-6 py-14 text-center animate-scale-in">
      <div className="flex size-14 items-center justify-center rounded-full bg-secondary text-primary transition-transform duration-300 hover:scale-110">
        {icon}
      </div>
      <h2 className="mt-5 font-display text-3xl">{title}</h2>
      <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">{copy}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   QUANTITY STEPPER
═══════════════════════════════════════════════════ */
export function QuantityStepper({
  value,
  onChange,
  max = 99,
}: {
  value: number;
  onChange: (value: number) => void;
  max?: number;
}) {
  return (
    <div className="inline-flex h-9 items-center border border-border rounded-xl overflow-hidden">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-9 rounded-none transition-colors duration-150 hover:bg-secondary"
        aria-label="Decrease quantity"
        onClick={() => onChange(Math.max(1, value - 1))}
      >
        <span aria-hidden="true">−</span>
      </Button>
      <span className="w-8 text-center text-sm tabular-nums font-semibold" aria-live="polite">
        {value}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-9 rounded-none transition-colors duration-150 hover:bg-secondary"
        aria-label="Increase quantity"
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        <span aria-hidden="true">+</span>
      </Button>
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   HELPERS
═══════════════════════════════════════════════════ */
export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function ToastButton({
  children,
  message,
}: {
  children: ReactNode;
  message: string;
}) {
  return (
    <Button type="button" variant="outline" onClick={() => toast.success(message)}>
      {children}
    </Button>
  );
}
