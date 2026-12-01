import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Link2,
  Plus,
  Save,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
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
  const [images, setImages] = useState<string[]>([fallbackImage]);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [customImageUrl, setCustomImageUrl] = useState("");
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
  const [deliveryChargeMode, setDeliveryChargeMode] = useState<"free" | "custom">("free");
  const [deliveryChargeAmount, setDeliveryChargeAmount] = useState("49");
  const [error, setError] = useState("");
  const [imageTab, setImageTab] = useState<ImageTab>("upload");
  const [uploading, setUploading] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!editingProduct) return;
    setName(editingProduct.name);
    setDescription(editingProduct.description);
    setCategory(editingProduct.category);
    if (editingProduct.images && editingProduct.images.length > 0) {
      setImages(editingProduct.images);
    } else {
      setImages([fallbackImage]);
    }
    setSelectedImageIndex(0);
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
    const existingDelivery = editingProduct.deliveryCharge ?? 0;
    if (existingDelivery > 0) {
      setDeliveryChargeMode("custom");
      setDeliveryChargeAmount(String(existingDelivery));
    } else {
      setDeliveryChargeMode("free");
      setDeliveryChargeAmount("49");
    }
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

  // ── Multi-image actions ──────────────────────────────────────────────────
  function handleSetCover(index: number) {
    if (index === 0 || index >= images.length) return;
    setImages((prev) => {
      const target = prev[index];
      if (!target) return prev;
      const filtered = prev.filter((_, i) => i !== index);
      return [target, ...filtered];
    });
    setSelectedImageIndex(0);
    toast.success("Cover image updated.");
  }

  function handleMoveImage(index: number, direction: "left" | "right") {
    const targetIndex = direction === "left" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= images.length) return;
    setImages((prev) => {
      const copy = [...prev];
      const temp = copy[index];
      const target = copy[targetIndex];
      if (!temp || !target) return prev;
      copy[index] = target;
      copy[targetIndex] = temp;
      return copy;
    });
    setSelectedImageIndex(targetIndex);
  }

  function handleRemoveImage(index: number) {
    setImages((prev) => {
      if (prev.length <= 1) {
        return [fallbackImage];
      }
      return prev.filter((_, i) => i !== index);
    });
    setSelectedImageIndex((prev) => Math.max(0, Math.min(prev, images.length - 2)));
    toast.info("Image removed from gallery.");
  }

  function handleAddImageUrl(e?: FormEvent) {
    if (e) e.preventDefault();
    const url = customImageUrl.trim();
    if (!url) return;
    try {
      new URL(url);
    } catch {
      toast.error("Please enter a valid URL (e.g. https://...)");
      return;
    }

    setImages((prev) => {
      if (prev.length === 1 && prev[0] === fallbackImage) {
        return [url];
      }
      return [...prev, url];
    });
    setSelectedImageIndex(images.length === 1 && images[0] === fallbackImage ? 0 : images.length);
    setCustomImageUrl("");
    toast.success("Image URL added to gallery.");
  }

  async function handleFilesChange(e: ChangeEvent<HTMLInputElement>) {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);

    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    const validFiles: File[] = [];

    for (const file of files) {
      if (!allowed.includes(file.type)) {
        toast.error(`"${file.name}" is not a supported image (JPG, PNG, WEBP, GIF only).`);
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`"${file.name}" exceeds the 5 MB limit.`);
        continue;
      }
      validFiles.push(file);
    }

    if (validFiles.length === 0) {
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setUploading(true);
    setUploadProgressText(`Uploading ${validFiles.length} photo${validFiles.length > 1 ? "s" : ""}...`);

    try {
      let uploadedUrls: string[] = [];
      try {
        const batchResponse = await authApi.uploadImages(validFiles, "glownest/products");
        uploadedUrls = batchResponse.images.map((img) => img.url);
      } catch (batchErr) {
        console.warn("Batch upload failed, falling back to sequential:", batchErr);
        for (let i = 0; i < validFiles.length; i++) {
          const file = validFiles[i];
          if (!file) continue;
          setUploadProgressText(`Uploading ${i + 1} of ${validFiles.length}...`);
          const single = await authApi.uploadImage(file, "glownest/products");
          uploadedUrls.push(single.url);
        }
      }

      if (uploadedUrls.length > 0) {
        setImages((prev) => {
          if (prev.length === 1 && prev[0] === fallbackImage) {
            return uploadedUrls;
          }
          return [...prev, ...uploadedUrls];
        });
        toast.success(`Successfully uploaded ${uploadedUrls.length} photo${uploadedUrls.length > 1 ? "s" : ""}.`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      setUploadProgressText("");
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

    const cleanImages = images.map((img) => img.trim()).filter(Boolean);
    const finalImages = cleanImages.length > 0 ? cleanImages : [fallbackImage];

    const payload = {
      name: name.trim(),
      description: description.trim(),
      category,
      images: finalImages,
      price: numericPrice,
      originalPrice: Math.max(numericPrice, numericOriginal),
      discount: computedDiscount,
      stock: Math.round(Number(stock)),
      deliveryCharge:
        deliveryChargeMode === "custom"
          ? Math.max(0, Math.round(Number(deliveryChargeAmount) || 0))
          : 0,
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
      toast.success(`Updated "${payload.name}" with ${finalImages.length} photo${finalImages.length > 1 ? "s" : ""}`);
    } else {
      createProduct(payload);
      toast.success(`Added "${payload.name}" with ${finalImages.length} photo${finalImages.length > 1 ? "s" : ""}`);
    }

    void navigate({ to: "/admin/products" });
  }

  const activeDisplayImage = images[selectedImageIndex] ?? images[0] ?? fallbackImage;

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
        {/* Left Column: Product Information */}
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
                className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs text-[#254C3A] focus:border-[#254C3A] focus:outline-none"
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
              <label className="mb-1 block text-xs font-medium text-[#465349]">
                Selling Price (₹) *
              </label>
              <input
                type="number"
                min={1}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs focus:border-[#254C3A] focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#465349]">
                Original Price (₹)
              </label>
              <input
                type="number"
                min={0}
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
                className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#F1E9DE]/70 px-3 text-xs text-[#6E7A70]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#465349]">Stock Quantity *</label>
              <input
                type="number"
                min={0}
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
                className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs text-[#254C3A] focus:border-[#254C3A] focus:outline-none"
              >
                <option value="Active">Active</option>
                <option value="Draft">Draft</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-[#465349]">
              Suitable Skin Types *
            </label>
            <div className="flex flex-wrap gap-2">
              {skinTypes.map((type) => {
                const selected = selectedSkinTypes.includes(type);
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => toggleSkinType(type)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      selected
                        ? "bg-[#254C3A] text-[#FAF7F2]"
                        : "border border-[#E2D9CB] bg-white text-[#465349] hover:bg-[#F1E9DE]"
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

        {/* Right Column: Multiple Product Images Showcase (Amazon/Flipkart style) */}
        <div className="space-y-5">
          <div className="rounded-2xl border border-[#E6DFD3] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#254C3A]">
                  Product Showcase Photos
                </h3>
                <p className="text-[11px] text-[#6E7A70]">
                  {images.length} photo{images.length !== 1 ? "s" : ""} in gallery
                </p>
              </div>
              <span className="rounded-full bg-[#FAF7F2] px-2.5 py-0.5 text-[10px] font-semibold text-[#254C3A] border border-[#E2D9CB]">
                Multiple Photos
              </span>
            </div>

            {/* Active Highlight Preview */}
            <div className="relative mt-3 overflow-hidden rounded-2xl border border-[#E6DFD3] bg-[#FAF7F2]">
              <img
                src={activeDisplayImage}
                alt="Product preview"
                onError={(e) => {
                  e.currentTarget.src = fallbackImage;
                }}
                className="aspect-square w-full object-cover transition-all duration-300"
              />

              {/* Cover badge */}
              <div className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-[#254C3A]/90 px-2.5 py-1 text-[10px] font-semibold text-white shadow-sm backdrop-blur-xs">
                {selectedImageIndex === 0 ? (
                  <>
                    <Star className="size-3 fill-amber-300 text-amber-300" /> Primary Cover Photo
                  </>
                ) : (
                  <>Photo #{selectedImageIndex + 1}</>
                )}
              </div>

              {/* Quick actions on the active preview */}
              <div className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-xl bg-black/60 p-1 backdrop-blur-xs">
                {selectedImageIndex > 0 && (
                  <button
                    type="button"
                    onClick={() => handleSetCover(selectedImageIndex)}
                    title="Set as Main Cover Image"
                    className="inline-flex items-center gap-1 rounded-lg bg-white/20 px-2 py-1 text-[11px] font-medium text-white hover:bg-white/30"
                  >
                    <Star className="size-3 text-amber-300" /> Set as Cover
                  </button>
                )}
                {images.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(selectedImageIndex)}
                    title="Delete this photo"
                    className="rounded-lg bg-rose-600/80 p-1.5 text-white hover:bg-rose-600"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Thumbnail Carousel / Grid */}
            <div className="mt-3">
              <div className="mb-1.5 flex items-center justify-between text-[11px] text-[#6E7A70]">
                <span>Photo Carousel ({images.length})</span>
                <span className="text-[10px]">Click thumbnail to preview</span>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {images.map((img, idx) => {
                  const isSelected = selectedImageIndex === idx;
                  const isCover = idx === 0;

                  return (
                    <div
                      key={`${img}-${idx}`}
                      className={`group relative size-16 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 transition-all ${
                        isSelected
                          ? "border-[#254C3A] ring-2 ring-[#254C3A]/20 scale-105"
                          : "border-[#E2D9CB] opacity-80 hover:opacity-100"
                      }`}
                      onClick={() => setSelectedImageIndex(idx)}
                    >
                      <img
                        src={img || fallbackImage}
                        alt={`Thumb ${idx + 1}`}
                        onError={(e) => {
                          e.currentTarget.src = fallbackImage;
                        }}
                        className="size-full object-cover"
                      />

                      {/* Cover star indicator */}
                      {isCover && (
                        <div className="absolute left-1 top-1 rounded bg-[#254C3A] p-0.5 text-amber-300 shadow">
                          <Star className="size-2.5 fill-current" />
                        </div>
                      )}

                      {/* Hover action overlay */}
                      <div className="absolute inset-0 flex items-center justify-between bg-black/50 p-1 opacity-0 transition-opacity group-hover:opacity-100">
                        {idx > 0 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMoveImage(idx, "left");
                            }}
                            className="rounded bg-white/20 p-0.5 text-white hover:bg-white/40"
                            title="Move left"
                          >
                            <ChevronLeft className="size-3" />
                          </button>
                        )}
                        {idx < images.length - 1 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMoveImage(idx, "right");
                            }}
                            className="ml-auto rounded bg-white/20 p-0.5 text-white hover:bg-white/40"
                            title="Move right"
                          >
                            <ChevronRight className="size-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Add new photo quick trigger */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex size-16 shrink-0 flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#C7D9CE] bg-[#F5FAF7] text-[#254C3A] hover:border-[#254C3A] hover:bg-[#EDF5F0]"
                  title="Upload more photos"
                >
                  <Plus className="size-5" />
                  <span className="text-[9px] font-medium">Add</span>
                </button>
              </div>
            </div>

            {/* Tab switcher: Upload Multiple Files vs Direct URL */}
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
                <Upload className="size-3.5" /> Upload Photos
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
                <Link2 className="size-3.5" /> Add Image URL
              </button>
            </div>

            {/* Upload tab with MULTIPLE file support */}
            {imageTab === "upload" && (
              <div className="mt-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={handleFilesChange}
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#C7D9CE] bg-[#F5FAF7] py-6 text-xs text-[#4D5B50] transition-colors hover:border-[#254C3A] hover:bg-[#EDF5F0] disabled:opacity-60"
                >
                  <ImagePlus className="size-7 text-[#254C3A]" />
                  {uploading ? (
                    <span className="font-semibold text-[#254C3A]">
                      {uploadProgressText || "Uploading photos to Cloudinary…"}
                    </span>
                  ) : (
                    <>
                      <span className="font-semibold text-[#254C3A]">
                        Click or drag to choose multiple photos
                      </span>
                      <span className="text-[11px] text-[#8A9E8F]">
                        Select several files at once • JPG, PNG, WEBP • Max 5MB each
                      </span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* URL tab */}
            {imageTab === "url" && (
              <div className="mt-3 space-y-2">
                <label className="block text-xs font-medium text-[#465349]">
                  Add photo by web link
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={customImageUrl}
                    onChange={(e) => setCustomImageUrl(e.target.value)}
                    placeholder="https://example.com/serum-swatch.jpg"
                    className="h-9 flex-1 rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs focus:border-[#254C3A] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddImageUrl}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#254C3A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1C3B2D]"
                  >
                    <Plus className="size-3.5" /> Add
                  </button>
                </div>
              </div>
            )}

            <p className="mt-3 text-[11px] leading-relaxed text-[#7C8B7F]">
              💡 <strong>Amazon/Flipkart Pro Tip:</strong> Upload 3 to 6 photos showcasing product front,
              lifestyle use, texture/swatch, and packaging. The first photo serves as the storefront cover.
            </p>
          </div>

          <div className="space-y-3 rounded-2xl border border-[#E6DFD3] bg-white p-5 shadow-sm">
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

          <div className="space-y-3 rounded-2xl border border-[#E6DFD3] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-[#254C3A]">Delivery Charge</h3>
              <span className="rounded-full border border-[#E2D9CB] bg-[#FAF7F2] px-2.5 py-0.5 text-[10px] font-semibold text-[#254C3A]">
                {deliveryChargeMode === "free"
                  ? "Free Delivery"
                  : `₹${Math.max(0, Math.round(Number(deliveryChargeAmount) || 0))}`}
              </span>
            </div>
            <p className="text-[11px] text-[#6E7A70]">
              Choose whether this product has free delivery or a custom delivery charge.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDeliveryChargeMode("free")}
                className={`rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                  deliveryChargeMode === "free"
                    ? "bg-[#254C3A] text-[#FAF7F2]"
                    : "border border-[#E2D9CB] bg-[#FAF7F2] text-[#465349] hover:bg-[#F1E9DE]"
                }`}
              >
                Free Delivery (₹0)
              </button>
              <button
                type="button"
                onClick={() => setDeliveryChargeMode("custom")}
                className={`rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                  deliveryChargeMode === "custom"
                    ? "bg-[#254C3A] text-[#FAF7F2]"
                    : "border border-[#E2D9CB] bg-[#FAF7F2] text-[#465349] hover:bg-[#F1E9DE]"
                }`}
              >
                Add Charge (₹)
              </button>
            </div>
            {deliveryChargeMode === "custom" && (
              <div className="space-y-2 pt-1">
                <label className="block text-xs font-medium text-[#465349]">
                  Delivery Charge Amount (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  value={deliveryChargeAmount}
                  onChange={(e) => setDeliveryChargeAmount(e.target.value)}
                  placeholder="e.g. 49"
                  className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs focus:border-[#254C3A] focus:outline-none"
                />
                <div className="flex flex-wrap gap-1.5">
                  {[29, 49, 79, 99].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setDeliveryChargeAmount(String(preset))}
                      className="rounded-lg border border-[#E2D9CB] bg-[#FAF7F2] px-2.5 py-1 text-[11px] font-medium text-[#254C3A] hover:bg-[#F1E9DE]"
                    >
                      ₹{preset}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
