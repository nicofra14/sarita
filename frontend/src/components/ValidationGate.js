import { useState, useEffect, useRef, useCallback } from "react";
import { Lock, ChevronsRight, Sparkles } from "lucide-react";
import { trackEvent } from "../lib/analytics";

const generateQuestion = () => {
  // Solo sumas y restas, números de una cifra (resultado 1-2 cifras)
  const useAddition = Math.random() < 0.5;
  let a, b, op, answer;
  if (useAddition) {
    a = Math.floor(Math.random() * 8) + 2; // 2-9
    b = Math.floor(Math.random() * 8) + 2; // 2-9
    op = "+";
    answer = a + b;
  } else {
    a = Math.floor(Math.random() * 8) + 5; // 5-12
    b = Math.floor(Math.random() * (a - 1)) + 1; // 1..a-1
    op = "−"; // Unicode minus, visually cleaner
    answer = a - b;
  }
  return { a, b, op, answer };
};

const AGE_GATE_BG =
  "https://customer-assets.emergentagent.com/job_verify-access-math/artifacts/v13td58x_WhatsApp%20Image%202026-07-09%20at%2014.31.43.jpeg";

// ---------- Confirm slider ----------
const ConfirmSlider = ({ onConfirmed }) => {
  const trackRef = useRef(null);
  const posRef = useRef(0);
  const [pos, setPos] = useState(0); // 0..1
  const [dragging, setDragging] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const updatePos = useCallback((clientX) => {
    const el = trackRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const knobSize = 48;
    const usable = Math.max(1, rect.width - knobSize);
    const raw = (clientX - rect.left - knobSize / 2) / usable;
    const clamped = Math.min(1, Math.max(0, raw));
    posRef.current = clamped;
    setPos(clamped);
    return clamped;
  }, []);

  const handlePointerDown = (e) => {
    if (confirmed) return;
    // Prevent the browser from claiming this as a scroll gesture on mobile
    e.preventDefault();
    setDragging(true);
    updatePos(e.clientX);
  };

  // Attach window listeners while dragging — robust for mobile where the
  // pointer can leave the track element mid-drag.
  useEffect(() => {
    if (!dragging) return undefined;

    const handleMove = (e) => {
      e.preventDefault();
      updatePos(e.clientX);
    };
    const handleUp = () => {
      setDragging(false);
      if (posRef.current >= 0.92) {
        posRef.current = 1;
        setPos(1);
        setConfirmed(true);
        onConfirmed?.();
      } else {
        posRef.current = 0;
        setPos(0);
      }
    };

    window.addEventListener("pointermove", handleMove, { passive: false });
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
    };
  }, [dragging, onConfirmed, updatePos]);

  return (
    <div className="w-full flex flex-col items-center gap-4 select-none">
      <div
        ref={trackRef}
        data-testid="age-slider-track"
        className="relative w-full h-14 rounded-full border border-white/15 bg-white/[0.03] overflow-hidden"
        style={{ touchAction: "none" }}
      >
        {/* Filled progress */}
        <div
          className="absolute inset-y-0 left-0 rounded-full pointer-events-none"
          style={{
            width: `calc(${pos * 100}% + ${(1 - pos) * 48}px)`,
            background:
              "linear-gradient(90deg, rgba(238,214,211,0.15), rgba(238,214,211,0.35))",
            transition: dragging ? "none" : "width 300ms ease",
          }}
        />

        {/* Track label */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <p
            className="font-body-clean text-[11px] tracking-[0.4em] uppercase"
            style={{
              color: confirmed
                ? "rgba(238,214,211,0.9)"
                : `rgba(255,255,255,${0.55 - pos * 0.3})`,
              transition: "color 200ms ease",
            }}
          >
            {confirmed ? "Confirmado" : "Desliza · soy mayor de 18"}
          </p>
        </div>

        {/* Knob */}
        <button
          type="button"
          data-testid="age-slider-knob"
          aria-label="Deslizar para confirmar mayoría de edad"
          onPointerDown={handlePointerDown}
          className="absolute top-1/2 -translate-y-1/2 w-12 h-12 rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing"
          style={{
            left: `calc(${pos * 100}% - ${pos * 48}px + 4px)`,
            background: "#EED6D3",
            boxShadow: "0 10px 30px -10px rgba(238,214,211,0.5)",
            transition: dragging ? "none" : "left 300ms cubic-bezier(.2,.9,.3,1)",
            touchAction: "none",
          }}
        >
          <ChevronsRight
            strokeWidth={1.5}
            className="w-5 h-5"
            style={{ color: "#14060B" }}
          />
        </button>
      </div>
    </div>
  );
};

