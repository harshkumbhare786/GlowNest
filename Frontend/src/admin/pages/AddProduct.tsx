import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { ArrowLeft, ImagePlus, Link2, Save, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { useAdminData } from "@/admin/context/AdminDataContext";
import type { AdminProductStatus } from "@/admin/types";
import { fallbackImage, skinTypes } from "@/data/products";
import { authApi } from "@/lib/api";

type ImageTab = "upload" | "url";

export function AdminAddProductPage() {
  const navigate = useNavigate();
  const searchParams = useSearch({ strict: false }) as { edit?: string };
  const editId = searchParams?.edit;

  const { products, categories, createProduct, editProduct } = useAdminData();
  const editingProduct = editId ? products.find((p) => p.id === editId) : undefined;

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(categories[0] ?? "Face Wash");
  const [imageUrl, setImageUrl] = useState(fallbackImage);
  const [price, setPrice] = useState("799");
  const [originalPrice, setOriginalPrice] = useState("999");
  const [stock, setStock] = useState("25");
  const [sku, setSku] = useState("");
  const [brand, setBrand] = useState("GlowNest Botanicals");
  const [selectedSkinTypes, setSelectedSkinTypes] = useState<string[]>(["Normal"]);
  const [ingredientsText, setIngredientsText] = useState("Aloe vera, Glycerin, Green tea");
  const [benefitsText, setBenefitsText] = useState("Gentle daily hydration\nSupports skin barrier");
  const [usageInstructions, setUsageInstructions] = useState(
    "Apply gently onto clean skin morning and evening.",
  );
  const [status, setStatus] = useState<AdminProductStatus>("Active");
  const [featured, setFeatured] = useState(false);
  const [bestSeller, setBestSeller] = useState(false);
  const [error, setError] = useState("");
  const [imageTab, setImageTab] = useState<ImageTab>("upload");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!editingProduct) return;
    setName(editingProduct.name);
    setDescription(editingProduct.description);
    setCategory(editingProduct.category);
    setImageUrl(editingProduct.images[0] ?? fallbackImage);
    setPrice(String(editingProduct.price));
    setOriginalPrice(String(editingProduct.originalPrice));
    setStock(String(editingProduct.stock));
    setSku(editingProduct.sku);
    setBrand(editingProduct.brand);
    setSelectedSkinTypes(editingProduct.skinType);
    setIngredientsText(editingProduct.ingredients.join(", "));
    setBenefitsText(editingProduct.benefits.join("\n"));
    setUsageInstructions(editingProduct.usageInstructions);
    setStatus(editingProduct.status);
    setFeatured(editingProduct.featured);
    setBestSeller(editingProduct.bestSeller);
  }, [editingProduct]);

  const numericPrice = Number(price) || 0;
  const numericOriginal = Number(originalPrice) || numericPrice;
  const computedDiscount =
    numericOriginal > numericPrice && numericOriginal > 0
      ? Math.round(((numericOriginal - numericPrice) / numericOriginal) * 100)
      : 0;

  function toggleSkinType(type: string) {
    setSelectedSkinTypes((prev) =>
      prev.includes(type) ? prev.filter((item) => item !== type) : [...prev, type],
    );
  }

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowed.includes(file.type)) {
      toast.error("Only JPG, PNG, WEBP, or GIF images are supported.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5 MB.");
      return;
    }

    setUploading(true);
    try {
      const result = await authApi.uploadImage(file, "glownest/products");
      setImageUrl(result.url);
      toast.success("Image uploaded to Cloudinary.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      // reset so the same file can be re-selected
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (name.trim().length < 2) {
      setError("Product name must be at least 2 characters.");
      return;
    }
    if (description.trim().length < 10) {
      setError("Product description must be at least 10 characters.");
      return;
    }
    if (numericPrice <= 0) {
      setError("Product price must be greater than 0.");
      return;
    }
    if (Number(stock) < 0 || Number.isNaN(Number(stock))) {
      setError("Stock quantity cannot be negative.");
      return;
    }
    if (selectedSkinTypes.length === 0) {
      setError("Select at least one suitable skin type.");
      return;
    }

    const payload = {
      name: name.trim(),
      description: description.trim(),
      category,
      images: [imageUrl.trim() || fallbackImage],
      price: numericPrice,
      originalPrice: Math.max(numericPrice, numericOriginal),
      discount: computedDiscount,
      stock: Math.round(Number(stock)),
      sku: sku.trim() || `GN-${category.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-3)}`,
      brand: brand.trim() || "GlowNest Botanicals",
      skinType: selectedSkinTypes,
      ingredients: ingredientsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      benefits: benefitsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      usageInstructions: usageInstructions.trim(),
      status,
      featured,
      bestSeller,
    };

    if (editingProduct) {
      editProduct(editingProduct.id, payload);
      toast.success(`Updated "${payload.name}"`);
    } else {
      createProduct(payload);
      toast.success(`Added "${payload.name}" to catalog`);
    }

    void navigate({ to: "/admin/products" });
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => void navigate({ to: "/admin/products" })}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2D9CB] bg-white px-3.5 py-2 text-xs font-medium text-[#254C3A] hover:bg-[#F1E9DE]"
        >
          <ArrowLeft className="size-3.5" /> Back to Products
        </button>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#254C3A] px-5 py-2.5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#1C3B2D]"
        >
          <Save className="size-3.5" />
          {editingProduct ? "Save Changes" : "Publish Product"}
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-[#EDC8C3] bg-[#FDF2F1] px-4 py-3 text-xs font-medium text-[#B94A40]">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-5 rounded-2xl border border-[#E6DFD3] bg-white p-5 lg:col-span-2">
          <h2 className="font-display text-xl font-semibold text-[#254C3A]">
            {editingProduct ? "Edit Product Details" : "New Product Information"}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[#465349]">Product Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Botanical Barrier Gel Wash"
                className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs focus:border-[#254C3A] focus:outline-none"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[#465349]">Description *</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe texture, formulation benefits, and ritual role..."
                className="w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] p-3 text-xs focus:border-[#254C3A] focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#465349]">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs focus:border-[#254C3A] focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#465349]">Brand</label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs focus:border-[#254C3A] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#465349]">Selling Price (₹) *</label>
              <input
                type="number"
                min="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs focus:border-[#254C3A] focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#465349]">Original Price (₹)</label>
              <input
                type="number"
                min="1"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs focus:border-[#254C3A] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#465349]">Discount (%)</label>
              <input
                type="text"
                readOnly
                value={`${computedDiscount}%`}
                className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#F1E9DE]/60 px-3 text-xs font-semibold text-[#254C3A]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#465349]">Stock Quantity *</label>
              <input
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs focus:border-[#254C3A] focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#465349]">SKU</label>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="Auto-generated if blank"
                className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs focus:border-[#254C3A] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#465349]">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as AdminProductStatus)}
                className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs focus:border-[#254C3A] focus:outline-none"
              >
                <option value="Active">Active</option>
                <option value="Draft">Draft</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#465349]">Suitable Skin Types *</label>
            <div className="flex flex-wrap gap-2">
              {skinTypes.map((type) => {
                const active = selectedSkinTypes.includes(type);
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => toggleSkinType(type)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      active
                        ? "border-[#254C3A] bg-[#254C3A] text-[#FAF7F2]"
                        : "border-[#E2D9CB] bg-[#FAF7F2] text-[#465349] hover:bg-[#F1E9DE]"
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#465349]">
              Ingredients (comma-separated)
            </label>
            <input
              type="text"
              value={ingredientsText}
              onChange={(e) => setIngredientsText(e.target.value)}
              className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs focus:border-[#254C3A] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#465349]">
              Product Benefits (one per line)
            </label>
            <textarea
              rows={3}
              value={benefitsText}
              onChange={(e) => setBenefitsText(e.target.value)}
              className="w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] p-3 text-xs focus:border-[#254C3A] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#465349]">Usage Instructions</label>
            <textarea
              rows={2}
              value={usageInstructions}
              onChange={(e) => setUsageInstructions(e.target.value)}
              className="w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] p-3 text-xs focus:border-[#254C3A] focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-2xl border border-[#E6DFD3] bg-white p-5">
            <h3 className="font-display text-lg font-semibold text-[#254C3A]">Product Image</h3>

            {/* Preview */}
            <div className="mt-3 overflow-hidden rounded-xl border border-[#E6DFD3] bg-[#FAF7F2]">
              <img
                src={imageUrl || fallbackImage}
                alt="Product preview"
                onError={(e) => { e.currentTarget.src = fallbackImage; }}
                className="aspect-square w-full object-cover"
              />
            </div>

            {/* Clear button */}
            {imageUrl && imageUrl !== fallbackImage && (
              <button
                type="button"
                onClick={() => setImageUrl(fallbackImage)}
                className="mt-2 flex items-center gap-1 text-[11px] text-[#B94A40] hover:underline"
              >
                <X className="size-3" /> Remove image
              </button>
            )}

            {/* Tab switcher */}
            <div className="mt-4 flex rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] p-1">
              <button
                type="button"
                onClick={() => setImageTab("upload")}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-colors ${
                  imageTab === "upload"
                    ? "bg-[#254C3A] text-[#FAF7F2]"
                    : "text-[#4D5B50] hover:text-[#254C3A]"
                }`}
              >
                <Upload className="size-3.5" /> Upload File
              </button>
              <button
                type="button"
                onClick={() => setImageTab("url")}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-colors ${
                  imageTab === "url"
                    ? "bg-[#254C3A] text-[#FAF7F2]"
                    : "text-[#4D5B50] hover:text-[#254C3A]"
                }`}
              >
                <Link2 className="size-3.5" /> Image URL
              </button>
            </div>

            {/* Upload tab */}
            {imageTab === "upload" && (
              <div className="mt-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#C7D9CE] bg-[#F5FAF7] py-6 text-xs text-[#4D5B50] transition-colors hover:border-[#254C3A] hover:bg-[#EDF5F0] disabled:opacity-60"
                >
                  <ImagePlus className="size-6 text-[#254C3A]" />
                  {uploading ? (
                    <span className="font-medium text-[#254C3A]">Uploading to Cloudinary…</span>
                  ) : (
                    <>
                      <span className="font-medium text-[#254C3A]">Click to choose a file</span>
                      <span className="text-[11px] text-[#8A9E8F]">JPG, PNG, WEBP · max 5 MB</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* URL tab */}
            {imageTab === "url" && (
              <div className="mt-3">
                <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-[#465349]">
                  <Link2 className="size-3.5" /> Paste image URL
                </label>
                <input
                  type="url"
                  value={imageUrl === fallbackImage ? "" : imageUrl}
                  onChange={(e) => setImageUrl(e.target.value || fallbackImage)}
                  placeholder="https://example.com/image.jpg"
                  className="mt-1 h-9 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs focus:border-[#254C3A] focus:outline-none"
                />
              </div>
            )}
          </div>

          <div className="space-y-3 rounded-2xl border border-[#E6DFD3] bg-white p-5">
            <h3 className="font-display text-lg font-semibold text-[#254C3A]">Merchandising</h3>
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#F1E9DE] bg-[#FAF7F2] p-3 text-xs">
              <span className="font-medium text-[#254C3A]">Featured Product</span>
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="size-4 accent-[#254C3A]"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#F1E9DE] bg-[#FAF7F2] p-3 text-xs">
              <span className="font-medium text-[#254C3A]">Best Seller Badge</span>
              <input
                type="checkbox"
                checked={bestSeller}
                onChange={(e) => setBestSeller(e.target.checked)}
                className="size-4 accent-[#254C3A]"
              />
            </label>
          </div>
        </div>
      </div>
    </form>
  );
}
