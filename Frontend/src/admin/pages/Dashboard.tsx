import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowUpRight,
  Clock,
  CreditCard,
  IndianRupee,
  Package,
  ShoppingCart,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { StatCard } from "@/admin/components/StatCard";
import { StatusBadge } from "@/admin/components/StatusBadge";
import { useAdminData } from "@/admin/context/AdminDataContext";
import { formatPrice } from "@/lib/commerce";

type RangeFilter = "daily" | "weekly" | "monthly" | "yearly";

const REVENUE_SERIES: Record<RangeFilter, Array<{ label: string; revenue: number; orders: number }>> = {
  daily: [
    { label: "Mon", revenue: 6420, orders: 5 },
    { label: "Tue", revenue: 8190, orders: 7 },
    { label: "Wed", revenue: 7340, orders: 6 },
    { label: "Thu", revenue: 11250, orders: 9 },
    { label: "Fri", revenue: 14800, orders: 11 },
    { label: "Sat", revenue: 18420, orders: 14 },
    { label: "Sun", revenue: 15900, orders: 12 },
  ],
  weekly: [
    { label: "Wk 1", revenue: 34200, orders: 28 },
    { label: "Wk 2", revenue: 41800, orders: 34 },
    { label: "Wk 3", revenue: 39100, orders: 31 },
    { label: "Wk 4", revenue: 52600, orders: 42 },
  ],
  monthly: [
    { label: "Jun", revenue: 112000, orders: 86 },
    { label: "Jul", revenue: 128400, orders: 98 },
    { label: "Aug", revenue: 141200, orders: 110 },
    { label: "Sep", revenue: 156900, orders: 121 },
    { label: "Oct", revenue: 184500, orders: 144 },
    { label: "Nov", revenue: 212800, orders: 165 },
  ],
  yearly: [
    { label: "2023", revenue: 890000, orders: 710 },
    { label: "2024", revenue: 1340000, orders: 1050 },
    { label: "2025", revenue: 1790000, orders: 1390 },
    { label: "2026", revenue: 2140000, orders: 1680 },
  ],
};

