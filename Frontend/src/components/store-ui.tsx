import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  ChevronDown,
  Eye,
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
  const { cart, wishlist, products, currentUser, setSearchTerm, selectCategory } = useShop();
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [categoriesDropdown, setCategoriesDropdown] = useState(false);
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
        <div className="store-container flex min-h-[72px] items-center justify-between gap-2 sm:gap-4">
          {/* Mobile hamburger — left on mobile */}
          <Button
            className="lg:hidden shrink-0"
            variant="ghost"
            size="icon"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>

          {/* Logo — centered on mobile, left on desktop */}
          <Link to="/" className="flex shrink-0 flex-col leading-none group absolute left-1/2 -translate-x-1/2 lg:static lg:left-auto lg:translate-x-0" aria-label="GlowNest home">
            <span className="font-display text-[1.8rem] sm:text-[2.1rem] font-semibold tracking-normal transition-opacity duration-200 group-hover:opacity-75">
              glownest
            </span>
            <span className="mt-0.5 text-[8px] uppercase tracking-[0.2em] text-muted-foreground hidden sm:block">
              skin, in season
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-7 text-sm lg:flex" aria-label="Main navigation">
            <Link
              to="/"
              className="hover-underline text-sm text-foreground/80 transition-colors duration-200 hover:text-primary font-medium"
            >
              Home
            </Link>
            <Link
              to="/shop"
              className="hover-underline text-sm text-foreground/80 transition-colors duration-200 hover:text-primary font-medium"
            >
              Shop
            </Link>

            {/* Categories with animated dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setCategoriesDropdown(true)}
              onMouseLeave={() => setCategoriesDropdown(false)}
            >
              <button
                type="button"
                className="hover-underline flex items-center gap-1 text-sm text-foreground/80 transition-colors duration-200 hover:text-primary font-medium"
                onClick={() => {
                  selectCategory("");
                  void navigate({ to: "/shop" });
                }}
              >
                <span>Categories</span>
                <ChevronDown className={`size-3.5 transition-transform duration-200 ${categoriesDropdown ? "rotate-180" : ""}`} />
              </button>

              {categoriesDropdown && (
                <div className="absolute left-0 top-full pt-2 z-50">
                  <div className="w-56 rounded-2xl border border-border bg-card/95 backdrop-blur-xl p-2 shadow-2xl animate-fade-up">
                    {["Cleansers", "Serums", "Moisturisers", "Sunscreens", "Face Masks"].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          selectCategory(cat);
                          setCategoriesDropdown(false);
                          void navigate({ to: "/shop" });
                        }}
                        className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-medium text-foreground transition-all duration-200 hover:bg-primary/10 hover:text-primary text-left"
                      >
                        <span>{cat}</span>
                        <ArrowRight className="size-3 opacity-60" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/about"
              className="hover-underline text-sm text-foreground/80 transition-colors duration-200 hover:text-primary font-medium"
            >
              Our Story
            </Link>
            <Link
              to="/contact"
              className="hover-underline text-sm text-foreground/80 transition-colors duration-200 hover:text-primary font-medium"
            >
              Contact
            </Link>
          </nav>

          {/* Actions row — always on the right */}
          <div className="flex items-center gap-0.5 shrink-0">
            {/* Search — expands inline */}
            {searchOpen ? (
              <form
                onSubmit={submitSearch}
                className="flex items-center border-b border-primary search-expand w-32 sm:w-44 xl:w-56"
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
              className="relative transition-transform duration-200 hover:scale-110 hidden xs:inline-flex">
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
                  className="flex min-h-[44px] items-center justify-between rounded-xl px-3 py-3 text-sm font-medium transition-colors duration-200 hover:bg-secondary hover:text-primary"
                >
                  <span>{link.label}</span>
                  {link.sub && <span className="text-xs text-muted-foreground">{link.sub}</span>}
                </Link>
              ))}

              {/* Mobile categories quick list */}
              <div className="mt-2 border-t border-border pt-3">
                <span className="px-3 text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
                  Browse by category
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5 px-1">
                  {["Cleansers", "Serums", "Moisturisers", "Sunscreens", "Face Masks"].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        selectCategory(cat);
                        setMobileOpen(false);
                        void navigate({ to: "/shop" });
                      }}
                      className="rounded-lg bg-secondary/50 px-2.5 py-2.5 min-h-[44px] text-left text-xs font-medium text-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="mt-2 flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-medium transition-colors duration-200 hover:bg-secondary hover:text-primary"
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
        <div className="store-container grid gap-10 py-16 grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.5fr]">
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
   QUICK VIEW MODAL
