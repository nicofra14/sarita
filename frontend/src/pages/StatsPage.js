import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { API } from "../lib/analytics";
import {
  Lock,
  MousePointerClick,
  Heart,
  Send,
  MessageCircle,
  Calendar,
  RotateCw,
} from "lucide-react";

const relativeTime = (iso) => {
  if (!iso) return "—";
  const then = new Date(iso).getTime();
  const now = Date.now();
  const diffSec = Math.max(0, Math.floor((now - then) / 1000));
  if (diffSec < 60) return `hace ${diffSec}s`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `hace ${diffMin} min`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `hace ${diffH} h`;
  const diffD = Math.floor(diffH / 24);
  return `hace ${diffD} d`;
};

const formatFull = (iso) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
};

const todayISO = () => new Date().toISOString().slice(0, 10);
const daysAgoISO = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
};

const CLICK_TYPES_LABELS = {
  cta_onlyfans_click: "OnlyFans",
  cta_tips_click: "Propinas",
  cta_telegram_click: "Telegram",
  cta_whatsapp_click: "WhatsApp",
};

const MetricBig = ({ icon: Icon, label, value, testid }) => (
  <div
    data-testid={testid}
    className="glass-card p-6 sm:p-8 flex flex-col gap-4 relative"
  >
    <div className="flex items-center justify-between">
      <Icon strokeWidth={1} className="w-5 h-5 text-[#EED6D3]" />
      <p className="font-body-clean text-[10px] tracking-[0.35em] uppercase text-white/50">
        {label}
      </p>
    </div>
    <p className="font-serif-luxe text-5xl sm:text-6xl text-white tracking-wide">
      {value}
    </p>
    <p className="font-body-clean text-[10px] tracking-[0.3em] uppercase text-white/30">
      clics
    </p>
  </div>
);

