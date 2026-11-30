import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "@/admin/components/StatusBadge";
import { useAdminData } from "@/admin/context/AdminDataContext";
import type { AdminProduct } from "@/admin/types";
import { formatPrice } from "@/lib/commerce";

export function AdminProductsPage() {
  const { products, categories, removeProduct, globalSearch, settings } = useAdminData();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [stockFilter, setStockFilter] = useState<"all" | "in" | "low" | "out">("all");
  const [sortBy, setSortBy] = useState<"newest" | "price-asc" | "price-desc">("newest");
  const [selectedProduct, setSelectedProduct] = useState<AdminProduct | null>(null);

  const effectiveQuery = (search || globalSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    return products
      .filter((item) => {
        if (categoryFilter !== "All" && item.category !== categoryFilter) return false;
        if (stockFilter === "in" && item.stock < settings.lowStockThreshold) return false;
        if (stockFilter === "low" && (item.stock === 0 || item.stock >= settings.lowStockThreshold)) {
          return false;
        }
        if (stockFilter === "out" && item.stock > 0) return false;
        if (!effectiveQuery) return true;
        return (
          item.name.toLowerCase().includes(effectiveQuery) ||
          item.id.toLowerCase().includes(effectiveQuery) ||
          item.sku.toLowerCase().includes(effectiveQuery) ||
          item.category.toLowerCase().includes(effectiveQuery)
        );
      })
      .sort((a, b) => {
        if (sortBy === "price-asc") return a.price - b.price;
        if (sortBy === "price-desc") return b.price - a.price;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [products, categoryFilter, stockFilter, effectiveQuery, sortBy, settings.lowStockThreshold]);

  function handleDelete(product: AdminProduct) {
    removeProduct(product.id);
    toast.success(`Removed "${product.name}" from catalog`);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6DFD3] bg-white p-4">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#6F7C72]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, ID, or SKU..."
              className="h-9 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] pl-9 pr-3 text-xs focus:border-[#254C3A] focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-9 rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs text-[#254C3A] focus:border-[#254C3A] focus:outline-none"
          >
            <option value="All">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value as typeof stockFilter)}
            className="h-9 rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs text-[#254C3A] focus:border-[#254C3A] focus:outline-none"
          >
            <option value="all">All Stock Levels</option>
            <option value="in">In Stock ({settings.lowStockThreshold}+)</option>
            <option value="low">Low Stock (&lt; {settings.lowStockThreshold})</option>
            <option value="out">Out of Stock</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="h-9 rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs text-[#254C3A] focus:border-[#254C3A] focus:outline-none"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        <Link
          to="/admin/add-product"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#254C3A] px-4 text-xs font-medium text-[#FAF7F2] transition-colors hover:bg-[#1C3B2D]"
        >
          <Plus className="size-4" /> Add Product
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E6DFD3] bg-white shadow-[0_2px_10px_rgba(37,76,58,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F1E9DE]/70 text-[#4D5B50]">
              <tr>
                <th className="px-4 py-3 font-semibold">Product</th>
                <th className="px-4 py-3 font-semibold">ID / SKU</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Price</th>
                <th className="px-4 py-3 font-semibold">Discount</th>
                <th className="px-4 py-3 font-semibold">Stock</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1E9DE]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-[#647167]">
                    No products match your current filters.
                  </td>
                </tr>
              ) : (
                filtered.map((product) => (
                  <tr key={product.id} className="hover:bg-[#FAF7F2]/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="size-10 rounded-lg border border-[#E6DFD3] object-cover"
                        />
                        <div>
                          <p className="font-semibold text-[#254C3A]">{product.name}</p>
                          <p className="text-[11px] text-[#6E7A70]">{product.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#4D5B50]">
                      <p className="font-medium">{product.id}</p>
                      <p className="text-[11px] text-[#6E7A70]">{product.sku}</p>
                    </td>
                    <td className="px-4 py-3 text-[#4D5B50]">{product.category}</td>
                    <td className="px-4 py-3 font-semibold text-[#254C3A]">
                      {formatPrice(product.price)}
                      {product.originalPrice > product.price && (
                        <span className="ml-1.5 text-[11px] font-normal text-[#869188] line-through">
                          {formatPrice(product.originalPrice)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-[#4D5B50]">{product.discount}%</td>
                    <td className="px-4 py-3">
                      <span
                        className={`font-semibold ${
                          product.stock === 0
                            ? "text-[#B94A40]"
                            : product.stock < settings.lowStockThreshold
                              ? "text-[#9A6315]"
                              : "text-[#254C3A]"
                        }`}
                      >
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={product.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          className="rounded-lg border border-[#E2D9CB] p-1.5 text-[#254C3A] hover:bg-[#F1E9DE]"
                          title="View product details"
                        >
                          <Eye className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void navigate({ to: "/admin/add-product", search: { edit: product.id } })
                          }
                          className="rounded-lg border border-[#E2D9CB] p-1.5 text-[#254C3A] hover:bg-[#F1E9DE]"
                          title="Edit product"
                        >
                          <Pencil className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(product)}
                          className="rounded-lg border border-[#EDC8C3] p-1.5 text-[#B94A40] hover:bg-[#FDF2F1]"
                          title="Delete product"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E6DFD3] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#F1E9DE] pb-4">
              <div className="flex items-center gap-3">
                <img
                  src={selectedProduct.images[0]}
                  alt={selectedProduct.name}
                  className="size-16 rounded-xl border border-[#E6DFD3] object-cover"
                />
                <div>
                  <h3 className="font-display text-2xl font-semibold text-[#254C3A]">
                    {selectedProduct.name}
                  </h3>
                  <p className="text-xs text-[#647167]">
                    {selectedProduct.category} • SKU: {selectedProduct.sku}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="rounded-lg border border-[#E2D9CB] px-3 py-1 text-xs font-medium text-[#254C3A] hover:bg-[#F1E9DE]"
              >
                Close
              </button>
            </div>
            <div className="mt-4 space-y-3 text-xs text-[#465349]">
              <p>{selectedProduct.description}</p>
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#FAF7F2] p-3">
                <div>
                  <span className="text-[#6E7A70]">Price:</span>{" "}
                  <strong className="text-[#254C3A]">{formatPrice(selectedProduct.price)}</strong>
                </div>
                <div>
                  <span className="text-[#6E7A70]">Stock:</span>{" "}
                  <strong className="text-[#254C3A]">{selectedProduct.stock} units</strong>
                </div>
                <div>
                  <span className="text-[#6E7A70]">Skin Types:</span>{" "}
                  <strong>{selectedProduct.skinType.join(", ")}</strong>
                </div>
                <div>
                  <span className="text-[#6E7A70]">Status:</span>{" "}
                  <StatusBadge status={selectedProduct.status} />
                </div>
              </div>
              <div>
                <p className="font-semibold text-[#254C3A]">Key Ingredients</p>
                <p className="mt-0.5">{selectedProduct.ingredients.join(", ")}</p>
              </div>
              <div>
                <p className="font-semibold text-[#254C3A]">Benefits</p>
                <ul className="mt-0.5 list-disc pl-4">
                  {selectedProduct.benefits.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-semibold text-[#254C3A]">Usage Instructions</p>
                <p className="mt-0.5">{selectedProduct.usageInstructions}</p>
              </div>

              {/* Photo Showcase Gallery */}
              {selectedProduct.images && selectedProduct.images.length > 0 && (
                <div className="space-y-1.5 border-t border-[#F1E9DE] pt-3">
                  <p className="font-semibold text-[#254C3A]">
                    Product Photo Gallery ({selectedProduct.images.length} photos)
                  </p>
                  <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                    {selectedProduct.images.map((img, i) => (
                      <div
                        key={i}
                        className="relative size-16 shrink-0 overflow-hidden rounded-xl border border-[#E6DFD3] bg-[#FAF7F2]"
                      >
                        <img src={img} alt="" className="size-full object-cover" />
                        {i === 0 && (
                          <span className="absolute bottom-0 inset-x-0 bg-[#254C3A] text-[8px] font-semibold text-center text-white py-0.5">
                            Cover
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
