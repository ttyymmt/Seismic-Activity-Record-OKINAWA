import { scaleLabel } from "@/lib/earthquake";

const SCALE_CLASS: Record<number, string> = {
  10: "bg-sky-100 text-sky-800 ring-sky-200",
  20: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  30: "bg-yellow-100 text-yellow-800 ring-yellow-200",
  40: "bg-orange-100 text-orange-800 ring-orange-200",
  45: "bg-orange-200 text-orange-900 ring-orange-300",
  50: "bg-red-200 text-red-900 ring-red-300",
  55: "bg-red-400 text-white ring-red-500",
  60: "bg-red-600 text-white ring-red-700",
  70: "bg-fuchsia-700 text-white ring-fuchsia-800",
};

export function ScaleBadge({
  scale,
  size = "md",
}: {
  scale: number;
  size?: "sm" | "md" | "lg";
}) {
  const cls = SCALE_CLASS[scale] ?? "bg-slate-100 text-slate-600 ring-slate-200";
  const sizeCls =
    size === "lg"
      ? "text-2xl px-3 py-1.5 min-w-12"
      : size === "sm"
        ? "text-xs px-2 py-0.5 min-w-8"
        : "text-sm px-2.5 py-1 min-w-10";
  return (
    <span
      className={`inline-flex items-center justify-center rounded-md font-bold ring-1 ${cls} ${sizeCls}`}
      title={`震度 ${scaleLabel(scale)}`}
    >
      {scaleLabel(scale)}
    </span>
  );
}
