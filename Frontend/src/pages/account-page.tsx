import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Heart,
  ImagePlus,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  PackageCheck,
  Phone,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { useShop } from "@/components/shop-provider";
import { EmptyState } from "@/components/store-ui";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatPrice } from "@/lib/commerce";

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
const ACCEPTED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "GN";
}

export function AccountPage() {
  const {
    currentUser,
    hydrated,
    orders,
    wishlist,
    updateCurrentUser,
    uploadAvatar,
    removeAvatar,
    saveAddress,
    removeSavedAddress,
    logout,
    syncOrders,
  } = useShop();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [house, setHouse] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [pin, setPin] = useState("");

  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState("");

  /* Sync orders from backend on mount or user change */
  useEffect(() => {
    if (currentUser?.id) {
      void syncOrders();
    }
  }, [currentUser?.id, syncOrders]);

  useEffect(() => {
    if (!currentUser) return;
    setName(currentUser.name);
    setPhone(currentUser.phone);
  }, [currentUser]);

  if (!hydrated) {
    return (
      <div className="store-container py-12" aria-busy="true">
        <div className="h-52 animate-pulse rounded-2xl bg-muted" />
        <div className="mt-8 h-72 animate-pulse rounded-2xl bg-muted" />
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="store-container py-10 md:py-14">
        <EmptyState
          icon={<UserRound />}
          title="Sign in to view your account"
          copy="Access your profile photo, saved delivery addresses, and order history."
          action={
            <Button asChild>
              <Link to="/login">
                Sign in or create account <ArrowRight />
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  const myOrders = orders.filter(
    (order) => order.customer.email.toLowerCase() === currentUser.email.toLowerCase(),
  );
  const savedAddresses = currentUser.addresses ?? [];
  const displayedAvatar = avatarPreview || currentUser.avatar;

  async function processAvatarFile(file: File) {
    setUploadError("");
    if (!ACCEPTED_TYPES.has(file.type)) {
      const msg = "Please choose a JPG, PNG, WebP, or GIF image.";
      setUploadError(msg);
      toast.error(msg);
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      const msg = "Image must be 5 MB or smaller.";
      setUploadError(msg);
      toast.error(msg);
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setAvatarPreview(previewUrl);
    setIsUploadingAvatar(true);

    try {
      await uploadAvatar(file);
      toast.success("Profile photo uploaded to Cloudinary.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not upload profile photo.";
      setUploadError(msg);
      toast.error(msg);
    } finally {
      setIsUploadingAvatar(false);
      setAvatarPreview(null);
      URL.revokeObjectURL(previewUrl);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) void processAvatarFile(file);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) void processAvatarFile(file);
  }

  async function handleRemoveAvatar() {
    setUploadError("");
    setIsUploadingAvatar(true);
    try {
      await removeAvatar();
      toast.success("Profile photo removed.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not remove profile photo.");
    } finally {
      setIsUploadingAvatar(false);
    }
  }

  function handleProfileSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateCurrentUser({ name: name.trim(), phone: phone.trim() });
    toast.success("Profile details saved.");
  }

  function handleAddAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    saveAddress({
      house: house.trim(),
      street: street.trim(),
      city: city.trim(),
      state: stateName.trim(),
      pin: pin.trim(),
    });
    setHouse("");
    setStreet("");
    setCity("");
    setStateName("");
    setPin("");
    toast.success("Address saved.");
  }

  return (
    <div className="store-container py-8 md:py-12">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        aria-label="Upload profile photo"
        onChange={handleFileChange}
      />

      {/* Profile Hero Window */}
      <section className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-sage/80 via-blush/35 to-card p-6 shadow-sm sm:p-9">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            {/* Interactive Cloudinary Avatar */}
            <div
              onDragOver={(event) => {
                event.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`group relative w-fit rounded-full p-1 transition-all ${
                isDragging ? "ring-2 ring-primary ring-offset-2" : ""
              }`}
            >
              <Avatar className="size-24 border-2 border-background shadow-md sm:size-28">
                {displayedAvatar && (
                  <AvatarImage
                    src={displayedAvatar}
                    alt={`${currentUser.name}'s profile photo`}
                    className="object-cover"
                  />
                )}
                <AvatarFallback className="bg-primary text-xl font-semibold text-primary-foreground">
                  {getInitials(currentUser.name)}
                </AvatarFallback>
              </Avatar>

              <button
                type="button"
                disabled={isUploadingAvatar}
                onClick={() => fileInputRef.current?.click()}
                aria-label="Change profile photo"
                className="absolute bottom-1 right-1 flex size-9 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-sm transition-transform hover:scale-105 hover:bg-primary hover:text-primary-foreground disabled:opacity-60"
              >
                {isUploadingAvatar ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Camera className="size-4" />
                )}
              </button>
            </div>

            <div>
              <span className="eyebrow">
                <Sparkles className="size-3.5" />
                GlowNest Member Profile
              </span>
              <h1 className="store-heading mt-2">{currentUser.name}</h1>

              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/80 px-3 py-1 text-foreground">
                  <Mail className="size-3.5 text-primary" />
                  {currentUser.email}
                </span>
                {currentUser.phone && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/80 px-3 py-1 text-foreground">
                    <Phone className="size-3.5 text-primary" />
                    {currentUser.phone}
                  </span>
                )}
                <Badge variant="secondary">
                  {currentUser.provider === "google" ? "Google Account" : "Email Account"}
                </Badge>
                {currentUser.role === "admin" && <Badge>Admin</Badge>}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={isUploadingAvatar}
                  className="bg-background/90"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {isUploadingAvatar ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <ImagePlus className="size-3.5" />
                  )}
                  {currentUser.avatar ? "Change photo" : "Upload photo"}
                </Button>
                {currentUser.avatar && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled={isUploadingAvatar}
                    onClick={() => void handleRemoveAvatar()}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                    Remove
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start md:self-center">
            {currentUser.role === "admin" && (
              <Button asChild variant="outline" className="bg-background/90">
                <Link to="/admin">Open admin</Link>
              </Button>
            )}
            <Button asChild variant="outline" className="bg-background/90">
              <Link to="/shop">
                Shop skincare <ArrowRight />
              </Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              className="bg-background/90"
              onClick={() => {
                logout();
                toast.success("Signed out.");
                void navigate({ to: "/login" });
              }}
            >
              <LogOut /> Sign out
            </Button>
          </div>
        </div>

        {/* Quick Stats Strip */}
        <div className="mt-7 grid gap-3 border-t border-border/70 pt-6 grid-cols-1 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-xl border border-border/70 bg-background/85 px-4 py-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <PackageCheck className="size-4" />
            </span>
            <div>
              <p className="text-lg font-semibold leading-none">{myOrders.length}</p>
              <p className="mt-1 text-xs text-muted-foreground">Orders placed</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-border/70 bg-background/85 px-4 py-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-rose/15 text-rose">
              <Heart className="size-4" />
            </span>
            <div>
              <p className="text-lg font-semibold leading-none">{wishlist.length}</p>
              <p className="mt-1 text-xs text-muted-foreground">Wishlist rituals</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-border/70 bg-background/85 px-4 py-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
              <MapPin className="size-4" />
            </span>
            <div>
              <p className="text-lg font-semibold leading-none">{savedAddresses.length}</p>
              <p className="mt-1 text-xs text-muted-foreground">Saved addresses</p>
            </div>
          </div>
        </div>
      </section>

      {uploadError && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Tabbed Profile Workspace */}
      <Tabs defaultValue="profile" className="mt-8">
        <TabsList className="grid w-full max-w-md grid-cols-3 overflow-x-auto">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="addresses">Addresses ({savedAddresses.length})</TabsTrigger>
          <TabsTrigger value="orders">Orders ({myOrders.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-6">
          <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
              <h2 className="font-display text-3xl">Personal details</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Keep your name and phone number up to date for smoother deliveries.
              </p>

              <form onSubmit={handleProfileSave} className="mt-5 grid gap-4">
                <label className="grid gap-1.5 text-xs font-medium">
                  Full name
                  <Input required value={name} onChange={(event) => setName(event.target.value)} />
                </label>

                <label className="grid gap-1.5 text-xs font-medium">
                  Email address
                  <div className="relative">
                    <Input disabled value={currentUser.email} className="pr-24" />
                    <span className="absolute inset-y-0 right-3 flex items-center gap-1 text-[11px] text-primary">
                      <CheckCircle2 className="size-3.5" />
                      Verified
                    </span>
                  </div>
                </label>

                <label className="grid gap-1.5 text-xs font-medium">
                  Phone number
                  <Input
                    type="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="+91 98765 43210"
                  />
                </label>

                <Button type="submit" className="mt-1 w-fit">
                  Save profile changes
                </Button>
              </form>
            </section>

            {/* Cloudinary Photo Dropzone Card */}
            <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
              <h2 className="font-display text-3xl">Profile photo</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Uploaded securely to Cloudinary and synced with your GlowNest account.
              </p>

              <div
                onDragOver={(event) => {
                  event.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`mt-5 flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
                  isDragging
                    ? "border-primary bg-primary/5"
                    : "border-border bg-muted/35 hover:border-primary/50"
                }`}
              >
                <Avatar className="size-20 border border-border shadow-xs">
                  {displayedAvatar && (
                    <AvatarImage
                      src={displayedAvatar}
                      alt={`${currentUser.name}'s profile photo`}
                      className="object-cover"
                    />
                  )}
                  <AvatarFallback className="bg-primary text-lg font-semibold text-primary-foreground">
                    {getInitials(currentUser.name)}
                  </AvatarFallback>
                </Avatar>

                <p className="mt-4 text-sm font-medium text-foreground">
                  {isUploadingAvatar ? "Uploading to Cloudinary..." : "Drag & drop a photo here"}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  JPG, PNG, WebP, or GIF up to 5 MB
                </p>

                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    disabled={isUploadingAvatar}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {isUploadingAvatar ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <ImagePlus className="size-4" />
                    )}
                    {isUploadingAvatar ? "Uploading..." : "Choose image"}
                  </Button>
                  {currentUser.avatar && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={isUploadingAvatar}
                      onClick={() => void handleRemoveAvatar()}
                    >
                      Remove
                    </Button>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="size-4 shrink-0 text-primary" />
                <span>Images are automatically cropped and optimized via Cloudinary.</span>
              </div>
            </section>
          </div>
        </TabsContent>

        <TabsContent value="addresses" className="mt-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
              <h2 className="font-display text-3xl">Saved addresses</h2>
              {savedAddresses.length > 0 ? (
                <div className="mt-4 grid gap-3">
                  {savedAddresses.map((address) => (
                    <div
                      key={address.id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-border bg-background p-4 text-xs"
                    >
                      <div className="flex items-start gap-2.5">
                        <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                        <div>
                          <p className="font-medium text-foreground">
                            {address.house}, {address.street}
                          </p>
                          <p className="mt-0.5 text-muted-foreground">
                            {address.city}, {address.state} — {address.pin}
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="Remove address"
                        onClick={() => {
                          removeSavedAddress(address.id);
                          toast.success("Address removed.");
                        }}
                      >
                        <Trash2 className="size-4 text-muted-foreground" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-muted-foreground">
                  No saved addresses yet. Add one on the right for faster checkout.
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
              <h2 className="font-display text-3xl">Add a new address</h2>
              <form onSubmit={handleAddAddress} className="mt-4 grid gap-3 sm:grid-cols-2">
                <Input
                  required
                  placeholder="House / flat no."
                  value={house}
                  onChange={(event) => setHouse(event.target.value)}
                />
                <Input
                  required
                  placeholder="Street"
                  value={street}
                  onChange={(event) => setStreet(event.target.value)}
                />
                <Input
                  required
                  placeholder="City"
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                />
                <Input
                  required
                  placeholder="State"
                  value={stateName}
                  onChange={(event) => setStateName(event.target.value)}
                />
                <Input
                  required
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  placeholder="PIN code (6 digits)"
                  value={pin}
                  onChange={(event) => setPin(event.target.value)}
                />
                <Button type="submit">Save address</Button>
              </form>
            </section>
          </div>
        </TabsContent>

        <TabsContent value="orders" className="mt-6">
          <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
            <h2 className="font-display text-3xl">Order history</h2>
            {myOrders.length === 0 ? (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5 text-sm text-muted-foreground">
                <span className="flex items-center gap-2">
                  <PackageCheck className="size-4 text-primary" />
                  You haven&apos;t placed any orders yet.
                </span>
                <Button asChild size="sm">
                  <Link to="/shop">
                    Explore skincare <ArrowRight />
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="mt-4 grid gap-4">
                {myOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-background p-4 text-sm"
                  >
                    <div>
                      <p className="font-medium text-foreground">Order {order.id}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString()} · {order.items.length} item(s) · {order.paymentMethod}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="secondary">{order.status}</Badge>
                      <span className="font-semibold">{formatPrice(order.total)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </TabsContent>
      </Tabs>
    </div>
  );
}