═══════════════════════════════════════════════════ */
export function QuickViewModal({
  product,
  open,
  onClose,
}: {
  product: Product | null;
  open: boolean;
  onClose: () => void;
}) {
  const { wishlist, toggleWishlist, addToCart, currentUser } = useShop();
  const [quantity, setQuantity] = useState(1);
  const [authModal, setAuthModal] = useState<"cart" | "wishlist" | null>(null);
  const [activeImgIndex, setActiveImgIndex] = useState(0);

  useEffect(() => {
    setActiveImgIndex(0);
    setQuantity(1);
  }, [product]);

  if (!open || !product) return null;
  const isSaved = wishlist.includes(product.id);
  const cleanImages = (product.images || []).filter(Boolean);
  const displayImages = cleanImages.length > 0 ? cleanImages : [product.images[0] || ""];
  const currentImage = displayImages[activeImgIndex] ?? displayImages[0] ?? "";

  function handleAdd() {
    if (!product) return;
    if (!currentUser) { setAuthModal("cart"); return; }
    addToCart(product.id, quantity);
    toast.success("Added to your cart", {
      description: `${quantity}x ${product.name}`,
      action: { label: "View cart", onClick: () => { window.location.href = "/cart"; } },
    });
    onClose();
  }

  function handleWish() {
    if (!product) return;
    if (!currentUser) { setAuthModal("wishlist"); return; }
    toggleWishlist(product.id);
    toast.success(isSaved ? "Removed from wishlist" : "Saved to wishlist", {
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
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-overlay animate-fade-in">
        <div
          className="fixed inset-0"
          onClick={onClose}
          aria-hidden="true"
        />
        <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-border bg-background p-6 shadow-2xl animate-scale-in sm:p-8 z-10 max-h-[90vh] overflow-y-auto">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick view"
            className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-full bg-secondary text-muted-foreground transition-all duration-200 hover:scale-110 hover:text-foreground"
          >
            <X className="size-4" />
          </button>

          <div className="grid gap-6 sm:grid-cols-2 sm:gap-8">
            {/* Image Gallery */}
            <div>
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-secondary">
                <img
                  src={currentImage}
                  alt={product.name}
                  className="size-full object-cover transition-all duration-300"
                />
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
              </div>

              {/* Thumbnails if multiple images exist */}
              {displayImages.length > 1 && (
                <div className="mt-2.5 flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                  {displayImages.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImgIndex(idx)}
                      className={`size-12 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                        activeImgIndex === idx
                          ? "border-primary scale-105 shadow-sm"
                          : "border-border opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img src={img} alt="" className="size-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Content */}
            <div className="flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">
                  {product.category}
                </span>
                <h2 className="mt-1 font-display text-3xl font-semibold leading-tight text-foreground">
                  {product.name}
                </h2>

                <div className="mt-2.5 flex items-center gap-2">
                  <div className="flex items-center gap-1 text-rose">
                    <Star className="size-3.5 fill-current" />
                    <span className="text-xs font-semibold">{product.rating.toFixed(1)}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">({product.reviewsCount} reviews)</span>
                </div>

                <div className="mt-4 flex items-baseline gap-2.5">
                  <span className="text-2xl font-bold text-foreground">
                    {formatPrice(product.price)}
                  </span>
                  {product.originalPrice > product.price && (
                    <span className="text-sm text-muted-foreground line-through">
                      {formatPrice(product.originalPrice)}
                    </span>
                  )}
                </div>

                <p className="mt-3.5 text-xs leading-6 text-muted-foreground line-clamp-3">
                  {product.description}
                </p>

                {/* Skin types */}
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {product.skinType.map((st) => (
                    <span
                      key={st}
                      className="rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-medium text-foreground/80"
                    >
                      {st}
                    </span>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="mt-6 border-t border-border pt-4">
                <div className="flex items-center gap-3">
                  <QuantityStepper
                    value={quantity}
                    onChange={setQuantity}
                    max={product.stock}
                  />
                  <Button
                    type="button"
                    onClick={handleAdd}
                    disabled={product.stock < 1}
                    className="flex-1 gap-1.5 rounded-xl shadow-lg shadow-primary/20 transition-all duration-200 hover:-translate-y-0.5"
                  >
                    <ShoppingCart className="size-3.5" />
                    {product.stock < 1 ? "Sold out" : "Add to cart"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={handleWish}
                    className="size-10 rounded-xl"
                    aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"}
                  >
                    <Heart className={`size-4 ${isSaved ? "fill-rose text-rose" : ""}`} />
                  </Button>
                </div>

                <Link
                  to="/product/$slug"
                  params={{ slug: product.slug }}
                  onClick={onClose}
                  className="mt-3 block text-center text-xs font-medium text-primary hover-underline"
                >
                  View full product details →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════════════
   PRODUCT CARD — luxury redesign
═══════════════════════════════════════════════════ */
export function ProductCard({ product }: { product: Product }) {
  const { wishlist, toggleWishlist, addToCart, currentUser } = useShop();
  const isSaved = wishlist.includes(product.id);
  const image = product.images[0];
  const hoverImage = product.images[1];
  const [authModal, setAuthModal] = useState<"cart" | "wishlist" | null>(null);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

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
      <QuickViewModal
        product={product}
        open={quickViewOpen}
        onClose={() => setQuickViewOpen(false)}
      />
      <article className="group min-w-0 animate-fade-up shimmer-card relative flex flex-col justify-between h-full">
        <div>
          {/* Image container */}
          <div className="product-photo relative overflow-hidden bg-secondary rounded-2xl card-luxury aspect-[4/5]">
            {!imageLoaded && (
              <div className="absolute inset-0 bg-secondary/80 skeleton-pulse pointer-events-none" />
            )}
            <Link to="/product/$slug" params={{ slug: product.slug }} aria-label={`View ${product.name}`}>
              {image && (
                <img
                  src={image}
                  alt={product.name}
                  onLoad={() => setImageLoaded(true)}
                  className={`size-full object-cover transition-all duration-700 group-hover:scale-[1.07] ${
                    hoverImage ? "group-hover:opacity-0" : ""
                  } ${
                    imageLoaded ? "opacity-100" : "opacity-0"
                  }`}
                  loading="lazy"
                />
              )}
              {hoverImage && (
                <img
                  src={hoverImage}
                  alt={`${product.name} alternate view`}
                  className="absolute inset-0 size-full object-cover transition-all duration-700 opacity-0 group-hover:opacity-100 group-hover:scale-[1.07]"
                  loading="lazy"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            </Link>

            {/* Badges */}
            <div className="absolute left-2.5 top-2.5 sm:left-3 sm:top-3 flex flex-col gap-1.5">
              {product.discount > 0 && (
                <span className="badge-pill bg-rose text-white shadow-sm text-[9px] sm:text-[10px]">
                  -{product.discount}%
                </span>
              )}
              {product.bestSeller && (
                <span className="badge-pill bg-primary text-primary-foreground shadow-sm text-[9px] sm:text-[10px]">
                  Best seller
                </span>
              )}
            </div>

            {/* Multiple photos indicator if more than 1 photo */}
            {product.images.length > 1 && (
              <div className="absolute left-2.5 bottom-2.5 sm:left-3 sm:bottom-3 z-10 pointer-events-none rounded-full bg-black/60 px-2 py-0.5 text-[9px] font-medium text-white backdrop-blur-xs">
                {product.images.length} photos
              </div>
            )}

            {/* Action buttons (top right: wishlist & quick view) */}
            <div className="absolute right-2.5 top-2.5 sm:right-3 sm:top-3 flex flex-col gap-1.5 z-10">
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
                className="size-8 rounded-full bg-background/90 border-0 shadow-md transition-all duration-200 hover:scale-110 hover:bg-background"
                onClick={handleWishlist}
              >
                <Heart
                  className={`size-3.5 transition-all duration-300 ${
                    isSaved ? "fill-rose text-rose scale-110" : "text-foreground/70"
                  }`}
                />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={`Quick view ${product.name}`}
                className="size-8 rounded-full bg-background/90 border-0 shadow-md opacity-100 sm:opacity-0 sm:translate-x-2 sm:group-hover:opacity-100 sm:group-hover:translate-x-0 transition-all duration-200 hover:scale-110 hover:bg-background"
                onClick={() => setQuickViewOpen(true)}
              >
                <Eye className="size-3.5 text-foreground/70" />
              </Button>
            </div>

            {/* Bottom hover bar: Quick view + Add to cart (Desktop) */}
            <div className="absolute inset-x-3 bottom-3 hidden sm:flex gap-2 translate-y-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 focus-within:translate-y-0 focus-within:opacity-100">
              <Button
                type="button"
                size="sm"
                variant="secondary"
                className="px-3 rounded-xl shadow-md text-xs font-semibold backdrop-blur-md bg-background/90 hover:bg-background"
                onClick={() => setQuickViewOpen(true)}
              >
                Quick view
              </Button>
              <Button
                type="button"
                size="sm"
                className="flex-1 shadow-lg gap-1.5 rounded-xl text-xs font-semibold"
                onClick={handleAddToCart}
              >
                <ShoppingCart className="size-3.5" /> Add
              </Button>
            </div>
          </div>

          {/* Product info */}
          <Link to="/product/$slug" params={{ slug: product.slug }} className="mt-3 block group/title">
            <span className="text-[10px] uppercase text-muted-foreground tracking-widest">{product.category}</span>
            <span className="mt-0.5 block text-sm font-semibold transition-colors duration-200 group-hover/title:text-primary leading-snug line-clamp-1">
              {product.name}
            </span>
          </Link>

          <div className="mt-1.5 flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-sm font-bold text-foreground">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice > product.price && (
                <span className="text-[11px] text-muted-foreground line-through">{formatPrice(product.originalPrice)}</span>
              )}
            </div>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Star className="size-3 fill-rose text-rose" />
              {product.rating.toFixed(1)}
            </span>
          </div>
        </div>

        {/* Mobile immediate Add to Cart button */}
        <div className="mt-2.5 sm:hidden">
          <Button
            type="button"
            size="sm"
            disabled={product.stock < 1}
            className="w-full h-8 rounded-xl text-xs font-semibold gap-1.5 shadow-sm active:scale-95 transition-transform"
            onClick={handleAddToCart}
          >
            <ShoppingCart className="size-3.5" />
            {product.stock < 1 ? "Sold out" : "Add to cart"}
          </Button>
        </div>
      </article>
    </>
  );
}

/* ═══════════════════════════════════════════════════
   PRODUCT SKELETONS
═══════════════════════════════════════════════════ */
export function ProductCardSkeleton() {
  return (
    <div className="min-w-0 rounded-2xl border border-border bg-card p-3 animate-pulse flex flex-col justify-between">
      <div>
        <div className="aspect-[4/5] w-full rounded-xl bg-secondary/80 skeleton-pulse" />
        <div className="mt-3 space-y-2">
          <div className="h-2.5 w-14 rounded bg-secondary/70" />
          <div className="h-4 w-4/5 rounded bg-secondary/70" />
          <div className="flex items-center justify-between pt-1">
            <div className="h-4 w-12 rounded bg-secondary/70" />
            <div className="h-3 w-8 rounded bg-secondary/70" />
          </div>
        </div>
      </div>
      <div className="h-8 w-full rounded-xl bg-secondary/60 sm:hidden mt-2.5" />
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-6 sm:gap-y-9 lg:grid-cols-4 lg:gap-y-12">
      {Array.from({ length: count }, (_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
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
