import { useState, useEffect, useRef } from "react";
import { ArrowUpRight, Heart, Instagram } from "lucide-react";
import { trackEvent } from "../lib/analytics";

// Placeholders — reemplaza estos enlaces con las URLs reales
const ONLYFANS_URL = "#onlyfans";
const MONETIZATION_URL = "#tips";
const TELEGRAM_URL = "#telegram";
const WHATSAPP_URL = "#whatsapp";

const HERO_MODEL =
  "https://customer-assets.emergentagent.com/job_verify-access-math/artifacts/qbznaz3w_WhatsApp%20Image%202026-07-09%20at%2014.30.58.jpeg";

// Free-access carousel — fotos reales de la modelo (visibles a todos)
const CAROUSEL_PHOTOS = [
  {
    url: "https://customer-assets.emergentagent.com/job_verify-access-math/artifacts/l8gp34ua_WhatsApp%20Image%202026-07-09%20at%2014.59.44.jpeg",
    caption: "Confesión",
  },
  {
    url: "https://customer-assets.emergentagent.com/job_verify-access-math/artifacts/2rxhbb49_WhatsApp%20Image%202026-07-09%20at%2014.59.14.jpeg",
    caption: "Fuego",
  },
  {
    url: "https://customer-assets.emergentagent.com/job_verify-access-math/artifacts/qbznaz3w_WhatsApp%20Image%202026-07-09%20at%2014.30.58.jpeg",
    caption: "Seda",
  },
  {
    url: "https://customer-assets.emergentagent.com/job_verify-access-math/artifacts/v13td58x_WhatsApp%20Image%202026-07-09%20at%2014.31.43.jpeg",
    caption: "Mirada",
  },
];

// Monochromatic Telegram + WhatsApp SVG icons (use currentColor, no brand tint)
const TelegramIcon = ({ className = "" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <path d="M21.5 3.5 L2.5 10.5 L10 13 L13 20.5 L21.5 3.5 Z" />
    <path d="M10 13 L21.5 3.5" />
  </svg>
);

const WhatsAppIcon = ({ className = "" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <path d="M20.5 12.1a8.5 8.5 0 1 1-3.7-7.02L21 3.5l-1.6 4.8" />
    <path d="M8.5 8.7c.4 1.6 1.5 3 3 3.9M13 13.6c.9 1.5 2.3 2.6 3.9 3M13 13.6c-.4.2-.9.3-1.4.2M8.5 8.7c-.1-.5 0-1 .2-1.4M14.9 16.6l1.6-.7c.6-.3 1.3.1 1.3.8v.6c0 .8-.7 1.4-1.5 1.2A8.5 8.5 0 0 1 7 12.7c-.2-.8.4-1.5 1.2-1.5h.6c.7 0 1.1.7.8 1.3l-.7 1.6" />
  </svg>
);

// ---------- Auto-play carousel ----------
const Carousel = ({ photos, interval = 4500 }) => {
  const [index, setIndex] = useState(0);
  const hoverRef = useRef(false);

  useEffect(() => {
    const id = setInterval(() => {
      if (!hoverRef.current) {
        setIndex((i) => (i + 1) % photos.length);
      }
    }, interval);
    return () => clearInterval(id);
  }, [photos.length, interval]);

  return (
    <div
      data-testid="preview-carousel"
      className="relative w-full mx-auto aspect-[4/5] sm:aspect-[3/4] max-w-[200px] sm:max-w-[230px] rounded-2xl overflow-hidden border border-white/10 shadow-[0_20px_60px_-20px_rgba(74,14,23,0.6)] bg-black"
      onMouseEnter={() => (hoverRef.current = true)}
      onMouseLeave={() => (hoverRef.current = false)}
    >
      {photos.map((p, i) => (
        <div
          key={p.url}
          data-testid={`carousel-slide-${i}`}
          className="absolute inset-0 transition-opacity duration-[1200ms] ease-in-out"
          style={{ opacity: i === index ? 1 : 0 }}
          aria-hidden={i !== index}
        >
          {/* Blurred background so foto complete y sin cortes se ve en cualquier dispositivo */}
          <img
            src={p.url}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover"
            draggable={false}
            style={{ filter: "blur(28px) brightness(0.55) saturate(0.9)", transform: "scale(1.15)" }}
          />
          {/* Foto principal SIN recortes */}
          <img
            src={p.url}
            alt={p.caption}
            className="absolute inset-0 w-full h-full object-contain"
            draggable={false}
            style={{
              transform: i === index ? "scale(1.03)" : "scale(1)",
              transition: "transform 5s ease-out",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />
          <div className="absolute bottom-4 left-5 flex items-center gap-3">
            <div
              className="h-px w-6"
              style={{ background: "#EED6D3", opacity: 0.6 }}
            />
            <span className="font-body-clean text-[10px] tracking-[0.4em] uppercase text-[#EED6D3]/80">
              {p.caption}
            </span>
          </div>
        </div>
      ))}

      {/* Dots */}
      <div
        data-testid="carousel-dots"
        className="absolute bottom-4 right-5 flex items-center gap-2"
      >
        {photos.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Ir a foto ${i + 1}`}
            data-testid={`carousel-dot-${i}`}
            onClick={() => setIndex(i)}
            className="rounded-full transition-all duration-500"
            style={{
              width: i === index ? "24px" : "6px",
              height: "3px",
              background: "#EED6D3",
              opacity: i === index ? 1 : 0.3,
            }}
          />
        ))}
      </div>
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
      <section className="relative z-10 px-6 sm:px-10 mt-6 sm:mt-10 max-w-2xl mx-auto text-center">
        <p
          data-testid="hero-eyebrow"
          className="font-body-clean text-[10px] sm:text-[11px] tracking-[0.55em] uppercase text-[#EED6D3]/80 mb-3 sm:mb-5 fade-in-slow"
        >
          Bienvenido a mi rincón íntimo
        </p>
        <h1
          data-testid="hero-title"
          className="font-serif-luxe text-white text-4xl sm:text-6xl leading-[0.95] tracking-[0.05em] fade-in-slower"
        >
          <span className="italic text-[#EED6D3]">Mi</span> lado
          <br /> más <span className="italic">salvaje</span>
        </h1>
        <div className="my-4 sm:my-5 flex items-center justify-center">
          <div className="rose-divider" />
        </div>
        <p
          data-testid="hero-tagline"
          className="font-serif-luxe italic text-white/70 text-sm sm:text-base max-w-md mx-auto"
        >
          Fotografías, vídeos y conversaciones sin filtro.
          <br className="hidden sm:block" /> Solo aquí. Solo para ti.
        </p>
      </section>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Bottom preview + CTA */}
      <div className="relative z-10 px-6 sm:px-10 pb-5 sm:pb-8">
        <div className="mx-auto max-w-xl flex flex-col gap-4 fade-in-slower">
          <Carousel photos={CAROUSEL_PHOTOS} />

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

          {/* Social pills — monochromatic, on-palette */}
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              data-testid="social-telegram"
              onClick={() => {
                trackEvent("cta_telegram_click");
                handleOpen(TELEGRAM_URL);
              }}
              className="btn-social-luxe"
              aria-label="Telegram"
            >
              <TelegramIcon className="w-4 h-4" />
              <span>Telegram</span>
            </button>
            <button
              type="button"
              data-testid="social-whatsapp"
              onClick={() => {
                trackEvent("cta_whatsapp_click");
                handleOpen(WHATSAPP_URL);
              }}
              className="btn-social-luxe"
              aria-label="WhatsApp"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>WhatsApp</span>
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
