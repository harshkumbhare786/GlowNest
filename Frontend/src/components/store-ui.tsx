import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Heart,
  Instagram,
  Leaf,
  LayoutDashboard,
  Menu,
  Search,
  ShoppingCart,
  Sparkles,
  Star,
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

function AnnouncementBar() {
  return (
    <div className="bg-primary px-4 py-2 text-center text-xs text-primary-foreground tracking-wide">
      ✦ A little love for your routine — complimentary delivery on orders over ₹1,499 ✦
    </div>
  );
}

function Navbar() {
  const { cart, wishlist, products, currentUser, setSearchTerm } = useShop();
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearchTerm(search.trim());
    setMobileOpen(false);
    void navigate({ to: "/shop" });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur transition-all duration-300">
      <div className="store-container flex min-h-20 items-center justify-between gap-5">
        <Button
          className="lg:hidden"
          variant="ghost"
          size="icon"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          <span
            className="transition-transform duration-300"
            style={{ display: "inline-flex", transform: mobileOpen ? "rotate(90deg)" : "rotate(0deg)" }}
          >
            {mobileOpen ? <X /> : <Menu />}
          </span>
        </Button>
        <Link to="/" className="flex shrink-0 flex-col leading-none group" aria-label="GlowNest home">
          <span className="font-display text-3xl font-semibold tracking-normal transition-opacity duration-200 group-hover:opacity-80">
            glownest
          </span>
          <span className="mt-1 text-[9px] uppercase text-muted-foreground">skin, in season</span>
        </Link>
        <nav className="hidden items-center gap-7 text-sm lg:flex" aria-label="Main navigation">
          {[
            { to: "/shop", label: "Shop all" },
            { to: "/shop", label: "Face care" },
            { to: "/about", label: "Our story" },
            { to: "/contact", label: "Contact" },
          ].map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className="hover-underline relative text-sm transition-colors duration-200 hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1 sm:gap-2">
          <form
            onSubmit={submitSearch}
            className="hidden w-44 items-center border-b border-border sm:flex xl:w-56 focus-within:border-primary transition-colors duration-200"
          >
            <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <Input
              aria-label="Search products"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Find your ritual"
              className="h-9 border-0 bg-transparent px-2 text-xs shadow-none focus-visible:ring-0"
            />
          </form>
          <Button
            asChild
            variant="ghost"
            size="icon"
            aria-label={`Wishlist, ${wishlist.length} items`}
            className="transition-transform duration-200 hover:scale-110"
          >
            <Link to="/wishlist"><Heart /></Link>
          </Button>
          <Button
            asChild
            variant="ghost"
            size="icon"
            aria-label={`Shopping cart, ${cartCount} items`}
            className="relative transition-transform duration-200 hover:scale-110"
          >
            <Link to="/cart">
              <ShoppingCart />
              {cartCount > 0 && (
                <span className="animate-gentle-pulse absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-rose text-[9px] text-primary-foreground font-bold">
                  {cartCount}
                </span>
              )}
            </Link>
          </Button>
          <Button
            asChild
            variant="ghost"
            size="icon"
            aria-label={currentUser ? "My account" : "Sign in"}
            className="transition-transform duration-200 hover:scale-110"
          >
            <Link to={currentUser ? "/account" : "/login"}>
              {currentUser?.avatar ? (
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="size-7 rounded-full border border-border object-cover ring-2 ring-transparent hover:ring-primary transition-all duration-200"
                />
              ) : (
                <UserRound />
              )}
            </Link>
          </Button>
          <Button
            asChild
            variant="ghost"
            size="sm"
            aria-label="Admin console"
            title="Admin console"
            className="hidden items-center gap-1.5 px-2.5 text-xs font-medium sm:flex transition-all duration-200 hover:scale-105 hover:bg-primary/10"
          >
            <Link to="/admin">
              <LayoutDashboard className="size-4" />
              <span>Admin</span>
            </Link>
          </Button>
          <Button
            asChild
            variant="ghost"
            size="icon"
            aria-label="Admin console"
            title="Admin console"
            className="sm:hidden transition-transform duration-200 hover:scale-110"
          >
            <Link to="/admin"><LayoutDashboard className="size-5" /></Link>
          </Button>
        </div>
      </div>
      {mobileOpen && (
        <div className="animate-fade-up border-t border-border bg-background px-5 py-4 lg:hidden">
          <form
            onSubmit={submitSearch}
            className="mb-4 flex items-center gap-2 border-b border-border focus-within:border-primary transition-colors duration-200"
          >
            <Search className="size-4 text-muted-foreground" />
            <Input
              aria-label="Search products"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Find your ritual"
              className="border-0 shadow-none focus-visible:ring-0"
            />
            <Button type="submit" variant="ghost" size="icon" aria-label="Search"><ArrowRight /></Button>
          </form>
          <div className="stagger grid gap-3 text-sm">
            <Link onClick={() => setMobileOpen(false)} to="/shop" className="hover:text-primary transition-colors duration-200">
              Shop all <span className="text-muted-foreground">· {products.length} essentials</span>
            </Link>
            <Link onClick={() => setMobileOpen(false)} to="/about" className="hover:text-primary transition-colors duration-200">Our story</Link>
            <Link onClick={() => setMobileOpen(false)} to="/contact" className="hover:text-primary transition-colors duration-200">Contact</Link>
            <Link
              onClick={() => setMobileOpen(false)}
              to="/admin"
              className="flex items-center gap-2 font-medium hover:text-primary transition-colors duration-200"
            >
              <LayoutDashboard className="size-4" />Admin console
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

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
    <footer className="mt-20 border-t border-border bg-secondary/55">
      <div className="store-container grid gap-12 py-14 md:grid-cols-[1.2fr_1fr_1fr_1.4fr]">
        <div>
          <Link to="/" className="font-display text-3xl font-semibold transition-opacity duration-200 hover:opacity-80">glownest</Link>
          <p className="mt-3 max-w-xs text-sm leading-6 text-muted-foreground">Thoughtful skincare for the moments that make up your day.</p>
          <Button asChild className="mt-4" variant="ghost" size="icon" aria-label="Visit GlowNest on Instagram">
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noreferrer"
              className="transition-transform duration-200 hover:scale-110 hover:text-rose"
            >
              <Instagram />
            </a>
          </Button>
        </div>
        <div>
          <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-muted-foreground">Explore</h2>
          <div className="grid gap-3 text-sm text-muted-foreground">
            <Link to="/shop" className="hover-underline w-fit transition-colors duration-200 hover:text-foreground">Shop all</Link>
            <Link to="/about" className="hover-underline w-fit transition-colors duration-200 hover:text-foreground">Our story</Link>
            <Link to="/contact" className="hover-underline w-fit transition-colors duration-200 hover:text-foreground">Get in touch</Link>
          </div>
        </div>
        <div>
          <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-muted-foreground">Your account</h2>
          <div className="grid gap-3 text-sm text-muted-foreground">
            <Link to="/account" className="hover-underline w-fit transition-colors duration-200 hover:text-foreground">My account</Link>
            <Link to="/wishlist" className="hover-underline w-fit transition-colors duration-200 hover:text-foreground">Wishlist</Link>
            <Link to="/cart" className="hover-underline w-fit transition-colors duration-200 hover:text-foreground">Shopping cart</Link>
          </div>
        </div>
        <div>
          <h2 className="font-display text-2xl">Notes from the nest</h2>
          <p className="mt-2 text-sm text-muted-foreground">New rituals, gentle reminders, and the occasional treat.</p>
          {subscribed ? (
            <p className="mt-4 text-sm font-medium text-primary animate-fade-up">✓ You're on the list — thank you!</p>
          ) : (
            <form onSubmit={subscribe} className="mt-4 flex gap-2">
              <Input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Your email address"
                aria-label="Your email address"
                className="transition-all duration-200 focus:ring-2 focus:ring-primary/30"
              />
              <Button type="submit" size="icon" aria-label="Subscribe to newsletter" className="transition-transform duration-200 hover:scale-105">
                <ArrowRight />
              </Button>
            </form>
          )}
        </div>
      </div>
      <div className="store-container flex flex-wrap items-center justify-between gap-3 border-t border-border py-5 text-xs text-muted-foreground">
        <span>© 2026 GlowNest. Made with care for your skin.</span>
        <span>Thoughtful formulas · Kind to skin · Always yours</span>
      </div>
    </footer>
  );
}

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
      <article className="group min-w-0 animate-fade-up">
        <div className="product-photo relative overflow-hidden bg-secondary rounded-sm">
          <Link to="/product/$slug" params={{ slug: product.slug }} aria-label={`View ${product.name}`}>
            {image && (
              <img
                src={image}
                alt={product.name}
                className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                loading="lazy"
              />
            )}
            <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
          </Link>
          {product.discount > 0 && (
            <span className="absolute left-3 top-3 bg-background px-2 py-1 text-[10px] font-semibold shadow-sm">
              -{product.discount}%
            </span>
          )}
          {product.bestSeller && (
            <span
              className="absolute left-3 bg-primary text-primary-foreground px-2 py-1 text-[10px] font-semibold shadow-sm"
              style={{ top: product.discount > 0 ? "2rem" : "0.75rem" }}
            >
              Best seller
            </span>
          )}
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
            className="absolute right-3 top-3 bg-background/90 transition-all duration-200 hover:scale-110 hover:bg-background"
            onClick={handleWishlist}
          >
            <Heart className={isSaved ? "fill-current text-rose transition-all duration-200" : "transition-all duration-200"} />
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100 shadow-lg gap-1.5"
            onClick={handleAddToCart}
          >
            <ShoppingCart className="size-3.5" /> Add to cart
          </Button>
        </div>
        <Link to="/product/$slug" params={{ slug: product.slug }} className="mt-3 block group/title">
          <span className="text-[10px] uppercase text-muted-foreground tracking-wider">{product.category}</span>
          <span className="mt-1 block font-medium transition-colors duration-200 group-hover/title:text-primary">{product.name}</span>
        </Link>
        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold transition-colors duration-200 group-hover:text-primary">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-xs text-muted-foreground line-through">{formatPrice(product.originalPrice)}</span>
            )}
          </div>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Star className="size-3 fill-current text-rose" />{product.rating.toFixed(1)}
          </span>
        </div>
      </article>
    </>
  );
}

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

