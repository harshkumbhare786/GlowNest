import { useEffect, useState, type FormEvent } from "react";
import { Save, Package } from "lucide-react";
import { toast } from "sonner";
import { useAdminData } from "@/admin/context/AdminDataContext";
import { useShop } from "@/components/shop-provider";

export function AdminSettingsPage() {
  const { settings, updateSettings } = useAdminData();
  const { shippingSettings, updateShippingSettings } = useShop();
  const [form, setForm] = useState(settings);
  const [shippingEnabled, setShippingEnabled] = useState(shippingSettings.enabled);

  useEffect(() => {
    setShippingEnabled(shippingSettings.enabled);
    setForm((prev) => ({
      ...prev,
      freeShippingThreshold: shippingSettings.freeShippingThreshold,
      standardShippingFee: shippingSettings.standardFee,
    }));
  }, [shippingSettings]);

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateSettings(form);
    
    // Update shop provider shipping settings
    updateShippingSettings({
      enabled: shippingEnabled,
      freeShippingThreshold: form.freeShippingThreshold,
      standardFee: form.standardShippingFee,
    });
    
    toast.success("Store settings saved", {
      description: shippingEnabled
        ? `Delivery charges: ₹${form.standardShippingFee} (free above ₹${form.freeShippingThreshold})`
        : "Free delivery enabled for all orders",
    });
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
        <div className="flex items-center gap-3 mb-4">
          <div className="flex size-10 items-center justify-center rounded-xl bg-[#254C3A]/10">
            <Package className="size-5 text-[#254C3A]" />
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold text-[#254C3A]">Delivery Charges</h2>
            <p className="text-xs text-[#465349]/70">Configure shipping fees and thresholds</p>
          </div>
        </div>

        {/* Enable/Disable Delivery Charges Toggle */}
        <div className="mb-4 rounded-xl border border-[#F1E9DE] bg-[#FAF7F2] p-4">
          <label className="flex cursor-pointer items-center justify-between">
            <div>
              <div className="font-medium text-sm text-[#254C3A]">Enable Delivery Charges</div>
              <div className="text-xs text-[#465349]/70 mt-0.5">
                {shippingEnabled
                  ? "Shipping fees will be applied based on settings below"
                  : "All orders will have free delivery"}
              </div>
            </div>
            <input
              type="checkbox"
              checked={shippingEnabled}
              onChange={(e) => setShippingEnabled(e.target.checked)}
              className="size-4 accent-[#254C3A]"
            />
          </label>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#465349]">
              Standard Shipping Fee (₹)
            </label>
            <input
              type="number"
              min="0"
              disabled={!shippingEnabled}
              value={form.standardShippingFee}
              onChange={(e) =>
                setForm({ ...form, standardShippingFee: Number(e.target.value) || 0 })
              }
              className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <p className="text-[10px] text-[#465349]/60 mt-1">Fee charged for orders below threshold</p>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#465349]">
              Free Shipping Threshold (₹)
            </label>
            <input
              type="number"
              min="0"
              disabled={!shippingEnabled}
              value={form.freeShippingThreshold}
              onChange={(e) =>
                setForm({ ...form, freeShippingThreshold: Number(e.target.value) || 0 })
              }
              className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <p className="text-[10px] text-[#465349]/60 mt-1">Orders above this get free shipping (0 = always free)</p>
          </div>
        </div>

        {/* Preview */}
        {shippingEnabled && (
          <div className="mt-4 rounded-xl border border-[#254C3A]/20 bg-[#254C3A]/5 p-3">
            <div className="text-xs font-semibold text-[#254C3A] mb-1.5">Preview</div>
            <div className="space-y-0.5 text-[10px] text-[#465349]">
              {form.freeShippingThreshold === 0 ? (
                <p>✓ All orders: <strong className="text-[#254C3A]">Free shipping</strong></p>
              ) : (
                <>
                  <p>
                    • Orders below ₹{form.freeShippingThreshold}:{" "}
                    <strong className="text-[#254C3A]">+₹{form.standardShippingFee} shipping</strong>
                  </p>
                  <p>
                    • Orders ₹{form.freeShippingThreshold} and above:{" "}
                    <strong className="text-[#254C3A]">Free shipping</strong>
                  </p>
                </>
              )}
            </div>
          </div>
        )}

        {!shippingEnabled && (
          <div className="mt-4 rounded-xl border border-[#254C3A]/20 bg-[#254C3A]/5 p-3">
            <p className="text-xs text-[#254C3A]">
              ✓ Free shipping is enabled for all orders
            </p>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-[#E6DFD3] bg-white p-6">
        <h2 className="font-display text-xl font-semibold text-[#254C3A]">Payment & Notifications</h2>
        <div className="mt-4 space-y-3">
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
