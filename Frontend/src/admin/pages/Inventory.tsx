import { useMemo, useState } from "react";
import { AlertTriangle, Boxes, PackageCheck, PackageX, Search } from "lucide-react";
import { toast } from "sonner";
import { StatCard } from "@/admin/components/StatCard";
import { StatusBadge } from "@/admin/components/StatusBadge";
import { useAdminData } from "@/admin/context/AdminDataContext";
import type { AdminProduct, StockAdjustmentType } from "@/admin/types";

export function AdminInventoryPage() {
  const { products, stockHistory, adjustStock, settings, globalSearch } = useAdminData();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "low" | "out">("all");
  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const [newQty, setNewQty] = useState("");
  const [adjustType, setAdjustType] = useState<StockAdjustmentType>("Restock");
  const [adjustNote, setAdjustNote] = useState("");

  const query = (search || globalSearch).trim().toLowerCase();

  const summary = useMemo(() => {
    const totalUnits = products.reduce((sum, p) => sum + p.stock, 0);
    const lowStock = products.filter((p) => p.stock > 0 && p.stock < settings.lowStockThreshold);
    const outOfStock = products.filter((p) => p.stock === 0);
    return { totalUnits, lowStock, outOfStock };
  }, [products, settings.lowStockThreshold]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (filter === "low" && (p.stock === 0 || p.stock >= settings.lowStockThreshold)) return false;
      if (filter === "out" && p.stock > 0) return false;
      if (!query) return true;
      return (
        p.name.toLowerCase().includes(query) ||
        p.sku.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query)
      );
    });
  }, [products, filter, query, settings.lowStockThreshold]);

  function openModal(product: AdminProduct) {
    setEditing(product);
    setNewQty(String(product.stock));
    setAdjustType("Restock");
    setAdjustNote("");
  }

  function handleSaveStock() {
    if (!editing) return;
    const parsed = Number(newQty);
    if (Number.isNaN(parsed) || parsed < 0) {
      toast.error("Please enter a valid non-negative stock quantity.");
      return;
    }
    adjustStock(editing.id, parsed, adjustType, adjustNote);
    toast.success(`Updated stock for "${editing.name}" to ${Math.round(parsed)} units`);
    setEditing(null);
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Available Stock"
          value={summary.totalUnits}
          subtitle="Units across all SKUs"
          icon={Boxes}
          tone="success"
        />
        <StatCard
          title="Low-Stock Products"
          value={summary.lowStock.length}
          subtitle={`Below ${settings.lowStockThreshold} units`}
          icon={AlertTriangle}
          tone={summary.lowStock.length > 0 ? "warning" : "default"}
        />
        <StatCard
          title="Out-of-Stock Products"
          value={summary.outOfStock.length}
          subtitle="Requires immediate restock"
          icon={PackageX}
          tone={summary.outOfStock.length > 0 ? "danger" : "success"}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6DFD3] bg-white p-4">
        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#6F7C72]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search SKU or product..."
            className="h-9 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] pl-9 pr-3 text-xs focus:border-[#254C3A] focus:outline-none"
          />
        </div>
        <div className="inline-flex rounded-xl bg-[#F1E9DE] p-1">
          {(
            [
              { id: "all", label: "All" },
              { id: "low", label: `Low (<${settings.lowStockThreshold})` },
              { id: "out", label: "Out of Stock" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-lg px-3 py-1 text-xs font-medium ${
                filter === tab.id ? "bg-[#254C3A] text-[#FAF7F2]" : "text-[#4D5B50]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E6DFD3] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F1E9DE]/70 text-[#4D5B50]">
              <tr>
                <th className="px-4 py-3 font-semibold">Product</th>
                <th className="px-4 py-3 font-semibold">SKU</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Quantity</th>
                <th className="px-4 py-3 font-semibold">Indicator</th>
                <th className="px-4 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1E9DE]">
              {filtered.map((product) => {
                const indicator =
                  product.stock === 0
                    ? "Out of Stock"
                    : product.stock < settings.lowStockThreshold
                      ? "Low Stock"
                      : "In Stock";
                return (
                  <tr key={product.id} className="hover:bg-[#FAF7F2]/60">
                    <td className="px-4 py-3 font-semibold text-[#254C3A]">{product.name}</td>
                    <td className="px-4 py-3 text-[#556157]">{product.sku}</td>
                    <td className="px-4 py-3 text-[#556157]">{product.category}</td>
                    <td className="px-4 py-3 font-semibold text-[#254C3A]">{product.stock} units</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={indicator} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openModal(product)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E2D9CB] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#254C3A] hover:bg-[#F1E9DE]"
                      >
                        <PackageCheck className="size-3.5" /> Update Stock
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E6DFD3] bg-white p-5">
        <h2 className="font-display text-xl font-semibold text-[#254C3A]">Stock Adjustment History</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#F1E9DE] text-[#6E7A70]">
                <th className="py-2 pr-3 font-medium">Product</th>
                <th className="py-2 pr-3 font-medium">Type</th>
                <th className="py-2 pr-3 font-medium">Change</th>
                <th className="py-2 pr-3 font-medium">New Stock</th>
                <th className="py-2 pr-3 font-medium">Note</th>
                <th className="py-2 font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F6F1E9]">
              {stockHistory.map((entry) => (
                <tr key={entry.id}>
                  <td className="py-2.5 pr-3 font-semibold text-[#254C3A]">{entry.productName}</td>
                  <td className="py-2.5 pr-3 text-[#465349]">{entry.type}</td>
                  <td
                    className={`py-2.5 pr-3 font-semibold ${
                      entry.change >= 0 ? "text-[#254C3A]" : "text-[#B94A40]"
                    }`}
                  >
                    {entry.change >= 0 ? `+${entry.change}` : entry.change}
                  </td>
                  <td className="py-2.5 pr-3 font-medium">{entry.newStock}</td>
                  <td className="py-2.5 pr-3 text-[#556157]">{entry.note}</td>
                  <td className="py-2.5 text-[#6E7A70]">
                    {new Date(entry.createdAt).toLocaleDateString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#E6DFD3] bg-white p-6 shadow-xl">
            <h3 className="font-display text-2xl font-semibold text-[#254C3A]">Update Stock</h3>
            <p className="mt-1 text-xs text-[#647167]">
              {editing.name} (Current: {editing.stock} units)
            </p>
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#465349]">New Quantity</label>
                <input
                  type="number"
                  min="0"
                  value={newQty}
                  onChange={(e) => setNewQty(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs focus:border-[#254C3A] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#465349]">Adjustment Type</label>
                <select
                  value={adjustType}
                  onChange={(e) => setAdjustType(e.target.value as StockAdjustmentType)}
                  className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs focus:border-[#254C3A] focus:outline-none"
                >
                  <option value="Restock">Restock</option>
                  <option value="Manual Adjustment">Manual Adjustment</option>
                  <option value="Return">Return</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#465349]">Reason / Note</label>
                <input
                  type="text"
                  value={adjustNote}
                  onChange={(e) => setAdjustNote(e.target.value)}
                  placeholder="e.g. Received supplier batch #44"
                  className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs focus:border-[#254C3A] focus:outline-none"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-[#E2D9CB] px-4 py-2 text-xs font-medium text-[#254C3A] hover:bg-[#F1E9DE]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveStock}
                className="rounded-xl bg-[#254C3A] px-4 py-2 text-xs font-semibold text-[#FAF7F2] hover:bg-[#1C3B2D]"
              >
                Save Stock
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
