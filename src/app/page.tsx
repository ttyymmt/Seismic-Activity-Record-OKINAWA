import { EarthquakeCard } from "@/components/EarthquakeCard";
import { SummaryCards } from "@/components/SummaryCards";
import {
  fetchOkinawaEarthquakes,
  summarize,
  type EarthquakeEvent,
} from "@/lib/earthquake";

export const revalidate = 300;

function nowJstLabel(): string {
  const f = new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
  return f.format(new Date());
}

async function loadEvents(): Promise<{
  events: EarthquakeEvent[];
  error: string | null;
}> {
  try {
    const events = await fetchOkinawaEarthquakes({ limit: 100 });
    return { events, error: null };
  } catch (e) {
    return {
      events: [],
      error: e instanceof Error ? e.message : "unknown error",
    };
  }
}

export default async function HomePage() {
  const { events, error } = await loadEvents();
  const summary = summarize(events);
  const [latest, ...rest] = events;

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:py-12">
      <header className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
            Okinawa Earthquake Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
            沖縄の地震ダッシュボード
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            気象庁が発表した震源・震度情報のうち、沖縄県および周辺で観測・発生したものを集約しています。
          </p>
        </div>
        <div className="rounded-lg border border-slate-200/70 bg-white/60 px-3 py-2 text-xs text-slate-600 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
          <div className="font-medium text-slate-500 dark:text-slate-400">
            最終更新（JST）
          </div>
          <div className="font-mono">{nowJstLabel()}</div>
        </div>
      </header>

      {error && (
        <div className="mb-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
          地震データの取得に失敗しました: {error}
          。少し時間をおいて再読み込みしてください。
        </div>
      )}

      <SummaryCards summary={summary} />

      {latest ? (
        <section className="mt-10">
          <h2 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
            最新の地震
          </h2>
          <EarthquakeCard event={latest} highlight />
        </section>
      ) : (
        !error && (
          <section className="mt-10 rounded-xl border border-dashed border-slate-300 bg-white/40 p-8 text-center text-sm text-slate-500 dark:border-white/15 dark:bg-white/5 dark:text-slate-400">
            現在表示できる沖縄関連の地震情報はありません。
          </section>
        )
      )}

      {rest.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
            過去の地震（直近）
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {rest.slice(0, 30).map((event) => (
              <EarthquakeCard key={event.id} event={event} />
            ))}
          </div>
        </section>
      )}

      <footer className="mt-12 border-t border-slate-200/70 pt-6 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
        <p>
          データソース:{" "}
          <a
            href="https://www.p2pquake.net/develop/json_api_v2/"
            className="underline hover:text-slate-700 dark:hover:text-slate-200"
            target="_blank"
            rel="noopener noreferrer"
          >
            P2P地震情報 JSON API v2
          </a>
          （一次情報: 気象庁）。5分ごとに再生成されます。
        </p>
        <p className="mt-1">
          本サイトは参考情報です。災害時は必ず気象庁および自治体の公式発表をご確認ください。
        </p>
      </footer>
    </main>
  );
}
