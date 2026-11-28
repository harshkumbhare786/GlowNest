import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  Eye,
  IndianRupee,
  RotateCcw,
  Search,
  XOctagon,
} from "lucide-react";
import { toast } from "sonner";
import { StatCard } from "@/admin/components/StatCard";
import { StatusBadge } from "@/admin/components/StatusBadge";
import { useAdminData } from "@/admin/context/AdminDataContext";
import { adminService } from "@/admin/services/adminService";
import type { PaymentMethod, PaymentStatus, PaymentTransaction } from "@/admin/types";
import { formatPrice } from "@/lib/commerce";

export function AdminPaymentsPage() {
  const { payments, orders, refundPayment, globalSearch } = useAdminData();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | PaymentStatus>("All");
  const [methodFilter, setMethodFilter] = useState<"All" | PaymentMethod>("All");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedTxn, setSelectedTxn] = useState<PaymentTransaction | null>(null);
  const [refundTarget, setRefundTarget] = useState<PaymentTransaction | null>(null);
  const [refundReason, setRefundReason] = useState("");

  const query = (search || globalSearch).trim().toLowerCase();

  const metrics = useMemo(() => {
    const successful = payments.filter((p) => p.status === "Successful");
    const pending = payments.filter((p) => p.status === "Pending");
    const failed = payments.filter((p) => p.status === "Failed");
    const refunded = payments.filter((p) => p.status === "Refunded");

    const collectedRevenue = successful.reduce((sum, p) => sum + p.amount, 0);
    const pendingCodAmount = pending.reduce((sum, p) => sum + p.amount, 0);
    const refundedAmount = refunded.reduce((sum, p) => sum + p.amount, 0);

    return {
      totalPayments: payments.length,
      successfulCount: successful.length,
      pendingCount: pending.length,
      pendingCodAmount,
      failedCount: failed.length,
      refundedAmount,
      collectedRevenue,
    };
  }, [payments]);

  const filtered = useMemo(() => {
    return payments.filter((txn) => {
      if (statusFilter !== "All" && txn.status !== statusFilter) return false;
      if (methodFilter !== "All" && txn.method !== methodFilter) return false;
      const txnDate = txn.paymentDate.slice(0, 10);
      if (fromDate && txnDate < fromDate) return false;
      if (toDate && txnDate > toDate) return false;
      if (!query) return true;
      return (
        txn.id.toLowerCase().includes(query) ||
        txn.orderId.toLowerCase().includes(query) ||
        txn.customerName.toLowerCase().includes(query)
      );
    });
  }, [payments, statusFilter, methodFilter, fromDate, toDate, query]);

  function handleExportCsv() {
    adminService.exportCsv(
      "glownest-payments-report.csv",
      ["Transaction ID", "Order ID", "Customer", "Date", "Method", "Amount", "Status", "Gateway Ref"],
      filtered.map((t) => [
        t.id,
        t.orderId,
        t.customerName,
        new Date(t.paymentDate).toLocaleDateString("en-IN"),
        t.method,
        t.amount,
        t.status,
        t.gatewayRef,
      ]),
    );
    toast.success("Exported payment report CSV");
  }

  function confirmRefund() {
    if (!refundTarget) return;
    refundPayment(refundTarget.id, refundReason);
    toast.success(`Simulated refund completed for ${refundTarget.id}`);
    setRefundTarget(null);
    setRefundReason("");
  }

  const linkedOrder = selectedTxn ? orders.find((o) => o.id === selectedTxn.orderId) : undefined;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#EED7AD] bg-[#FBF6EB] px-4 py-3 text-xs text-[#7A5013]">
        <strong>Demo Payment Ledger:</strong> Transactions shown here use simulated gateway records and
        dummy COD/online statuses for frontend testing—no real financial charges are processed.
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Collected Revenue"
          value={formatPrice(metrics.collectedRevenue)}
          subtitle="Settled online & delivered COD only"
          icon={IndianRupee}
          tone="success"
        />
        <StatCard
          title="Total Payments"
          value={metrics.totalPayments}
          subtitle="All tracked transactions"
          icon={CreditCard}
        />
        <StatCard
          title="Successful Payments"
          value={metrics.successfulCount}
          subtitle="Confirmed settlements"
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          title="Pending COD / Unsettled"
          value={`${metrics.pendingCount} (${formatPrice(metrics.pendingCodAmount)})`}
          subtitle="Excluded from collected revenue"
          icon={Clock}
          tone="warning"
        />
        <StatCard
          title="Failed Payments"
          value={metrics.failedCount}
          subtitle="Excluded from revenue"
          icon={XOctagon}
          tone={metrics.failedCount > 0 ? "danger" : "default"}
        />
        <StatCard
          title="Refunded Amount"
          value={formatPrice(metrics.refundedAmount)}
          subtitle="Simulated refunds issued"
          icon={RotateCcw}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6DFD3] bg-white p-4">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#6F7C72]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Txn ID, Order ID, Customer..."
              className="h-9 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] pl-9 pr-3 text-xs focus:border-[#254C3A] focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="h-9 rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs text-[#254C3A]"
          >
            <option value="All">All Statuses</option>
            <option value="Successful">Successful</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
            <option value="Refunded">Refunded</option>
          </select>

          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value as typeof methodFilter)}
            className="h-9 rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs text-[#254C3A]"
          >
            <option value="All">All Methods</option>
            <option value="Cash on Delivery (COD)">Cash on Delivery (COD)</option>
            <option value="Dummy Online Payment">Dummy Online Payment</option>
          </select>

          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            aria-label="From date"
            className="h-9 rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-2.5 text-xs text-[#254C3A]"
          />
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            aria-label="To date"
            className="h-9 rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-2.5 text-xs text-[#254C3A]"
          />
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#254C3A] px-4 text-xs font-medium text-[#FAF7F2] hover:bg-[#1C3B2D]"
        >
          <Download className="size-3.5" /> Export CSV
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E6DFD3] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F1E9DE]/70 text-[#4D5B50]">
              <tr>
                <th className="px-4 py-3 font-semibold">Transaction ID</th>
                <th className="px-4 py-3 font-semibold">Order ID</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Payment Date</th>
                <th className="px-4 py-3 font-semibold">Method</th>
                <th className="px-4 py-3 font-semibold">Amount</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1E9DE]">
              {filtered.map((txn) => {
                const canRefund =
                  txn.method === "Dummy Online Payment" && txn.status === "Successful";
                return (
                  <tr key={txn.id} className="hover:bg-[#FAF7F2]/60">
                    <td className="px-4 py-3 font-semibold text-[#254C3A]">{txn.id}</td>
                    <td className="px-4 py-3 font-medium text-[#465349]">{txn.orderId}</td>
                    <td className="px-4 py-3 text-[#465349]">{txn.customerName}</td>
                    <td className="px-4 py-3 text-[#556157]">
                      {new Date(txn.paymentDate).toLocaleDateString("en-IN")}
                    </td>
                    <td className="px-4 py-3 text-[#465349]">{txn.method}</td>
                    <td className="px-4 py-3 font-semibold text-[#254C3A]">{formatPrice(txn.amount)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={txn.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedTxn(txn)}
                          className="rounded-lg border border-[#E2D9CB] p-1.5 text-[#254C3A] hover:bg-[#F1E9DE]"
                          title="View transaction & linked order"
                        >
                          <Eye className="size-3.5" />
                        </button>
                        {canRefund && (
                          <button
                            type="button"
                            onClick={() => setRefundTarget(txn)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#EED7AD] bg-[#FBF6EB] px-2.5 py-1 text-[11px] font-medium text-[#9A6315] hover:bg-[#F7EBD2]"
                          >
                            <RotateCcw className="size-3" /> Refund
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {selectedTxn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#E6DFD3] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-[#F1E9DE] pb-3">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#254C3A]">
                  Transaction {selectedTxn.id}
                </h3>
                <p className="text-xs text-[#647167]">Ref: {selectedTxn.gatewayRef}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTxn(null)}
                className="rounded-lg border border-[#E2D9CB] px-3 py-1 text-xs font-medium text-[#254C3A]"
              >
                Close
              </button>
            </div>
            <div className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#FAF7F2] p-3">
                <div>
                  <span className="text-[#6E7A70]">Amount:</span>{" "}
                  <strong className="text-[#254C3A]">{formatPrice(selectedTxn.amount)}</strong>
                </div>
                <div>
                  <span className="text-[#6E7A70]">Status:</span> <StatusBadge status={selectedTxn.status} />
                </div>
                <div>
                  <span className="text-[#6E7A70]">Method:</span> <strong>{selectedTxn.method}</strong>
                </div>
                <div>
                  <span className="text-[#6E7A70]">Linked Order:</span>{" "}
                  <strong>{selectedTxn.orderId}</strong>
                </div>
              </div>

              {linkedOrder && (
                <div className="rounded-xl border border-[#E6DFD3] p-3">
                  <p className="font-semibold text-[#254C3A]">Linked Order Summary</p>
                  <p className="mt-1 text-[#556157]">
                    Customer: {linkedOrder.customer.name} • Order Status: {linkedOrder.status}
                  </p>
                  <ul className="mt-2 space-y-1 text-[#465349]">
                    {linkedOrder.items.map((item) => (
                      <li key={item.productId}>
                        • {item.name} × {item.quantity} ({formatPrice(item.price * item.quantity)})
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedTxn.refundedAt && (
                <div className="rounded-xl bg-[#FDF2F1] p-3 text-[#B94A40]">
                  Refunded on {new Date(selectedTxn.refundedAt).toLocaleDateString("en-IN")}:{" "}
                  {selectedTxn.refundReason}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {refundTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#E6DFD3] bg-white p-6 shadow-xl">
            <h3 className="font-display text-2xl font-semibold text-[#254C3A]">Simulate Refund</h3>
            <p className="mt-1 text-xs text-[#647167]">
              Issue a simulated refund of <strong>{formatPrice(refundTarget.amount)}</strong> for{" "}
              {refundTarget.id} ({refundTarget.customerName}).
            </p>
            <div className="mt-4">
              <label className="mb-1 block text-xs font-medium text-[#465349]">Refund Reason</label>
              <input
                type="text"
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                placeholder="e.g. Customer returned unopened product"
                className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs focus:border-[#254C3A] focus:outline-none"
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRefundTarget(null)}
                className="rounded-xl border border-[#E2D9CB] px-4 py-2 text-xs font-medium text-[#254C3A]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmRefund}
                className="rounded-xl bg-[#B94A40] px-4 py-2 text-xs font-semibold text-white hover:bg-[#9E3C33]"
              >
                Confirm Refund
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