// ---------- Main gate ----------
const ValidationGate = ({ onSuccess }) => {
  const [step, setStep] = useState("math"); // "math" | "age"
  const [q, setQ] = useState(generateQuestion());
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (step === "math") inputRef.current?.focus();
  }, [q, step]);

  useEffect(() => {
    trackEvent("page_view");
  }, []);

  const handleSubmit = (e) => {
    e?.preventDefault();
    const parsed = parseInt(value, 10);
    if (Number.isNaN(parsed)) {
      setError("Escribe un número para continuar.");
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }
    if (parsed === q.answer) {
      setError("");
      trackEvent("math_passed");
      setStep("age");
    } else {
      setError("Respuesta incorrecta. Un nuevo enigma para ti…");
      trackEvent("gate_failed");
      setShake(true);
      setTimeout(() => {
        setShake(false);
        setQ(generateQuestion());
        setValue("");
      }, 550);
    }
  };

  const handleAgeConfirmed = () => {
    trackEvent("gate_passed");
    setFadingOut(true);
    setTimeout(() => onSuccess?.(), 700);
  };

  return (
    <div
      data-testid="validation-gate"
      className={`relative min-h-dvh w-full flex items-center justify-center px-6 py-12 spotlight-wine noise-overlay transition-opacity duration-700 ${
        fadingOut ? "opacity-0" : "opacity-100"
      }`}
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-cover bg-center opacity-40"
        style={{
          backgroundImage: `url(${AGE_GATE_BG})`,
          filter: "blur(28px) saturate(0.85)",
          transform: "scale(1.15)",
        }}
      />
      <div aria-hidden className="absolute inset-0 bg-black/70" />

      <div
        className={`glass-card relative z-10 w-full max-w-md p-10 sm:p-12 ${
          shake ? "animate-shake" : ""
        }`}
      >
        <div className="flex flex-col items-center gap-4 mb-8">
          <div className="w-11 h-11 rounded-full border border-white/15 flex items-center justify-center text-[#EED6D3]">
            <Lock strokeWidth={1} className="w-4 h-4" />
          </div>
          <div className="rose-divider" />
          <p
            className="font-body-clean text-[10px] tracking-[0.5em] uppercase text-white/60"
            data-testid="age-gate-label"
          >
            {step === "math" ? "Paso 1 de 2" : "Paso 2 de 2"}
          </p>
        </div>

        {step === "math" ? (
          <>
            <h1 className="font-serif-luxe text-white text-3xl sm:text-4xl leading-tight text-center mb-2">
              Un pequeño <em className="text-[#EED6D3] not-italic">secreto</em>
            </h1>
            <p className="font-serif-luxe italic text-white/60 text-center text-base sm:text-lg mb-10">
              Antes de entrar… resuélveme esto.
            </p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-8">
              <div className="flex flex-col items-center gap-2">
                <p
                  data-testid="math-question"
                  className="font-serif-luxe text-white/90 text-5xl sm:text-6xl tracking-widest"
                >
                  {q.a} <span className="text-[#EED6D3] mx-1">{q.op}</span>{" "}
                  {q.b}
                  <span className="text-white/40"> = ?</span>
                </p>
              </div>

              <input
                ref={inputRef}
                data-testid="math-input"
                type="number"
                inputMode="numeric"
                className="luxe-input"
                placeholder="tu respuesta"
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                  if (error) setError("");
                }}
                autoComplete="off"
              />

              <div className="min-h-[1.25rem] text-center">
                {error && (
                  <p
                    data-testid="math-error"
                    className="font-body-clean text-[11px] tracking-[0.25em] uppercase text-rose-300/90"
                  >
                    {error}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-center">
                <button
                  type="submit"
                  data-testid="math-submit"
                  className="btn-verify"
                >
                  <span>Continuar</span>
                </button>
              </div>
            </form>
          </>
        ) : (
          <div data-testid="age-step" className="fade-in-slow">
            <h1 className="font-serif-luxe text-white text-3xl sm:text-4xl leading-tight text-center mb-2">
              Una última <em className="text-[#EED6D3] not-italic">confesión</em>
            </h1>
            <p className="font-serif-luxe italic text-white/60 text-center text-base sm:text-lg mb-10">
              Desliza si eres mayor de edad.
            </p>

            <ConfirmSlider onConfirmed={handleAgeConfirmed} />

            <p className="font-body-clean text-[10px] tracking-[0.3em] uppercase text-white/40 text-center mt-8">
              Al deslizar declaras tener 18 años o más.
            </p>
          </div>
        )}

        <div className="mt-10 flex items-center justify-center gap-2 text-white/40">
          <Sparkles strokeWidth={1} className="w-3 h-3" />
          <p className="font-body-clean text-[10px] tracking-[0.3em] uppercase">
            Contenido exclusivo · 18+
          </p>
          <Sparkles strokeWidth={1} className="w-3 h-3" />
        </div>
      </div>
    </div>
  );
};

export default ValidationGate;
