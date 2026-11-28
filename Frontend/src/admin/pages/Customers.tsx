import { useMemo, useState } from "react";
import { Eye, Search } from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "@/admin/components/StatusBadge";
import { useAdminData } from "@/admin/context/AdminDataContext";
import type { AdminCustomer, CustomerStatus } from "@/admin/types";
import { formatPrice } from "@/lib/commerce";

export function AdminCustomersPage() {
  const { customers, orders, updateCustomerStatus, globalSearch } = useAdminData();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<AdminCustomer | null>(null);

  const query = (search || globalSearch).trim().toLowerCase();

  const customerRows = useMemo(() => {
    return customers
      .map((customer) => {
        const customerOrders = orders.filter(
          (o) => o.customer.email.toLowerCase() === customer.email.toLowerCase(),
        );
        const totalSpent = customerOrders
          .filter((o) => o.status !== "Cancelled")
          .reduce((sum, o) => sum + o.total, 0);
        return {
          ...customer,
          totalOrders: customerOrders.length,
          totalSpent,
          orders: customerOrders,
        };
      })
      .filter((c) => {
        if (!query) return true;
        return (
          c.name.toLowerCase().includes(query) ||
          c.email.toLowerCase().includes(query) ||
          c.phone.includes(query)
        );
      });
  }, [customers, orders, query]);

  const selectedWithOrders = selected
    ? customerRows.find((c) => c.id === selected.id) ?? null
    : null;

  function handleStatusChange(customerId: string, status: CustomerStatus) {
    updateCustomerStatus(customerId, status);
    toast.success(`Customer account marked as ${status}`);
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#E6DFD3] bg-white p-4">
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#6F7C72]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer name, email, or phone..."
            className="h-9 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] pl-9 pr-3 text-xs focus:border-[#254C3A] focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E6DFD3] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F1E9DE]/70 text-[#4D5B50]">
              <tr>
                <th className="px-4 py-3 font-semibold">Customer Name</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Phone</th>
                <th className="px-4 py-3 font-semibold">Total Orders</th>
                <th className="px-4 py-3 font-semibold">Total Spent</th>
                <th className="px-4 py-3 font-semibold">Registered</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1E9DE]">
              {customerRows.map((customer) => (
                <tr key={customer.id} className="hover:bg-[#FAF7F2]/60">
                  <td className="px-4 py-3 font-semibold text-[#254C3A]">{customer.name}</td>
                  <td className="px-4 py-3 text-[#465349]">{customer.email}</td>
                  <td className="px-4 py-3 text-[#465349]">{customer.phone}</td>
                  <td className="px-4 py-3 font-medium text-[#254C3A]">{customer.totalOrders}</td>
                  <td className="px-4 py-3 font-semibold text-[#254C3A]">
                    {formatPrice(customer.totalSpent)}
                  </td>
                  <td className="px-4 py-3 text-[#556157]">
                    {new Date(customer.registrationDate).toLocaleDateString("en-IN")}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={customer.status}
                      onChange={(e) =>
                        handleStatusChange(customer.id, e.target.value as CustomerStatus)
                      }
                      aria-label={`Account status for ${customer.name}`}
                      className="rounded-lg border border-[#E2D9CB] bg-[#FAF7F2] px-2 py-1 text-[11px] font-medium text-[#254C3A]"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                      <option value="Suspended">Suspended</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setSelected(customer)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E2D9CB] px-2.5 py-1 text-xs font-medium text-[#254C3A] hover:bg-[#F1E9DE]"
                    >
                      <Eye className="size-3.5" /> Profile
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedWithOrders && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E6DFD3] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-[#F1E9DE] pb-3">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#254C3A]">
                  {selectedWithOrders.name}
                </h3>
                <p className="text-xs text-[#647167]">
                  {selectedWithOrders.email} • {selectedWithOrders.phone} •{" "}
                  {selectedWithOrders.city}, {selectedWithOrders.state}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg border border-[#E2D9CB] px-3 py-1 text-xs font-medium text-[#254C3A]"
              >
                Close
              </button>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl bg-[#FAF7F2] p-3 text-xs">
              <div>
                <span className="text-[#6E7A70]">Orders:</span>{" "}
                <strong className="text-[#254C3A]">{selectedWithOrders.totalOrders}</strong>
              </div>
              <div>
                <span className="text-[#6E7A70]">Total Spent:</span>{" "}
                <strong className="text-[#254C3A]">
                  {formatPrice(selectedWithOrders.totalSpent)}
                </strong>
              </div>
              <div>
                <span className="text-[#6E7A70]">Status:</span>{" "}
                <StatusBadge status={selectedWithOrders.status} />
              </div>
            </div>

            <div className="mt-4">
              <h4 className="text-xs font-semibold text-[#254C3A]">Order & Purchase History</h4>
              {selectedWithOrders.orders.length === 0 ? (
                <p className="mt-2 rounded-xl bg-[#FAF7F2] p-3 text-xs text-[#647167]">
                  No orders recorded for this customer yet.
                </p>
              ) : (
                <div className="mt-2 space-y-2">
                  {selectedWithOrders.orders.map((order) => (
                    <div
                      key={order.id}
                      className="flex items-center justify-between rounded-xl border border-[#E6DFD3] p-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#254C3A]">{order.id}</p>
                        <p className="text-[11px] text-[#647167]">
                          {new Date(order.createdAt).toLocaleDateString("en-IN")} •{" "}
                          {order.items.map((i) => `${i.name} (×${i.quantity})`).join(", ")}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-[#254C3A]">{formatPrice(order.total)}</p>
                        <StatusBadge status={order.status} className="mt-1" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
