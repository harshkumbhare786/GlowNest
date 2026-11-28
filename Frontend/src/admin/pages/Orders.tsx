import { useMemo, useState } from "react";
import { Download, Eye, Printer, Search, XCircle } from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "@/admin/components/StatusBadge";
import { useAdminData } from "@/admin/context/AdminDataContext";
import { adminService } from "@/admin/services/adminService";
import type { Order, OrderStatus } from "@/components/shop-provider";
import { formatPrice } from "@/lib/commerce";

export function AdminOrdersPage() {
  const { orders, payments, updateOrderStatus, globalSearch } = useAdminData();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | OrderStatus>("All");
  const [dateFilter, setDateFilter] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const query = (search || globalSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    return orders.filter((order) => {
      if (statusFilter !== "All" && order.status !== statusFilter) return false;
      if (dateFilter && !order.createdAt.startsWith(dateFilter)) return false;
      if (!query) return true;
      return (
        order.id.toLowerCase().includes(query) ||
        order.customer.name.toLowerCase().includes(query) ||
        order.customer.email.toLowerCase().includes(query)
      );
    });
  }, [orders, statusFilter, dateFilter, query]);

  function getOrderPaymentStatus(order: Order): string {
    const txn = payments.find((p) => p.orderId === order.id);
    if (txn) return txn.status;
    return order.paymentMethod === "Online payment" ? "Successful" : "Pending";
  }

  function handleStatusChange(orderId: string, status: OrderStatus) {
    updateOrderStatus(orderId, status);
    if (selectedOrder?.id === orderId) {
      setSelectedOrder({ ...selectedOrder, status });
    }
    toast.success(`Order ${orderId} updated to ${status}`);
  }

  function handleDownloadInvoice(order: Order) {
    const lines = [
      `GLOWNEST SKINCARE - INVOICE`,
      `Order ID: ${order.id}`,
      `Date: ${new Date(order.createdAt).toLocaleString("en-IN")}`,
      `Customer: ${order.customer.name} (${order.customer.email}, ${order.customer.phone})`,
      `Shipping Address: ${order.address.house}, ${order.address.street}, ${order.address.city}, ${order.address.state} - ${order.address.pin}`,
      ``,
      `Items:`,
      ...order.items.map(
        (item) => `- ${item.name} x${item.quantity} = ${formatPrice(item.price * item.quantity)}`,
      ),
      ``,
      `Subtotal: ${formatPrice(order.subtotal)}`,
      `Discount: -${formatPrice(order.discount)}`,
      `Shipping: ${order.shipping === 0 ? "Free" : formatPrice(order.shipping)}`,
      `Total: ${formatPrice(order.total)}`,
      `Payment Method: ${order.paymentMethod}`,
      `Order Status: ${order.status}`,
    ].join("\n");

    const blob = new Blob([lines], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `invoice-${order.id}.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`Downloaded invoice for ${order.id}`);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#E6DFD3] bg-white p-4">
        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#6F7C72]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID or customer..."
            className="h-9 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] pl-9 pr-3 text-xs focus:border-[#254C3A] focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
          className="h-9 rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs text-[#254C3A] focus:border-[#254C3A] focus:outline-none"
        >
          <option value="All">All Statuses</option>
          {adminService.nextOrderStatusOptions().map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          aria-label="Filter by order date"
          className="h-9 rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs text-[#254C3A] focus:border-[#254C3A] focus:outline-none"
        />

        {dateFilter && (
          <button
            type="button"
            onClick={() => setDateFilter("")}
            className="text-xs font-medium text-[#254C3A] hover:underline"
          >
            Clear date
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E6DFD3] bg-white shadow-[0_2px_10px_rgba(37,76,58,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F1E9DE]/70 text-[#4D5B50]">
              <tr>
                <th className="px-4 py-3 font-semibold">Order ID</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Products</th>
                <th className="px-4 py-3 font-semibold">Total</th>
                <th className="px-4 py-3 font-semibold">Payment</th>
                <th className="px-4 py-3 font-semibold">Order Status</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1E9DE]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-[#647167]">
                    No orders match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FAF7F2]/60">
                    <td className="px-4 py-3 font-semibold text-[#254C3A]">{order.id}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#254C3A]">{order.customer.name}</p>
                      <p className="text-[11px] text-[#6E7A70]">{order.customer.email}</p>
                    </td>
                    <td className="px-4 py-3 text-[#556157]">
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </td>
                    <td className="px-4 py-3 text-[#465349]">
                      {order.items.length} {order.items.length === 1 ? "item" : "items"}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#254C3A]">{formatPrice(order.total)}</td>
                    <td className="px-4 py-3">
                      <p className="text-[11px] text-[#465349]">{order.paymentMethod}</p>
                      <StatusBadge status={getOrderPaymentStatus(order)} className="mt-1" />
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                        aria-label={`Order status for ${order.id}`}
                        className="rounded-lg border border-[#E2D9CB] bg-[#FAF7F2] px-2 py-1 text-[11px] font-medium text-[#254C3A] focus:border-[#254C3A] focus:outline-none"
                      >
                        {adminService.nextOrderStatusOptions().map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className="rounded-lg border border-[#E2D9CB] p-1.5 text-[#254C3A] hover:bg-[#F1E9DE]"
                          title="View order details"
                        >
                          <Eye className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadInvoice(order)}
                          className="rounded-lg border border-[#E2D9CB] p-1.5 text-[#254C3A] hover:bg-[#F1E9DE]"
                          title="Download invoice"
                        >
                          <Download className="size-3.5" />
                        </button>
                        {order.status !== "Cancelled" && order.status !== "Delivered" && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(order.id, "Cancelled")}
                            className="rounded-lg border border-[#EDC8C3] p-1.5 text-[#B94A40] hover:bg-[#FDF2F1]"
                            title="Cancel order"
                          >
                            <XCircle className="size-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E6DFD3] bg-white p-6 shadow-xl">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F1E9DE] pb-4">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#254C3A]">
                  Order {selectedOrder.id}
                </h3>
                <p className="text-xs text-[#647167]">
                  Placed on {new Date(selectedOrder.createdAt).toLocaleString("en-IN")}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E2D9CB] px-3 py-1.5 text-xs font-medium text-[#254C3A] hover:bg-[#F1E9DE]"
                >
                  <Printer className="size-3.5" /> Print
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadInvoice(selectedOrder)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#254C3A] px-3 py-1.5 text-xs font-medium text-[#FAF7F2]"
                >
                  <Download className="size-3.5" /> Invoice
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="rounded-lg border border-[#E2D9CB] px-3 py-1.5 text-xs font-medium text-[#254C3A]"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-[#FAF7F2] p-3.5 text-xs">
                <p className="font-semibold text-[#254C3A]">Customer Details</p>
                <p className="mt-1 font-medium">{selectedOrder.customer.name}</p>
                <p className="text-[#556157]">{selectedOrder.customer.email}</p>
                <p className="text-[#556157]">{selectedOrder.customer.phone}</p>
              </div>
              <div className="rounded-xl bg-[#FAF7F2] p-3.5 text-xs">
                <p className="font-semibold text-[#254C3A]">Shipping Address</p>
                <p className="mt-1 text-[#465349]">
                  {selectedOrder.address.house}, {selectedOrder.address.street}
                </p>
                <p className="text-[#465349]">
                  {selectedOrder.address.city}, {selectedOrder.address.state} -{" "}
                  {selectedOrder.address.pin}
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-[#E6DFD3] p-4">
              <p className="mb-2 text-xs font-semibold text-[#254C3A]">Order Items</p>
              <div className="divide-y divide-[#F1E9DE] text-xs">
                {selectedOrder.items.map((item) => (
                  <div key={item.productId} className="flex items-center justify-between py-2">
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <span className="font-semibold text-[#254C3A]">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-3 space-y-1 border-t border-[#F1E9DE] pt-3 text-xs">
                <div className="flex justify-between text-[#556157]">
                  <span>Subtotal</span>
                  <span>{formatPrice(selectedOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#556157]">
                  <span>Discount</span>
                  <span>-{formatPrice(selectedOrder.discount)}</span>
                </div>
                <div className="flex justify-between text-[#556157]">
                  <span>Shipping</span>
                  <span>{selectedOrder.shipping === 0 ? "Free" : formatPrice(selectedOrder.shipping)}</span>
                </div>
                <div className="flex justify-between pt-1 text-sm font-semibold text-[#254C3A]">
                  <span>Total</span>
                  <span>{formatPrice(selectedOrder.total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
