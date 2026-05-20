import {
  formatOccurredAt,
  scaleLabel,
  tsunamiLabel,
  type EarthquakeEvent,
} from "@/lib/earthquake";
import { ScaleBadge } from "./ScaleBadge";

function topOkinawaPoints(event: EarthquakeEvent) {
  return [...event.okinawaPoints]
    .sort((a, b) => b.scale - a.scale)
    .slice(0, 4);
}

export function EarthquakeCard({
  event,
  highlight = false,
}: {
  event: EarthquakeEvent;
  highlight?: boolean;
}) {
  const okinawaTop = topOkinawaPoints(event);
  const displayScale =
    event.okinawaMaxScale > 0 ? event.okinawaMaxScale : event.maxScale;
  return (
    <article
      className={`rounded-xl border bg-white/70 p-4 shadow-sm backdrop-blur transition dark:bg-white/5 ${
        highlight
          ? "border-emerald-400/70 dark:border-emerald-400/40"
          : "border-slate-200/70 dark:border-white/10"
      }`}
    >
      <header className="flex items-start gap-3">
        <ScaleBadge scale={displayScale} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <h3 className="truncate text-base font-semibold text-slate-900 dark:text-slate-50">
              {event.hypocenter.name}
            </h3>
            {event.hypocenter.magnitude > 0 && (
              <span className="shrink-0 text-sm font-medium text-slate-600 dark:text-slate-300">
                M {event.hypocenter.magnitude.toFixed(1)}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {formatOccurredAt(event.occurredAt)}
          </p>
        </div>
      </header>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300 sm:grid-cols-4">
        <div>
          <dt className="text-slate-400">深さ</dt>
          <dd className="font-medium">
            {event.hypocenter.depth > 0 ? `${event.hypocenter.depth} km` : "—"}
          </dd>
        </div>
        <div>
          <dt className="text-slate-400">緯度</dt>
          <dd className="font-medium">{event.hypocenter.latitude.toFixed(2)}</dd>
        </div>
        <div>
          <dt className="text-slate-400">経度</dt>
          <dd className="font-medium">
            {event.hypocenter.longitude.toFixed(2)}
          </dd>
        </div>
        <div>
          <dt className="text-slate-400">津波</dt>
          <dd className="font-medium">{tsunamiLabel(event.domesticTsunami)}</dd>
        </div>
      </dl>

      {okinawaTop.length > 0 && (
        <div className="mt-3 border-t border-slate-200/70 pt-3 dark:border-white/10">
          <div className="mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            沖縄県内の主な観測点
          </div>
          <ul className="flex flex-wrap gap-2">
            {okinawaTop.map((p) => (
              <li
                key={`${p.addr}-${p.scale}`}
                className="flex items-center gap-1.5 rounded-full bg-slate-100/80 px-2 py-1 text-xs text-slate-700 dark:bg-white/10 dark:text-slate-200"
              >
                <ScaleBadge scale={p.scale} size="sm" />
                <span className="truncate max-w-[10rem]">{p.addr}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {okinawaTop.length === 0 && event.maxScale > 0 && (
        <div className="mt-3 border-t border-slate-200/70 pt-3 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
          沖縄県内の有感観測なし（震源は沖縄関連、全国最大震度
          {scaleLabel(event.maxScale)}）
        </div>
      )}
    </article>
  );
}