const StatsPage = () => {
  const [token, setToken] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");

  const loadStats = useCallback(async (t, s, e) => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (s) params.start = s;
      if (e) params.end = e;
      const res = await axios.get(`${API}/stats`, {
        headers: { "X-Admin-Token": t },
        params,
      });
      setData(res.data);
    } catch (err) {
      const message =
        err?.response?.status === 401
          ? "Token incorrecto."
          : "No se pudieron cargar las estadísticas.";
      setError(message);
      setData((prev) => (prev ? prev : null));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    let t = params.get("token");
    if (t !== null) {
      if (window.location.hash) {
        t = t + window.location.hash;
      } else if (window.location.href.endsWith("#")) {
        t = t + "#";
      }
    }
    if (t) {
      setToken(t);
      loadStats(t, "", "");
    }
  }, [loadStats]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!token.trim()) return;
    loadStats(token.trim(), start, end);
  };

  const applyRange = (s, e) => {
    setStart(s);
    setEnd(e);
    loadStats(token, s, e);
  };

  if (!data) {
    return (
      <div
        data-testid="stats-login"
        className="min-h-dvh w-full spotlight-wine flex items-center justify-center px-6 py-12 noise-overlay relative"
      >
        <div className="glass-card relative z-10 w-full max-w-md p-10 sm:p-12">
          <div className="flex flex-col items-center gap-4 mb-8">
            <div className="w-11 h-11 rounded-full border border-white/15 flex items-center justify-center text-[#EED6D3]">
              <Lock strokeWidth={1} className="w-4 h-4" />
            </div>
            <div className="rose-divider" />
            <p className="font-body-clean text-[10px] tracking-[0.5em] uppercase text-white/60">
              Panel privado
            </p>
          </div>

          <h1 className="font-serif-luxe text-white text-3xl sm:text-4xl leading-tight text-center mb-8">
            Estadísticas
          </h1>

          <form onSubmit={handleSubmit} className="flex flex-col gap-8">
            <input
              data-testid="stats-token-input"
              type="password"
              className="luxe-input"
              style={{ fontSize: "1.25rem", letterSpacing: "0.15em" }}
              placeholder="token de acceso"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              autoComplete="off"
            />
            {error && (
              <p
                data-testid="stats-error"
                className="font-body-clean text-[11px] tracking-[0.25em] uppercase text-rose-300/90 text-center"
              >
                {error}
              </p>
            )}
            <div className="flex items-center justify-center">
              <button
                type="submit"
                data-testid="stats-submit"
                className="btn-verify"
                disabled={loading}
              >
                <span>{loading ? "Cargando…" : "Entrar"}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const t = data.totals;
  const clicksTotal =
    t.cta_onlyfans_click +
    t.cta_tips_click +
    t.cta_telegram_click +
    t.cta_whatsapp_click;

  return (
    <div
      data-testid="stats-dashboard"
      className="min-h-dvh w-full spotlight-wine px-6 sm:px-10 py-12 noise-overlay relative"
    >
      <div className="relative z-10 max-w-5xl mx-auto">
        <header className="mb-8 flex flex-col items-center gap-3">
          <div className="rose-divider" />
          <p className="font-body-clean text-[10px] tracking-[0.5em] uppercase text-white/60">
            Panel privado
          </p>
          <h1 className="font-serif-luxe text-white text-4xl sm:text-6xl leading-none text-center">
            Clics
          </h1>
          <p className="font-serif-luxe italic text-white/50 text-center max-w-md">
            Clics reales de tus 4 enlaces, filtrables por franja de fechas.
          </p>
        </header>

        {/* Filtro de rango */}
        <section
          data-testid="filter-section"
          className="glass-card p-6 sm:p-8 mb-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <Calendar strokeWidth={1} className="w-4 h-4 text-[#EED6D3]" />
            <p className="font-body-clean text-[10px] tracking-[0.4em] uppercase text-white/70">
              Franja de fechas
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            <div>
              <label
                htmlFor="start-date"
                className="font-body-clean text-[10px] tracking-[0.3em] uppercase text-white/40 block mb-2"
              >
                Desde
              </label>
              <input
                id="start-date"
                data-testid="filter-start"
                type="date"
                value={start}
                max={end || todayISO()}
                onChange={(e) => setStart(e.target.value)}
                className="w-full bg-white/[0.03] border border-white/15 rounded-lg px-4 py-3 text-white text-sm font-body-clean focus:outline-none focus:border-[#EED6D3]/60 transition-colors"
              />
            </div>
            <div>
              <label
                htmlFor="end-date"
                className="font-body-clean text-[10px] tracking-[0.3em] uppercase text-white/40 block mb-2"
              >
                Hasta
              </label>
              <input
                id="end-date"
                data-testid="filter-end"
                type="date"
                value={end}
                min={start || undefined}
                max={todayISO()}
                onChange={(e) => setEnd(e.target.value)}
                className="w-full bg-white/[0.03] border border-white/15 rounded-lg px-4 py-3 text-white text-sm font-body-clean focus:outline-none focus:border-[#EED6D3]/60 transition-colors"
              />
            </div>
            <div className="flex items-end">
              <button
                type="button"
                data-testid="filter-apply"
                onClick={() => loadStats(token, start, end)}
                disabled={loading}
                className="btn-verify w-full"
              >
                {loading ? "Cargando…" : "Aplicar"}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              data-testid="preset-today"
              onClick={() => applyRange(todayISO(), todayISO())}
              className="preset-chip"
            >
              Hoy
            </button>
            <button
              type="button"
              data-testid="preset-yesterday"
              onClick={() => applyRange(daysAgoISO(1), daysAgoISO(1))}
              className="preset-chip"
            >
              Ayer
            </button>
            <button
              type="button"
              data-testid="preset-7d"
              onClick={() => applyRange(daysAgoISO(6), todayISO())}
              className="preset-chip"
            >
              Últimos 7 días
            </button>
            <button
              type="button"
              data-testid="preset-30d"
              onClick={() => applyRange(daysAgoISO(29), todayISO())}
              className="preset-chip"
            >
              Últimos 30 días
            </button>
            <button
              type="button"
              data-testid="preset-all"
              onClick={() => applyRange("", "")}
              className="preset-chip"
            >
              Todo
            </button>
          </div>

          <div className="mt-6 pt-6 border-t border-white/5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <p
              data-testid="filter-summary"
              className="font-body-clean text-[11px] text-white/60"
            >
              {data.range?.filter_start || data.range?.filter_end
                ? `Mostrando del ${data.range.filter_start || "inicio"} al ${
                    data.range.filter_end || "hoy"
                  }`
                : "Mostrando todos los datos"}
            </p>
            <p className="font-body-clean text-[10px] text-white/40">
              Actualizado {relativeTime(data.range?.server_now)} ·{" "}
              <span className="text-[#EED6D3]/70">
                {formatFull(data.range?.server_now)}
              </span>
            </p>
          </div>
        </section>

        {/* Total de clics */}
        <section
          data-testid="total-section"
          className="glass-card p-6 sm:p-8 mb-8 text-center"
        >
          <p className="font-body-clean text-[10px] tracking-[0.4em] uppercase text-white/50 mb-2">
            Total clics en la franja
          </p>
          <p
            data-testid="metric-clicks-total"
            className="font-serif-luxe text-6xl sm:text-7xl text-white"
          >
            {clicksTotal}
          </p>
        </section>

        {/* 4 métricas de clics */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <MetricBig
            icon={MousePointerClick}
            label="OnlyFans"
            value={t.cta_onlyfans_click}
            testid="metric-onlyfans"
          />
          <MetricBig
            icon={Heart}
            label="Propinas"
            value={t.cta_tips_click}
            testid="metric-tips"
          />
          <MetricBig
            icon={Send}
            label="Telegram"
            value={t.cta_telegram_click}
            testid="metric-telegram"
          />
          <MetricBig
            icon={MessageCircle}
            label="WhatsApp"
            value={t.cta_whatsapp_click}
            testid="metric-whatsapp"
          />
        </section>

        {/* Detalle de clics recientes */}
        <section className="glass-card p-6 sm:p-8" data-testid="recent-section">
          <p className="font-body-clean text-[10px] tracking-[0.4em] uppercase text-white/70 mb-6">
            Últimos clics en detalle
          </p>
          {(() => {
            const clickEvents = (data.recent_events || []).filter((ev) =>
              Object.prototype.hasOwnProperty.call(CLICK_TYPES_LABELS, ev.type)
            );
            if (clickEvents.length === 0) {
              return (
                <p className="font-serif-luxe italic text-white/40">
                  Aún no hay clics en esta franja.
                </p>
              );
            }
            return (
              <ul className="flex flex-col gap-3">
                {clickEvents.map((ev, i) => (
                  <li
                    key={i}
                    data-testid={`recent-click-${i}`}
                    className="flex items-center justify-between gap-4 border-b border-white/5 pb-3 last:border-0"
                  >
                    <span className="font-body-clean text-xs tracking-[0.2em] uppercase text-white/80">
                      {CLICK_TYPES_LABELS[ev.type]}
                    </span>
                    <div className="text-right">
                      <p className="font-body-clean text-[11px] text-white/70">
                        {formatFull(ev.timestamp)}
                      </p>
                      <p className="font-body-clean text-[10px] text-[#EED6D3]/70">
                        {relativeTime(ev.timestamp)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            );
          })()}
        </section>

        <div className="mt-10 flex items-center justify-center gap-4">
          <button
            type="button"
            data-testid="refresh-stats"
            className="btn-verify inline-flex items-center gap-2"
            onClick={() => loadStats(token, start, end)}
            disabled={loading}
          >
            <RotateCw strokeWidth={1.5} className="w-3 h-3" />
            {loading ? "Actualizando…" : "Actualizar"}
          </button>
          {error && (
            <p
              data-testid="stats-refresh-error"
              className="font-body-clean text-[11px] tracking-[0.25em] uppercase text-rose-300/90"
            >
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatsPage;
