import { useState, type FormEvent } from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { useAdminData } from "@/admin/context/AdminDataContext";

export function AdminSettingsPage() {
  const { settings, updateSettings } = useAdminData();
  const [form, setForm] = useState(settings);

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateSettings(form);
    toast.success("Store settings saved");
  }

  return (
    <form onSubmit={handleSave} className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-2xl border border-[#E6DFD3] bg-white p-6">
        <h2 className="font-display text-xl font-semibold text-[#254C3A]">General Store Information</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#465349]">Store Name</label>
            <input
              type="text"
              value={form.storeName}
              onChange={(e) => setForm({ ...form, storeName: e.target.value })}
              className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#465349]">Support Email</label>
            <input
              type="email"
              value={form.supportEmail}
              onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
              className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#465349]">Support Phone</label>
            <input
              type="text"
              value={form.supportPhone}
              onChange={(e) => setForm({ ...form, supportPhone: e.target.value })}
              className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#465349]">Low Stock Alert Threshold</label>
            <input
              type="number"
              min="1"
              value={form.lowStockThreshold}
              onChange={(e) => setForm({ ...form, lowStockThreshold: Number(e.target.value) || 10 })}
              className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs"
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E6DFD3] bg-white p-6">
        <h2 className="font-display text-xl font-semibold text-[#254C3A]">Shipping & Payment Controls</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#465349]">
              Free Shipping Threshold (₹)
            </label>
            <input
              type="number"
              min="0"
              value={form.freeShippingThreshold}
              onChange={(e) =>
                setForm({ ...form, freeShippingThreshold: Number(e.target.value) || 0 })
              }
              className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#465349]">
              Standard Shipping Fee (₹)
            </label>
            <input
              type="number"
              min="0"
              value={form.standardShippingFee}
              onChange={(e) =>
                setForm({ ...form, standardShippingFee: Number(e.target.value) || 0 })
              }
              className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs"
            />
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {(
            [
              { key: "codEnabled", label: "Enable Cash on Delivery (COD)" },
              { key: "onlinePaymentEnabled", label: "Enable Dummy Online Payments" },
              { key: "orderNotifications", label: "New Order Notifications" },
              { key: "lowStockAlerts", label: "Low Stock Alerts" },
            ] as const
          ).map((item) => (
            <label
              key={item.key}
              className="flex cursor-pointer items-center justify-between rounded-xl border border-[#F1E9DE] bg-[#FAF7F2] p-3 text-xs"
            >
              <span className="font-medium text-[#254C3A]">{item.label}</span>
              <input
                type="checkbox"
                checked={form[item.key]}
                onChange={(e) => setForm({ ...form, [item.key]: e.target.checked })}
                className="size-4 accent-[#254C3A]"
              />
            </label>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#254C3A] px-5 py-2.5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#1C3B2D]"
        >
          <Save className="size-4" /> Save Settings
        </button>
      </div>
    </form>
  );
}