export function SectionHeading({ eyebrow, title, copy, action }: { eyebrow: string; title: string; copy?: string; action?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4 md:mb-9">
      <div className="max-w-2xl">
        <span className="eyebrow"><Sparkles className="size-3.5" />{eyebrow}</span>
        <h2 className="store-heading mt-3">{title}</h2>
        {copy && <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">{copy}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageHeading({ eyebrow, title, copy }: { eyebrow: string; title: string; copy?: string }) {
  return (
    <div className="mb-8 border-b border-border pb-7 md:mb-10">
      <span className="eyebrow"><Leaf className="size-3.5" />{eyebrow}</span>
      <h1 className="store-heading mt-3">{title}</h1>
      {copy && <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">{copy}</p>}
    </div>
  );
}

export function EmptyState({ icon, title, copy, action }: { icon: ReactNode; title: string; copy: string; action?: ReactNode }) {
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

export function QuantityStepper({ value, onChange, max = 99 }: { value: number; onChange: (value: number) => void; max?: number }) {
  return (
    <div className="inline-flex h-9 items-center border border-border rounded-sm overflow-hidden">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-8 transition-colors duration-150 hover:bg-secondary"
        aria-label="Decrease quantity"
        onClick={() => onChange(Math.max(1, value - 1))}
      >
        <span aria-hidden="true">−</span>
      </Button>
      <span className="w-8 text-center text-sm tabular-nums font-medium" aria-live="polite">{value}</span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-8 transition-colors duration-150 hover:bg-secondary"
        aria-label="Increase quantity"
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        <span aria-hidden="true">+</span>
      </Button>
    </div>
  );
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value));
}

export function ToastButton({ children, message }: { children: ReactNode; message: string }) {
  return <Button type="button" variant="outline" onClick={() => toast.success(message)}>{children}</Button>;
}
