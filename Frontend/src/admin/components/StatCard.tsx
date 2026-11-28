import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type StatCardProps = {
  title: string;
  value: string | number;
  subtitle?: string | undefined;
  icon: LucideIcon;
  tone?: "default" | "success" | "warning" | "danger" | undefined;
};

const TONE_STYLES: Record<NonNullable<StatCardProps["tone"]>, string> = {
  default: "bg-[#F1E9DE] text-[#254C3A]",
  success: "bg-[#E6F1EA] text-[#254C3A]",
  warning: "bg-[#FBF1DF] text-[#9A6315]",
  danger: "bg-[#FBEAE8] text-[#B94A40]",
};

export function StatCard({ title, value, subtitle, icon: Icon, tone = "default" }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-[#E6DFD3] bg-white p-5 shadow-[0_2px_10px_rgba(37,76,58,0.04)] transition-shadow hover:shadow-[0_6px_18px_rgba(37,76,58,0.07)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#6E7A70]">{title}</p>
          <p className="mt-2 font-display text-3xl font-semibold text-[#1E3B2D]">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-[#647167]">{subtitle}</p>}
        </div>
        <div className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", TONE_STYLES[tone])}>
          <Icon className="size-5" />
        </div>
      </div>
    </div>
  );
}
