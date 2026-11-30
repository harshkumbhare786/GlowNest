import { useEffect, useMemo, useState } from "react";
import { Download, Users, UserCheck } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { StatCard } from "@/admin/components/StatCard";
import { useAdminData } from "@/admin/context/AdminDataContext";
import { adminService } from "@/admin/services/adminService";
import { formatPrice } from "@/lib/commerce";
import { adminApi, type AdminStats } from "@/lib/api";
import { CheckCircle2, IndianRupee, ShoppingBag, TrendingUp } from "lucide-react";

const CATEGORY_COLORS = ["#254C3A", "#5B8C72", "#92B49F", "#C7A78B", "#D97F73"];

const MONTHLY_DATA = [
  { month: "Jun", revenue: 112000, customers: 42 },
  { month: "Jul", revenue: 128400, customers: 58 },
  { month: "Aug", revenue: 141200, customers: 74 },
  { month: "Sep", revenue: 156900, customers: 91 },
  { month: "Oct", revenue: 184500, customers: 118 },
  { month: "Nov", revenue: 212800, customers: 145 },
];

export function AdminAnalyticsPage() {
  const { products, orders, payments, categories } = useAdminData();
  const [period, setPeriod] = useState<"3m" | "6m" | "all">("6m");
  const [backendStats, setBackendStats] = useState<AdminStats | null>(null);

  // Fetch real user counts from backend (non-blocking — falls back gracefully)
  useEffect(() => {
    adminApi
      .getStats()
      .then(setBackendStats)
      .catch(() => {
        // Backend may not be running in demo mode — silently ignore
      });
  }, []);

  const stats = useMemo(() => {
    const totalSales = orders
      .filter((o) => o.status !== "Cancelled")
      .reduce((sum, o) => sum + o.total, 0);
    const successfulPayments = payments.filter((p) => p.status === "Successful").length;
    const paymentSuccessRate =
      payments.length > 0 ? Math.round((successfulPayments / payments.length) * 100) : 0;

    const categorySales = categories.map((category) => {
      const catProducts = products.filter((p) => p.category === category);
      const value = catProducts.reduce((sum, p) => sum + p.price * Math.max(1, p.reviewsCount), 0);
      return { name: category, value };
    });

    const visibleMonthly = period === "3m" ? MONTHLY_DATA.slice(-3) : MONTHLY_DATA;

    const inventoryHealth = [
      { name: "Healthy (10+)", count: products.filter((p) => p.stock >= 10).length },
      { name: "Low (1-9)", count: products.filter((p) => p.stock > 0 && p.stock < 10).length },
      { name: "Out (0)", count: products.filter((p) => p.stock === 0).length },
    ];

    return {
      totalSales,
      paymentSuccessRate,
      categorySales,
      visibleMonthly,
      inventoryHealth,
      avgOrderValue: orders.length > 0 ? Math.round(totalSales / orders.length) : 0,
    };
  }, [orders, payments, products, categories, period]);

  function exportAnalyticsCsv() {
    adminService.exportCsv(
      "glownest-analytics-report.csv",
      ["Month", "Revenue (INR)", "Cumulative Customers"],
      stats.visibleMonthly.map((m) => [m.month, m.revenue, m.customers]),
    );
    toast.success("Exported analytics report CSV");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6DFD3] bg-white p-4">
        <div className="inline-flex rounded-xl bg-[#F1E9DE] p-1">
          {(
            [
              { id: "3m", label: "Last 3 Months" },
              { id: "6m", label: "Last 6 Months" },
              { id: "all", label: "All Time" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setPeriod(tab.id)}
              className={`rounded-lg px-3 py-1 text-xs font-medium ${
                period === tab.id ? "bg-[#254C3A] text-[#FAF7F2]" : "text-[#4D5B50]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={exportAnalyticsCsv}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#254C3A] px-4 text-xs font-medium text-[#FAF7F2] hover:bg-[#1C3B2D]"
        >
          <Download className="size-3.5" /> Export Report CSV
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Sales" value={formatPrice(stats.totalSales)} icon={IndianRupee} tone="success" />
        <StatCard title="Avg Order Value" value={formatPrice(stats.avgOrderValue)} icon={ShoppingBag} />
        <StatCard
          title="Payment Success Rate"
          value={`${stats.paymentSuccessRate}%`}
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard title="Active SKUs" value={products.length} icon={TrendingUp} />
      </div>

      {backendStats && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Registered Users"
            value={backendStats.totalUsers}
            subtitle="Total accounts in database"
            icon={Users}
          />
          <StatCard
            title="Customers"
            value={backendStats.totalCustomers}
            subtitle="Non-admin accounts"
            icon={Users}
          />
          <StatCard
            title="Admins"
            value={backendStats.totalAdmins}
            subtitle="Admin role accounts"
            icon={UserCheck}
            tone="success"
          />
          <StatCard
            title="New This Month"
            value={backendStats.newThisMonth}
            subtitle="Registered this calendar month"
            icon={TrendingUp}
          />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E6DFD3] bg-white p-5">
          <h2 className="font-display text-xl font-semibold text-[#254C3A]">Monthly Revenue</h2>
          <p className="mt-0.5 text-xs text-[#8A9A8C]">Projected figures — integrate a live analytics pipeline to replace with real data</p>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.visibleMonthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDE5D8" />
                <XAxis dataKey="month" tick={{ fill: "#647167", fontSize: 12 }} />
                <YAxis tick={{ fill: "#647167", fontSize: 12 }} />
                <Tooltip formatter={(val: number) => [formatPrice(val), "Revenue"]} />
                <Bar dataKey="revenue" fill="#254C3A" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E6DFD3] bg-white p-5">
          <h2 className="font-display text-xl font-semibold text-[#254C3A]">Category-Wise Sales</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.categorySales}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  label={(entry) => entry.name}
                >
                  {stats.categorySales.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={CATEGORY_COLORS[idx % CATEGORY_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(val: number) => formatPrice(val)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E6DFD3] bg-white p-5">
          <h2 className="font-display text-xl font-semibold text-[#254C3A]">Customer Growth</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.visibleMonthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDE5D8" />
                <XAxis dataKey="month" tick={{ fill: "#647167", fontSize: 12 }} />
                <YAxis tick={{ fill: "#647167", fontSize: 12 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="customers"
                  stroke="#5B8C72"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "#254C3A" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E6DFD3] bg-white p-5">
          <h2 className="font-display text-xl font-semibold text-[#254C3A]">Inventory Performance</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.inventoryHealth} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#EDE5D8" />
                <XAxis type="number" tick={{ fill: "#647167", fontSize: 12 }} />
                <YAxis dataKey="name" type="category" width={110} tick={{ fill: "#647167", fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#5B8C72" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
