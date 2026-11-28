import { cn } from "@/lib/utils";

type Tone = "green" | "amber" | "red" | "blue" | "slate";

const TONE_CLASSES: Record<Tone, string> = {
  green: "bg-[#E6F1EA] text-[#254C3A] border-[#C5DEC9]",
  amber: "bg-[#FBF1DF] text-[#9A6315] border-[#EED7AD]",
  red: "bg-[#FBEAE8] text-[#B94A40] border-[#EDC8C3]",
  blue: "bg-[#E9F1FA] text-[#2B598A] border-[#C8DCF2]",
  slate: "bg-[#F1E9DE] text-[#556157] border-[#E2D9CB]",
};

const STATUS_TONE: Record<string, Tone> = {
  Active: "green",
  Delivered: "green",
  Successful: "green",
  "In Stock": "green",
  Confirmed: "blue",
  Processing: "blue",
  Shipped: "blue",
  Pending: "amber",
  "Low Stock": "amber",
  Draft: "amber",
  Inactive: "slate",
  Archived: "slate",
  Refunded: "slate",
  Cancelled: "red",
  Failed: "red",
  "Out of Stock": "red",
  Suspended: "red",
};

export function StatusBadge({ status, className }: { status: string; className?: string | undefined }) {
  const tone = STATUS_TONE[status] ?? "slate";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap",
        TONE_CLASSES[tone],
        className,
      )}
    >
      {status}
    </span>
  );
}