export function AdminDashboardPage() {
  const { products, orders, payments, customers, settings } = useAdminData();
  const [range, setRange] = useState<RangeFilter>("monthly");

  const stats = useMemo(() => {
    const collectedRevenue = payments
      .filter((p) => p.status === "Successful")
      .reduce((sum, p) => sum + p.amount, 0);
    const pendingOrders = orders.filter((o) => o.status === "Pending").length;
    const lowStockProducts = products.filter((p) => p.stock < settings.lowStockThreshold);

    const statusCounts = orders.reduce<Record<string, number>>((acc, order) => {
      acc[order.status] = (acc[order.status] ?? 0) + 1;
      return acc;
    }, {});

    const bestSellers = [...products]
      .sort((a, b) => Number(b.bestSeller) - Number(a.bestSeller) || b.reviewsCount - a.reviewsCount)
      .slice(0, 5);

    return {
      collectedRevenue,
      totalOrders: orders.length,
      totalProducts: products.length,
      totalCustomers: customers.length,
      pendingOrders,
      lowStockProducts,
      statusCounts,
      bestSellers,
    };
  }, [products, orders, payments, customers, settings.lowStockThreshold]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Collected Revenue"
          value={formatPrice(stats.collectedRevenue)}
          subtitle="From successful transactions"
          icon={IndianRupee}
          tone="success"
        />
        <StatCard
          title="Total Orders"
          value={stats.totalOrders}
          subtitle={`${stats.statusCounts["Delivered"] ?? 0} delivered`}
          icon={ShoppingCart}
        />
        <StatCard
          title="Total Products"
          value={stats.totalProducts}
          subtitle="Active skincare catalog"
          icon={Package}
        />
        <StatCard
          title="Total Customers"
          value={stats.totalCustomers}
          subtitle={`${customers.filter((c) => c.status === "Active").length} active accounts`}
          icon={Users}
        />
        <StatCard
          title="Pending Orders"
          value={stats.pendingOrders}
          subtitle="Awaiting confirmation"
          icon={Clock}
          tone={stats.pendingOrders > 0 ? "warning" : "default"}
        />
        <StatCard
          title="Low Stock Products"
          value={stats.lowStockProducts.length}
          subtitle={`Below ${settings.lowStockThreshold} units`}
          icon={AlertTriangle}
          tone={stats.lowStockProducts.length > 0 ? "danger" : "success"}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-[#E6DFD3] bg-white p-5 shadow-[0_2px_10px_rgba(37,76,58,0.04)] xl:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#254C3A]">Revenue Analytics</h2>
              <p className="text-xs text-[#647167]">Projected revenue trends — connect a live analytics source to replace with real data</p>
            </div>
            <div className="inline-flex rounded-xl bg-[#F1E9DE] p-1">
              {(["daily", "weekly", "monthly", "yearly"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setRange(option)}
                  className={`rounded-lg px-3 py-1 text-xs font-medium capitalize transition-colors ${
                    range === option
                      ? "bg-[#254C3A] text-[#FAF7F2]"
                      : "text-[#4D5B50] hover:text-[#254C3A]"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_SERIES[range]}>
                <defs>
                  <linearGradient id="glownestRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#254C3A" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#254C3A" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDE5D8" />
                <XAxis dataKey="label" tick={{ fill: "#647167", fontSize: 12 }} />
                <YAxis tick={{ fill: "#647167", fontSize: 12 }} />
                <Tooltip
                  formatter={(value: number) => [formatPrice(value), "Revenue"]}
                  contentStyle={{
                    borderRadius: "12px",
                    borderColor: "#E6DFD3",
                    backgroundColor: "#FFFFFF",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#254C3A"
                  strokeWidth={2.2}
                  fill="url(#glownestRevenue)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E6DFD3] bg-white p-5 shadow-[0_2px_10px_rgba(37,76,58,0.04)]">
          <h2 className="font-display text-xl font-semibold text-[#254C3A]">Order Status Overview</h2>
          <p className="text-xs text-[#647167]">Distribution across fulfillment stages</p>
          <div className="mt-4 space-y-3">
            {(["Pending", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled"] as const).map(
              (status) => {
                const count = stats.statusCounts[status] ?? 0;
                const pct = orders.length > 0 ? Math.round((count / orders.length) * 100) : 0;
                return (
                  <div key={status} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <StatusBadge status={status} />
                      <span className="font-medium text-[#254C3A]">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-[#F1E9DE]">
                      <div
                        className="h-full rounded-full bg-[#254C3A]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              },
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E6DFD3] bg-white p-5 shadow-[0_2px_10px_rgba(37,76,58,0.04)]">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[#254C3A]">Recent Orders</h2>
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#254C3A] hover:underline"
            >
              View all <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#F1E9DE] text-[#6E7A70]">
                  <th className="py-2 pr-3 font-medium">Order</th>
                  <th className="py-2 pr-3 font-medium">Customer</th>
                  <th className="py-2 pr-3 font-medium">Amount</th>
                  <th className="py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F6F1E9]">
                {orders.slice(0, 5).map((order) => (
                  <tr key={order.id}>
                    <td className="py-2.5 pr-3 font-semibold text-[#254C3A]">{order.id}</td>
                    <td className="py-2.5 pr-3 text-[#465349]">{order.customer.name}</td>
                    <td className="py-2.5 pr-3 font-medium text-[#254C3A]">{formatPrice(order.total)}</td>
                    <td className="py-2.5">
                      <StatusBadge status={order.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E6DFD3] bg-white p-5 shadow-[0_2px_10px_rgba(37,76,58,0.04)]">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[#254C3A]">Recent Transactions</h2>
            <Link
              to="/admin/payments"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#254C3A] hover:underline"
            >
              Monitor <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#F1E9DE] text-[#6E7A70]">
                  <th className="py-2 pr-3 font-medium">Txn ID</th>
                  <th className="py-2 pr-3 font-medium">Method</th>
                  <th className="py-2 pr-3 font-medium">Amount</th>
                  <th className="py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F6F1E9]">
                {payments.slice(0, 5).map((txn) => (
                  <tr key={txn.id}>
                    <td className="py-2.5 pr-3 font-semibold text-[#254C3A]">
                      <span className="inline-flex items-center gap-1.5">
                        <CreditCard className="size-3.5 text-[#6E7A70]" />
                        {txn.id}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-[#465349]">{txn.method}</td>
                    <td className="py-2.5 pr-3 font-medium text-[#254C3A]">{formatPrice(txn.amount)}</td>
                    <td className="py-2.5">
                      <StatusBadge status={txn.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E6DFD3] bg-white p-5 shadow-[0_2px_10px_rgba(37,76,58,0.04)]">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[#254C3A]">Best-Selling Products</h2>
            <Link
              to="/admin/products"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#254C3A] hover:underline"
            >
              Catalog <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {stats.bestSellers.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#F1E9DE] bg-[#FAF7F2]/60 p-2.5"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={item.images[0]}
                    alt={item.name}
                    className="size-10 rounded-lg object-cover"
                  />
                  <div>
                    <p className="text-xs font-semibold text-[#254C3A]">{item.name}</p>
                    <p className="text-[11px] text-[#647167]">
                      {item.category} • {item.reviewsCount} reviews
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-[#254C3A]">{formatPrice(item.price)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E6DFD3] bg-white p-5 shadow-[0_2px_10px_rgba(37,76,58,0.04)]">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[#254C3A]">Low-Stock Alerts</h2>
            <Link
              to="/admin/inventory"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#254C3A] hover:underline"
            >
              Restock <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
          {stats.lowStockProducts.length === 0 ? (
            <p className="rounded-xl bg-[#E6F1EA] p-4 text-xs text-[#254C3A]">
              All products are well-stocked above {settings.lowStockThreshold} units.
            </p>
          ) : (
            <div className="space-y-2.5">
              {stats.lowStockProducts.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-[#EDC8C3] bg-[#FDF6F5] px-3.5 py-2.5"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#254C3A]">{item.name}</p>
                    <p className="text-[11px] text-[#647167]">SKU: {item.sku}</p>
                  </div>
                  <StatusBadge status={item.stock === 0 ? "Out of Stock" : `${item.stock} left`} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
