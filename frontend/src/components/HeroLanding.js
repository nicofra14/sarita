import { useState, useEffect, useRef } from "react";
import { ArrowUpRight, Heart, Instagram } from "lucide-react";
import { trackEvent } from "../lib/analytics";

// Enlaces reales
const ONLYFANS_URL = "https://onlyfans.com/saramoranf";
const MONETIZATION_URL = "#tips";
const TELEGRAM_URL = "#telegram";
const WHATSAPP_URL = "https://wa.me/573219443071";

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

// Iconos monocromáticos oficiales de Telegram y WhatsApp (paths fill='currentColor')
const TelegramIcon = ({ className = "" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M11.944 0A12 12 0 000 12a12 12 0 0012 12 12 12 0 0012-12A12 12 0 0012 0a12 12 0 00-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 01.171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
  </svg>
);

const WhatsAppIcon = ({ className = "" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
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

const isPlaceholder = (url) => !url || url.startsWith("#");

const HeroLanding = () => {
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
            {isPlaceholder(ONLYFANS_URL) ? (
              <button
                type="button"
                data-testid="primary-cta"
                onClick={() => trackEvent("cta_onlyfans_click")}
                className="btn-primary-luxe w-full"
              >
                <span>Desbloquear contenido</span>
                <ArrowUpRight strokeWidth={1.5} className="w-4 h-4" />
              </button>
            ) : (
              <a
                data-testid="primary-cta"
                href={ONLYFANS_URL}
                target="_blank"
                rel="noopener external"
                referrerPolicy="strict-origin-when-cross-origin"
                onClick={() => trackEvent("cta_onlyfans_click")}
                className="btn-primary-luxe w-full"
              >
                <span>Desbloquear contenido</span>
                <ArrowUpRight strokeWidth={1.5} className="w-4 h-4" />
              </a>
            )}

            {isPlaceholder(MONETIZATION_URL) ? (
              <button
                type="button"
                data-testid="secondary-cta"
                onClick={() => trackEvent("cta_tips_click")}
                className="btn-secondary-luxe w-full"
              >
                <Heart strokeWidth={1.2} className="w-4 h-4 text-[#EED6D3]" />
                <span>Apoyar · propinas</span>
              </button>
            ) : (
              <a
                data-testid="secondary-cta"
                href={MONETIZATION_URL}
                target="_blank"
                rel="noopener external"
                referrerPolicy="strict-origin-when-cross-origin"
                onClick={() => trackEvent("cta_tips_click")}
                className="btn-secondary-luxe w-full"
              >
                <Heart strokeWidth={1.2} className="w-4 h-4 text-[#EED6D3]" />
                <span>Apoyar · propinas</span>
              </a>
            )}
          </div>

          {/* Social pills — monocromáticos, en paleta */}
          <div className="flex items-center justify-center gap-3">
            {isPlaceholder(TELEGRAM_URL) ? (
              <button
                type="button"
                data-testid="social-telegram"
                onClick={() => trackEvent("cta_telegram_click")}
                className="btn-social-luxe"
                aria-label="Telegram"
              >
                <TelegramIcon className="w-4 h-4" />
                <span>Telegram</span>
              </button>
            ) : (
              <a
                data-testid="social-telegram"
                href={TELEGRAM_URL}
                target="_blank"
                rel="noopener external"
                referrerPolicy="strict-origin-when-cross-origin"
                onClick={() => trackEvent("cta_telegram_click")}
                className="btn-social-luxe"
                aria-label="Telegram"
              >
                <TelegramIcon className="w-4 h-4" />
                <span>Telegram</span>
              </a>
            )}
            {isPlaceholder(WHATSAPP_URL) ? (
              <button
                type="button"
                data-testid="social-whatsapp"
                onClick={() => trackEvent("cta_whatsapp_click")}
                className="btn-social-luxe"
                aria-label="WhatsApp"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>WhatsApp</span>
              </button>
            ) : (
              <a
                data-testid="social-whatsapp"
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener external"
                referrerPolicy="strict-origin-when-cross-origin"
                onClick={() => trackEvent("cta_whatsapp_click")}
                className="btn-social-luxe"
                aria-label="WhatsApp"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
            )}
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
