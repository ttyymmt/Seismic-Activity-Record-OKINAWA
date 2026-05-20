import type { EarthquakeSummary } from "@/lib/earthquake";
import { scaleLabel } from "@/lib/earthquake";

function Card({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200/70 bg-white/60 p-5 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5">
      <div className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {label}
      </div>
      <div className="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-50">
        {value}
      </div>
      {hint && (
        <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {hint}
        </div>
      )}
    </div>
  );
}

export function SummaryCards({ summary }: { summary: EarthquakeSummary }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
      <Card
        label="直近7日間"
        value={`${summary.last7Days}件`}
        hint="沖縄関連の地震"
      />
      <Card
        label="直近30日間"
        value={`${summary.last30Days}件`}
        hint="沖縄関連の地震"
      />
      <Card
        label="最大マグニチュード"
        value={summary.maxMagnitude > 0 ? `M ${summary.maxMagnitude.toFixed(1)}` : "—"}
        hint="取得範囲内"
      />
      <Card
        label="最大震度"
        value={summary.highestScale > 0 ? scaleLabel(summary.highestScale) : "—"}
        hint="沖縄県内の観測点"
      />
    </div>
  );
}
