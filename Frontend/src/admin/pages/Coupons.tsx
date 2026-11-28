import { useState, type FormEvent } from "react";
import { Pencil, Plus, Power, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "@/admin/components/StatusBadge";
import { useAdminData } from "@/admin/context/AdminDataContext";
import type { AdminCoupon, CouponDiscountType } from "@/admin/types";
import { formatPrice } from "@/lib/commerce";

export function AdminCouponsPage() {
  const { coupons, createCoupon, updateCoupon, deleteCoupon } = useAdminData();
  const [editing, setEditing] = useState<AdminCoupon | null>(null);
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<CouponDiscountType>("percentage");
  const [discountValue, setDiscountValue] = useState("10");
  const [minOrderValue, setMinOrderValue] = useState("799");
  const [maxDiscount, setMaxDiscount] = useState("500");
  const [expiryDate, setExpiryDate] = useState("2027-03-31");
  const [usageLimit, setUsageLimit] = useState("200");

  function resetForm() {
    setEditing(null);
    setCode("");
    setDescription("");
    setDiscountType("percentage");
    setDiscountValue("10");
    setMinOrderValue("799");
    setMaxDiscount("500");
    setExpiryDate("2027-03-31");
    setUsageLimit("200");
  }

  function startEdit(coupon: AdminCoupon) {
    setEditing(coupon);
    setCode(coupon.code);
    setDescription(coupon.description);
    setDiscountType(coupon.discountType);
    setDiscountValue(String(coupon.discountValue));
    setMinOrderValue(String(coupon.minOrderValue));
    setMaxDiscount(String(coupon.maxDiscount));
    setExpiryDate(coupon.expiryDate);
    setUsageLimit(String(coupon.usageLimit));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    const val = Number(discountValue);
    if (cleanCode.length < 3) {
      toast.error("Coupon code must be at least 3 characters.");
      return;
    }
    if (Number.isNaN(val) || val <= 0) {
      toast.error("Discount value must be greater than 0.");
      return;
    }
    if (discountType === "percentage" && val > 90) {
      toast.error("Percentage discount cannot exceed 90%.");
      return;
    }

    const payload = {
      code: cleanCode,
      description: description.trim() || "Promotional skincare discount",
      discountType,
      discountValue: val,
      minOrderValue: Math.max(0, Number(minOrderValue) || 0),
      maxDiscount: Math.max(0, Number(maxDiscount) || val),
      expiryDate,
      usageLimit: Math.max(1, Number(usageLimit) || 100),
      active: editing ? editing.active : true,
    };

    if (editing) {
      updateCoupon(editing.id, payload);
      toast.success(`Updated coupon ${cleanCode}`);
    } else {
      createCoupon(payload);
      toast.success(`Created coupon ${cleanCode}`);
    }
    resetForm();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-[#E6DFD3] bg-white p-5 lg:col-span-1"
      >
        <h2 className="font-display text-xl font-semibold text-[#254C3A]">
          {editing ? `Edit ${editing.code}` : "Create New Coupon"}
        </h2>

        <div>
          <label className="mb-1 block text-xs font-medium text-[#465349]">Coupon Code *</label>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="e.g. GLOW20"
            className="h-9 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs uppercase focus:border-[#254C3A] focus:outline-none"
            required
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[#465349]">Description</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. 20% off weekend ritual"
            className="h-9 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs focus:border-[#254C3A] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#465349]">Discount Type</label>
            <select
              value={discountType}
              onChange={(e) => setDiscountType(e.target.value as CouponDiscountType)}
              className="h-9 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-2.5 text-xs"
            >
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed (₹)</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#465349]">
              {discountType === "percentage" ? "Percent (%)" : "Amount (₹)"}
            </label>
            <input
              type="number"
              min="1"
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
              className="h-9 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#465349]">Min Order (₹)</label>
            <input
              type="number"
              min="0"
              value={minOrderValue}
              onChange={(e) => setMinOrderValue(e.target.value)}
              className="h-9 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#465349]">Max Discount (₹)</label>
            <input
              type="number"
              min="0"
              value={maxDiscount}
              onChange={(e) => setMaxDiscount(e.target.value)}
              className="h-9 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#465349]">Expiry Date</label>
            <input
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="h-9 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-2.5 text-xs"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#465349]">Usage Limit</label>
            <input
              type="number"
              min="1"
              value={usageLimit}
              onChange={(e) => setUsageLimit(e.target.value)}
              className="h-9 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs"
            />
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <button
            type="submit"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#254C3A] py-2.5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#1C3B2D]"
          >
            <Plus className="size-3.5" /> {editing ? "Save Coupon" : "Create Coupon"}
          </button>
          {editing && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-[#E2D9CB] px-3 py-2 text-xs font-medium text-[#254C3A]"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-3 lg:col-span-2">
        {coupons.map((coupon) => (
          <div
            key={coupon.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E6DFD3] bg-white p-5"
          >
            <div>
              <div className="flex items-center gap-2.5">
                <span className="rounded-lg bg-[#F1E9DE] px-2.5 py-1 font-mono text-xs font-bold text-[#254C3A]">
                  {coupon.code}
                </span>
                <StatusBadge status={coupon.active ? "Active" : "Inactive"} />
                <span className="text-xs font-semibold text-[#254C3A]">
                  {coupon.discountType === "percentage"
                    ? `${coupon.discountValue}% OFF`
                    : `${formatPrice(coupon.discountValue)} OFF`}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[#556157]">{coupon.description}</p>
              <p className="mt-1 text-[11px] text-[#6E7A70]">
                Min order {formatPrice(coupon.minOrderValue)} • Max discount{" "}
                {formatPrice(coupon.maxDiscount)} • Expires {coupon.expiryDate} • Used{" "}
                {coupon.usedCount}/{coupon.usageLimit}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  updateCoupon(coupon.id, { active: !coupon.active });
                  toast.success(
                    `Coupon ${coupon.code} ${coupon.active ? "deactivated" : "activated"}`,
                  );
                }}
                className="rounded-lg border border-[#E2D9CB] p-2 text-[#254C3A] hover:bg-[#F1E9DE]"
                title={coupon.active ? "Deactivate" : "Activate"}
              >
                <Power className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => startEdit(coupon)}
                className="rounded-lg border border-[#E2D9CB] p-2 text-[#254C3A] hover:bg-[#F1E9DE]"
                title="Edit coupon"
              >
                <Pencil className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteCoupon(coupon.id);
                  toast.success(`Deleted coupon ${coupon.code}`);
                }}
                className="rounded-lg border border-[#EDC8C3] p-2 text-[#B94A40] hover:bg-[#FDF2F1]"
                title="Delete coupon"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
