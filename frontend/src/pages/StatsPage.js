import { useEffect, useState } from "react";
import axios from "axios";
import { API } from "../lib/analytics";
import {
  Lock,
  TrendingUp,
  Eye,
  MousePointerClick,
  Heart,
  Send,
  MessageCircle,
  Clock,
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

const Metric = ({ icon: Icon, label, value, testid }) => (
  <div
    data-testid={testid}
    className="glass-card p-6 flex flex-col gap-3 relative"
  >
    <div className="flex items-center justify-between">
      <Icon strokeWidth={1} className="w-4 h-4 text-[#EED6D3]" />
      <p className="font-body-clean text-[9px] tracking-[0.3em] uppercase text-white/40">
        {label}
      </p>
    </div>
    <p className="font-serif-luxe text-4xl text-white tracking-wide">{value}</p>
  </div>
);

const StatsPage = () => {
  const [token, setToken] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Auto-load from ?token= in URL — el ADMIN_TOKEN puede contener '#',
  // que el navegador interpreta como inicio de fragmento URL.
  // En Chromium, un '#' al final del URL produce location.hash === ''
  // (fragmento vacío), pero el carácter '#' sí queda en location.href.
  // Reconstruimos el token completo mirando ambos.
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
      loadStats(t);
    }
  }, []);

  const loadStats = async (t) => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`${API}/stats`, {
        headers: { "X-Admin-Token": t },
      });
      setData(res.data);
    } catch (e) {
      const message =
        e?.response?.status === 401
          ? "Token incorrecto."
          : "No se pudieron cargar las estadísticas.";
      setError(message);
      // Sólo volver al login si aún no había datos cargados (primer intento).
      // Si ya hay dashboard visible, mantenerlo y mostrar el error en línea.
      setData((prev) => (prev ? prev : null));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!token.trim()) return;
    loadStats(token.trim());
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
  const c = data.conversion;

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
            Estadísticas
          </h1>
          <p className="font-serif-luxe italic text-white/50 text-center max-w-md">
            Cómo se comportan tus visitantes en tiempo real.
          </p>
        </header>

        {/* Rango de datos: primer evento, último evento, hora servidor */}
        <section
          data-testid="range-section"
          className="glass-card p-6 mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <Clock strokeWidth={1} className="w-4 h-4 text-[#EED6D3]" />
            <p className="font-body-clean text-[10px] tracking-[0.4em] uppercase text-white/60">
              Datos reales · {data.recent_events.length} eventos recientes
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-8">
            <div data-testid="range-first">
              <p className="font-body-clean text-[9px] tracking-[0.3em] uppercase text-white/40">
                Primer evento
              </p>
              <p className="font-body-clean text-xs text-white/80 mt-1">
                {formatFull(data.range?.first_event)}
              </p>
              <p className="font-body-clean text-[10px] text-[#EED6D3]/70 mt-0.5">
                {relativeTime(data.range?.first_event)}
              </p>
            </div>
            <div data-testid="range-last">
              <p className="font-body-clean text-[9px] tracking-[0.3em] uppercase text-white/40">
                Último evento
              </p>
              <p className="font-body-clean text-xs text-white/80 mt-1">
                {formatFull(data.range?.last_event)}
              </p>
              <p className="font-body-clean text-[10px] text-[#EED6D3]/70 mt-0.5">
                {relativeTime(data.range?.last_event)}
              </p>
            </div>
            <div data-testid="range-now">
              <p className="font-body-clean text-[9px] tracking-[0.3em] uppercase text-white/40">
                Hora servidor
              </p>
              <p className="font-body-clean text-xs text-white/80 mt-1">
                {formatFull(data.range?.server_now)}
              </p>
              <p className="font-body-clean text-[10px] text-[#EED6D3]/70 mt-0.5">
                actualizado {relativeTime(data.range?.server_now)}
              </p>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4 mb-10">
          <Metric
            icon={Eye}
            label="Vistas"
            value={t.page_views}
            testid="metric-views"
          />
          <Metric
            icon={Lock}
            label="Matemática ok"
            value={t.math_passed}
            testid="metric-math"
          />
          <Metric
            icon={Lock}
            label="+18 confirmado"
            value={t.gate_passed}
            testid="metric-passed"
          />
          <Metric
            icon={MousePointerClick}
            label="Clic OnlyFans"
            value={t.cta_onlyfans_click}
            testid="metric-onlyfans"
          />
          <Metric
            icon={Heart}
            label="Clic Propinas"
            value={t.cta_tips_click}
            testid="metric-tips"
          />
          <Metric
            icon={Send}
            label="Clic Telegram"
            value={t.cta_telegram_click}
            testid="metric-telegram"
          />
          <Metric
            icon={MessageCircle}
            label="Clic WhatsApp"
            value={t.cta_whatsapp_click}
            testid="metric-whatsapp"
          />
        </section>

        <section className="glass-card p-8 sm:p-10 mb-10" data-testid="conversion-section">
          <div className="flex items-center gap-3 mb-8">
            <TrendingUp strokeWidth={1} className="w-4 h-4 text-[#EED6D3]" />
            <p className="font-body-clean text-[10px] tracking-[0.4em] uppercase text-white/70">
              Conversión
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-8">
            <div>
              <p className="font-body-clean text-[10px] tracking-[0.3em] uppercase text-white/40 mb-2">
                Vistas → Matemática
              </p>
              <p className="font-serif-luxe text-3xl text-white">
                {c.views_to_math_pct}
                <span className="text-[#EED6D3] text-xl">%</span>
              </p>
            </div>
            <div>
              <p className="font-body-clean text-[10px] tracking-[0.3em] uppercase text-white/40 mb-2">
                Matemática → +18
              </p>
              <p className="font-serif-luxe text-3xl text-white">
                {c.math_to_confirmed_pct}
                <span className="text-[#EED6D3] text-xl">%</span>
              </p>
            </div>
            <div>
              <p className="font-body-clean text-[10px] tracking-[0.3em] uppercase text-white/40 mb-2">
                +18 → OnlyFans
              </p>
              <p className="font-serif-luxe text-3xl text-white">
                {c.passed_to_onlyfans_pct}
                <span className="text-[#EED6D3] text-xl">%</span>
              </p>
            </div>
            <div>
              <p className="font-body-clean text-[10px] tracking-[0.3em] uppercase text-white/40 mb-2">
                +18 → Propinas
              </p>
              <p className="font-serif-luxe text-3xl text-white">
                {c.passed_to_tips_pct}
                <span className="text-[#EED6D3] text-xl">%</span>
              </p>
            </div>
            <div>
              <p className="font-body-clean text-[10px] tracking-[0.3em] uppercase text-white/40 mb-2">
                +18 → Telegram
              </p>
              <p className="font-serif-luxe text-3xl text-white">
                {c.passed_to_telegram_pct}
                <span className="text-[#EED6D3] text-xl">%</span>
              </p>
            </div>
            <div>
              <p className="font-body-clean text-[10px] tracking-[0.3em] uppercase text-white/40 mb-2">
                +18 → WhatsApp
              </p>
              <p className="font-serif-luxe text-3xl text-white">
                {c.passed_to_whatsapp_pct}
                <span className="text-[#EED6D3] text-xl">%</span>
              </p>
            </div>
          </div>
        </section>

        <section className="glass-card p-8 sm:p-10" data-testid="recent-section">
          <p className="font-body-clean text-[10px] tracking-[0.4em] uppercase text-white/70 mb-6">
            Últimos {data.recent_events.length} eventos
          </p>
          {data.recent_events.length === 0 ? (
            <p className="font-serif-luxe italic text-white/40">
              Aún no hay actividad.
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {data.recent_events.map((ev, i) => (
                <li
                  key={i}
                  data-testid={`recent-event-${i}`}
                  className="flex items-center justify-between gap-4 border-b border-white/5 pb-3 last:border-0"
                >
                  <span className="font-body-clean text-xs tracking-[0.2em] uppercase text-white/80">
                    {ev.type.replace(/_/g, " ")}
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
          )}
        </section>

        <div className="mt-10 flex items-center justify-center gap-4">
          <button
            type="button"
            data-testid="refresh-stats"
            className="btn-verify"
            onClick={() => loadStats(token)}
            disabled={loading}
          >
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
