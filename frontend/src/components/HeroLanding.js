import { ArrowUpRight, Heart, Instagram } from "lucide-react";
import { trackEvent } from "../lib/analytics";

// Placeholders — reemplaza estos enlaces con las URLs reales
const ONLYFANS_URL = "#onlyfans";
const MONETIZATION_URL = "#tips";

const HERO_MODEL =
  "https://images.unsplash.com/photo-1515138692129-197a2c608cfd?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NTN8MHwxfHNlYXJjaHwyfHxzZW5zdWFsJTIwd29tYW4lMjBzaWxob3VldHRlJTIwZGFya3xlbnwwfHx8fDE3ODM1OTk3MTV8MA&ixlib=rb-4.1.0&q=85";

const HeroLanding = () => {
  const handleOpen = (url) => {
    if (!url || url.startsWith("#")) {
      // Placeholder — no navigation, but keep behaviour predictable
      window.open(url, "_self");
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      data-testid="hero-landing"
      className="relative min-h-dvh w-full overflow-hidden fade-in-slow"
    >
      {/* Fullscreen hero image */}
      <div className="absolute inset-0">
        <img
          src={HERO_MODEL}
          alt="Retrato sensual"
          className="w-full h-full object-cover object-center"
          draggable={false}
        />
      </div>

      {/* Gradient overlays for legibility */}
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-black/20"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-transparent"
      />
      {/* Noise/grain */}
      <div className="absolute inset-0 noise-overlay pointer-events-none" />

      {/* Top brand mark */}
      <header className="relative z-10 flex items-center justify-between px-6 sm:px-10 pt-8">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full border border-white/25 flex items-center justify-center">
            <span className="font-serif-luxe italic text-[#EED6D3] text-base leading-none">
              é
            </span>
          </div>
          <p className="font-body-clean text-[10px] tracking-[0.5em] uppercase text-white/70">
            Privado · +18
          </p>
        </div>

        <button
          type="button"
          data-testid="social-link"
          onClick={() => handleOpen("#instagram")}
          className="hidden sm:inline-flex items-center gap-2 text-white/60 hover:text-[#EED6D3] transition-colors duration-300"
          aria-label="Instagram"
        >
          <Instagram strokeWidth={1} className="w-4 h-4" />
          <span className="font-body-clean text-[10px] tracking-[0.3em] uppercase">
            Sígueme
          </span>
        </button>
      </header>

      {/* Center title */}
      <section className="relative z-10 px-6 sm:px-10 mt-14 sm:mt-24 max-w-2xl mx-auto text-center">
        <p
          data-testid="hero-eyebrow"
          className="font-body-clean text-[10px] sm:text-[11px] tracking-[0.55em] uppercase text-[#EED6D3]/80 mb-6 fade-in-slow"
        >
          Bienvenido a mi rincón íntimo
        </p>
        <h1
          data-testid="hero-title"
          className="font-serif-luxe text-white text-6xl sm:text-8xl leading-[0.95] tracking-[0.05em] fade-in-slower"
        >
          <span className="italic text-[#EED6D3]">Mi</span> lado
          <br /> más <span className="italic">salvaje</span>
        </h1>
        <div className="my-8 flex items-center justify-center">
          <div className="rose-divider" />
        </div>
        <p
          data-testid="hero-tagline"
          className="font-serif-luxe italic text-white/70 text-base sm:text-lg max-w-md mx-auto"
        >
          Fotografías, vídeos y conversaciones sin filtro.
          <br className="hidden sm:block" /> Solo aquí. Solo para ti.
        </p>
      </section>

      {/* Bottom CTA area */}
      <div className="absolute bottom-0 left-0 right-0 z-10 px-6 sm:px-10 pb-10 sm:pb-14">
        <div className="mx-auto max-w-md flex flex-col gap-4 fade-in-slower">
          <button
            type="button"
            data-testid="primary-cta"
            onClick={() => {
              trackEvent("cta_onlyfans_click");
              handleOpen(ONLYFANS_URL);
            }}
            className="btn-primary-luxe w-full"
          >
            <span>Desbloquear contenido</span>
            <ArrowUpRight strokeWidth={1.5} className="w-4 h-4" />
          </button>

          <button
            type="button"
            data-testid="secondary-cta"
            onClick={() => {
              trackEvent("cta_tips_click");
              handleOpen(MONETIZATION_URL);
            }}
            className="btn-secondary-luxe w-full"
          >
            <Heart strokeWidth={1.2} className="w-4 h-4 text-[#EED6D3]" />
            <span>Apoyar · propinas</span>
          </button>

          <p
            data-testid="disclaimer"
            className="font-body-clean text-[10px] tracking-[0.3em] uppercase text-white/40 text-center mt-3"
          >
            Al continuar confirmas que eres mayor de 18 años.
          </p>
        </div>
      </div>
    </div>
  );
};

export default HeroLanding;
