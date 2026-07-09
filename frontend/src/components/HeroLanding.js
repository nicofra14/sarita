import { ArrowUpRight, Heart, Instagram, Lock } from "lucide-react";
import { trackEvent } from "../lib/analytics";

// Placeholders — reemplaza estos enlaces con las URLs reales
const ONLYFANS_URL = "#onlyfans";
const MONETIZATION_URL = "#tips";

const HERO_MODEL =
  "https://customer-assets.emergentagent.com/job_verify-access-math/artifacts/qbznaz3w_WhatsApp%20Image%202026-07-09%20at%2014.30.58.jpeg";

const PREVIEW_PHOTOS = [
  "https://customer-assets.emergentagent.com/job_verify-access-math/artifacts/l8gp34ua_WhatsApp%20Image%202026-07-09%20at%2014.59.44.jpeg",
  "https://customer-assets.emergentagent.com/job_verify-access-math/artifacts/2rxhbb49_WhatsApp%20Image%202026-07-09%20at%2014.59.14.jpeg",
  "https://customer-assets.emergentagent.com/job_verify-access-math/artifacts/v13td58x_WhatsApp%20Image%202026-07-09%20at%2014.31.43.jpeg",
  "https://customer-assets.emergentagent.com/job_verify-access-math/artifacts/qbznaz3w_WhatsApp%20Image%202026-07-09%20at%2014.30.58.jpeg",
];

const PreviewStrip = () => {
  return (
    <div
      data-testid="preview-strip"
      className="w-full flex flex-col items-center gap-4"
    >
      <div className="flex items-center gap-3">
        <div className="rose-divider" />
        <p className="font-body-clean text-[10px] tracking-[0.4em] uppercase text-white/70">
          Sneak peek
        </p>
        <div className="rose-divider" />
      </div>

      <div className="flex items-stretch justify-center gap-2 sm:gap-3 w-full">
        {PREVIEW_PHOTOS.map((src, idx) => (
          <div
            key={idx}
            data-testid={`preview-thumb-${idx}`}
            className="preview-thumb group relative flex-1 aspect-[3/4] rounded-lg overflow-hidden border border-white/10"
            style={{ animationDelay: `${idx * 120}ms` }}
          >
            <img
              src={src}
              alt=""
              className="absolute inset-0 w-full h-full object-cover"
              style={{ filter: "blur(14px) brightness(0.75) saturate(0.9)" }}
              draggable={false}
            />
            <div className="absolute inset-0 bg-black/40" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-8 rounded-full border border-white/40 bg-black/40 backdrop-blur-md flex items-center justify-center">
                <Lock strokeWidth={1} className="w-3 h-3 text-[#EED6D3]" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <p className="font-serif-luxe italic text-white/50 text-sm text-center">
        Desbloquea {PREVIEW_PHOTOS.length}+ fotos y vídeos exclusivos
      </p>
    </div>
  );
};

const HeroLanding = () => {
  const handleOpen = (url) => {
    if (!url || url.startsWith("#")) {
      window.open(url, "_self");
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      data-testid="hero-landing"
      className="relative min-h-dvh w-full overflow-hidden fade-in-slow flex flex-col"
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
        className="absolute inset-0 bg-gradient-to-t from-black via-black/85 to-black/30"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/60"
      />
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
      <section className="relative z-10 px-6 sm:px-10 mt-10 sm:mt-16 max-w-2xl mx-auto text-center">
        <p
          data-testid="hero-eyebrow"
          className="font-body-clean text-[10px] sm:text-[11px] tracking-[0.55em] uppercase text-[#EED6D3]/80 mb-5 fade-in-slow"
        >
          Bienvenido a mi rincón íntimo
        </p>
        <h1
          data-testid="hero-title"
          className="font-serif-luxe text-white text-5xl sm:text-7xl leading-[0.95] tracking-[0.05em] fade-in-slower"
        >
          <span className="italic text-[#EED6D3]">Mi</span> lado
          <br /> más <span className="italic">salvaje</span>
        </h1>
        <div className="my-6 flex items-center justify-center">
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

      {/* Spacer */}
      <div className="flex-1" />

      {/* Bottom preview + CTA */}
      <div className="relative z-10 px-6 sm:px-10 pb-8 sm:pb-12">
        <div className="mx-auto max-w-md flex flex-col gap-6 fade-in-slower">
          <PreviewStrip />

          <div className="flex flex-col gap-3">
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
          </div>

          <p
            data-testid="disclaimer"
            className="font-body-clean text-[10px] tracking-[0.3em] uppercase text-white/40 text-center"
          >
            Al continuar confirmas que eres mayor de 18 años.
          </p>
        </div>
      </div>
    </div>
  );
};

export default HeroLanding;
