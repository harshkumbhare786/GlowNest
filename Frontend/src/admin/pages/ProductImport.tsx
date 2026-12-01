import { useState, useRef, type FormEvent, type ChangeEvent } from "react";
import {
  Download,
  FileUp,
  Globe,
  Image as ImageIcon,
  Loader2,
  PackagePlus,
  Save,
  Search,
  Trash2,
  Upload,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { authApi } from "@/lib/api";

type ImportMethod = "url" | "file";
type ImportProduct = {
  name: string;
  category: string;
  description: string;
  brand: string;
  price: number;
  originalPrice: number;
  images: string[];
  skinType: string[];
  ingredients: string[];
  benefits: string[];
  usageInstructions: string;
  stock: number;
  sku: string;
  status: string;
  featured: boolean;
  bestSeller: boolean;
  rating: number;
  reviewsCount: number;
};

type ImportResult = {
  success: Array<{ id: string; name: string; sku: string; imagesUploaded?: number }>;
  failed: Array<{ name: string; sku: string; reason: string }>;
  skipped: Array<{ name: string; sku: string; reason: string }>;
};

export function AdminProductImportPage() {
  const [method, setMethod] = useState<ImportMethod>("url");
  const [url, setUrl] = useState("");
  const [extractedProducts, setExtractedProducts] = useState<ImportProduct[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(false);
  const [importStatus, setImportStatus] = useState<string>("");
  const [allowedDomains, setAllowedDomains] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);

  // Fetch allowed domains on mount
  useState(() => {
    fetchAllowedDomains();
  });

  async function fetchAllowedDomains() {
    try {
      const response = await authApi.get("/import/allowed-domains");
      setAllowedDomains(response.data.allowedDomains || []);
    } catch (error) {
      console.error("Failed to fetch allowed domains:", error);
    }
  }

  async function handleUrlScrape(e: FormEvent) {
    e.preventDefault();
    if (!url.trim()) {
      toast.error("Please enter a URL");
      return;
    }

    setLoading(true);
    setImportStatus("Extracting products from URL...");
    setExtractedProducts([]);
    setSelectedProducts(new Set());
    setImportResult(null);

    try {
      const response = await authApi.post("/import/scrape", { url: url.trim() });

      if (response.data.success && response.data.products) {
        setExtractedProducts(response.data.products);
        // Select all by default
        setSelectedProducts(new Set(response.data.products.map((_: any, idx: number) => idx)));
        toast.success(response.data.message);
        setImportStatus("");
      } else {
        toast.error(response.data.message || "Failed to extract products");
        setImportStatus("");
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to scrape URL");
      setImportStatus("");
    } finally {
      setLoading(false);
    }
  }

  async function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validExtensions = [".csv", ".xlsx", ".xls"];
    const fileExtension = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
    if (!validExtensions.includes(fileExtension)) {
      toast.error("Please upload a CSV or Excel file");
      return;
    }

    setLoading(true);
    setImportStatus("Parsing file...");
    setExtractedProducts([]);
    setSelectedProducts(new Set());
    setImportResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await authApi.post("/import/csv", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.data.success && response.data.products) {
        setExtractedProducts(response.data.products);
        // Select all by default
        setSelectedProducts(new Set(response.data.products.map((_: any, idx: number) => idx)));

        if (response.data.duplicates && response.data.duplicates.length > 0) {
          toast.warning(`Found ${response.data.duplicates.length} duplicate SKU(s)`, {
            description: "These products will be skipped during import",
          });
        }

        toast.success(response.data.message);
        setImportStatus("");
      } else {
        toast.error(response.data.message || "Failed to parse file");
        setImportStatus("");
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to parse file");
      setImportStatus("");
    } finally {
      setLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  async function handleImport() {
    const productsToImport = extractedProducts.filter((_, idx) => selectedProducts.has(idx));

    if (productsToImport.length === 0) {
      toast.error("Please select at least one product to import");
      return;
    }

    setLoading(true);
    setImportStatus(`Importing ${productsToImport.length} product(s)...`);
    setImportResult(null);

    try {
      const response = await authApi.post("/import/bulk-with-images", {
        products: productsToImport,
      });

      if (response.data.success) {
        setImportResult(response.data.results);
        toast.success(response.data.message);

        // Clear successful imports from preview
        const successfulIndices = new Set(
          response.data.results.success.map((s: any) => {
            return extractedProducts.findIndex((p) => p.sku === s.sku);
          }),
        );

        setExtractedProducts((prev) => prev.filter((_, idx) => !successfulIndices.has(idx)));
        setSelectedProducts(new Set());
        setImportStatus("");
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to import products");
      setImportStatus("");
    } finally {
      setLoading(false);
    }
  }

  function toggleProductSelection(index: number) {
    setSelectedProducts((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  }

  function toggleSelectAll() {
    if (selectedProducts.size === extractedProducts.length) {
      setSelectedProducts(new Set());
    } else {
      setSelectedProducts(new Set(extractedProducts.map((_, idx) => idx)));
    }
  }

  function removeProduct(index: number) {
    setExtractedProducts((prev) => prev.filter((_, idx) => idx !== index));
    setSelectedProducts((prev) => {
      const newSet = new Set(prev);
      newSet.delete(index);
      // Adjust indices for remaining products
      return new Set(Array.from(newSet).map((idx) => (idx > index ? idx - 1 : idx)));
    });
  }

  async function downloadTemplate() {
    try {
      const response = await authApi.get("/import/template", { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "glownest-product-import-template.xlsx");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Template downloaded successfully");
    } catch (error) {
      toast.error("Failed to download template");
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-semibold text-[#254C3A]">
            Automated Product Import
          </h1>
          <p className="mt-1 text-sm text-[#465349]/70">
            Import products from supplier websites or bulk upload via CSV/Excel
          </p>
        </div>
      </div>

      {/* Import Method Selection */}
      <div className="rounded-2xl border border-[#E6DFD3] bg-white p-6">
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setMethod("url")}
            className={`flex-1 flex items-center justify-center gap-2 rounded-xl border-2 p-4 transition-all ${
              method === "url"
                ? "border-[#254C3A] bg-[#254C3A]/5 text-[#254C3A]"
                : "border-[#E6DFD3] text-[#465349] hover:border-[#254C3A]/30"
            }`}
          >
            <Globe className="size-5" />
            <span className="font-semibold">Scrape from URL</span>
          </button>
          <button
            type="button"
            onClick={() => setMethod("file")}
            className={`flex-1 flex items-center justify-center gap-2 rounded-xl border-2 p-4 transition-all ${
              method === "file"
                ? "border-[#254C3A] bg-[#254C3A]/5 text-[#254C3A]"
                : "border-[#E6DFD3] text-[#465349] hover:border-[#254C3A]/30"
            }`}
          >
            <FileUp className="size-5" />
            <span className="font-semibold">Upload CSV/Excel</span>
          </button>
        </div>
      </div>

      {/* URL Scraping */}
      {method === "url" && (
        <div className="rounded-2xl border border-[#E6DFD3] bg-white p-6">
          <h3 className="font-semibold text-[#254C3A] mb-4">Extract from Supplier Website</h3>

          {allowedDomains.length > 0 && (
            <div className="mb-4 rounded-xl bg-[#FAF7F2] border border-[#E6DFD3] p-3">
              <p className="text-xs font-medium text-[#465349] mb-1.5">Allowed Domains:</p>
              <div className="flex flex-wrap gap-1.5">
                {allowedDomains.map((domain) => (
                  <span
                    key={domain}
                    className="px-2 py-0.5 rounded-md bg-white text-[10px] font-medium text-[#254C3A] border border-[#E6DFD3]"
                  >
                    {domain}
                  </span>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleUrlScrape} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#465349] mb-1.5">
                Product Page URL
              </label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com/product/face-serum"
                className="w-full h-11 rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-4 text-sm focus:outline-none focus:border-[#254C3A]"
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-[#254C3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1C3B2D] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Extracting...
                </>
              ) : (
                <>
                  <Search className="size-4" />
                  Extract Products
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* File Upload */}
      {method === "file" && (
        <div className="rounded-2xl border border-[#E6DFD3] bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[#254C3A]">Upload Product File</h3>
            <button
              type="button"
              onClick={downloadTemplate}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#254C3A] hover:text-[#1C3B2D]"
            >
              <Download className="size-3.5" />
              Download Template
            </button>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border-2 border-dashed border-[#E2D9CB] bg-[#FAF7F2] p-8 text-center">
              <div className="flex flex-col items-center gap-3">
                <Upload className="size-12 text-[#254C3A]/40" />
                <div>
                  <p className="text-sm font-medium text-[#254C3A]">
                    Drop your CSV or Excel file here
                  </p>
                  <p className="text-xs text-[#465349]/70 mt-1">
                    Supports .csv, .xlsx, and .xls files
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#254C3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1C3B2D] disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <FileUp className="size-3.5" />
                      Choose File
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Loading Status */}
      {importStatus && (
        <div className="rounded-2xl border border-[#254C3A]/20 bg-[#254C3A]/5 p-4">
          <div className="flex items-center gap-3">
            <Loader2 className="size-5 animate-spin text-[#254C3A]" />
            <span className="text-sm font-medium text-[#254C3A]">{importStatus}</span>
          </div>
        </div>
      )}

      {/* Import Results */}
      {importResult && (
        <div className="rounded-2xl border border-[#E6DFD3] bg-white p-6 space-y-4">
          <h3 className="font-semibold text-[#254C3A]">Import Results</h3>

          {importResult.success.length > 0 && (
            <div className="rounded-xl border border-green-200 bg-green-50 p-4">
              <div className="flex items-center gap-2 text-green-700 mb-2">
                <CheckCircle2 className="size-4" />
                <span className="font-semibold text-sm">
                  Successfully Imported ({importResult.success.length})
                </span>
              </div>
              <div className="space-y-1">
                {importResult.success.map((item, idx) => (
                  <div key={idx} className="text-xs text-green-600">
                    ✓ {item.name} (SKU: {item.sku})
                    {item.imagesUploaded !== undefined && ` - ${item.imagesUploaded} images uploaded`}
                  </div>
                ))}
              </div>
            </div>
          )}

          {importResult.failed.length > 0 && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4">
              <div className="flex items-center gap-2 text-red-700 mb-2">
                <AlertCircle className="size-4" />
                <span className="font-semibold text-sm">Failed ({importResult.failed.length})</span>
              </div>
              <div className="space-y-1">
                {importResult.failed.map((item, idx) => (
                  <div key={idx} className="text-xs text-red-600">
                    ✗ {item.name} (SKU: {item.sku}) - {item.reason}
                  </div>
                ))}
              </div>
            </div>
          )}

          {importResult.skipped.length > 0 && (
            <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-4">
              <div className="flex items-center gap-2 text-yellow-700 mb-2">
                <AlertCircle className="size-4" />
                <span className="font-semibold text-sm">Skipped ({importResult.skipped.length})</span>
              </div>
              <div className="space-y-1">
                {importResult.skipped.map((item, idx) => (
                  <div key={idx} className="text-xs text-yellow-600">
                    ⊘ {item.name} (SKU: {item.sku}) - {item.reason}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Product Preview Table */}
      {extractedProducts.length > 0 && (
        <div className="rounded-2xl border border-[#E6DFD3] bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-[#254C3A]">
                Products Preview ({extractedProducts.length})
              </h3>
              <p className="text-xs text-[#465349]/70 mt-0.5">
                {selectedProducts.size} selected
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={toggleSelectAll}
                className="text-xs font-medium text-[#254C3A] hover:text-[#1C3B2D]"
              >
                {selectedProducts.size === extractedProducts.length ? "Deselect All" : "Select All"}
              </button>
              <button
                type="button"
                onClick={handleImport}
                disabled={loading || selectedProducts.size === 0}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#254C3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1C3B2D] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    Importing...
                  </>
                ) : (
                  <>
                    <PackagePlus className="size-3.5" />
                    Import Selected ({selectedProducts.size})
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#E6DFD3]">
                  <th className="p-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedProducts.size === extractedProducts.length}
                      onChange={toggleSelectAll}
                      className="size-4 accent-[#254C3A]"
                    />
                  </th>
                  <th className="p-3 text-left text-xs font-semibold text-[#465349]">Image</th>
                  <th className="p-3 text-left text-xs font-semibold text-[#465349]">Product Name</th>
                  <th className="p-3 text-left text-xs font-semibold text-[#465349]">Category</th>
                  <th className="p-3 text-left text-xs font-semibold text-[#465349]">Price</th>
                  <th className="p-3 text-left text-xs font-semibold text-[#465349]">SKU</th>
                  <th className="p-3 text-left text-xs font-semibold text-[#465349]">Stock</th>
                  <th className="p-3 text-left text-xs font-semibold text-[#465349]">Images</th>
                  <th className="p-3"></th>
                </tr>
              </thead>
              <tbody>
                {extractedProducts.map((product, idx) => (
                  <tr key={idx} className="border-b border-[#E6DFD3] hover:bg-[#FAF7F2]/50">
                    <td className="p-3">
                      <input
                        type="checkbox"
                        checked={selectedProducts.has(idx)}
                        onChange={() => toggleProductSelection(idx)}
                        className="size-4 accent-[#254C3A]"
                      />
                    </td>
                    <td className="p-3">
                      <div className="size-12 rounded-lg bg-[#F5F1EC] flex items-center justify-center overflow-hidden">
                        {product.images[0] ? (
                          <img
                            src={product.images[0]}
                            alt={product.name}
                            className="size-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="size-5 text-[#465349]/30" />
                        )}
                      </div>
                    </td>
                    <td className="p-3">
                      <p className="text-sm font-medium text-[#254C3A] line-clamp-2">
                        {product.name}
                      </p>
                      <p className="text-xs text-[#465349]/70 mt-0.5">{product.brand}</p>
                    </td>
                    <td className="p-3">
                      <span className="text-xs font-medium text-[#465349]">
                        {product.category}
                      </span>
                    </td>
                    <td className="p-3">
                      <p className="text-sm font-semibold text-[#254C3A]">₹{product.price}</p>
                      {product.originalPrice > product.price && (
                        <p className="text-xs text-[#465349]/60 line-through">
                          ₹{product.originalPrice}
                        </p>
                      )}
                    </td>
                    <td className="p-3">
                      <span className="text-xs font-mono text-[#465349]">{product.sku}</span>
                    </td>
                    <td className="p-3">
                      <span className="text-xs text-[#465349]">{product.stock}</span>
                    </td>
                    <td className="p-3">
                      <span className="text-xs text-[#465349]">{product.images.length}</span>
                    </td>
                    <td className="p-3">
                      <button
                        type="button"
                        onClick={() => removeProduct(idx)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
