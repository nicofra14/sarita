import { useState, useEffect, useRef } from "react";
import { Lock, Sparkles } from "lucide-react";
import { trackEvent } from "../lib/analytics";

const generateQuestion = () => {
  const operators = ["+", "-", "×"];
  const op = operators[Math.floor(Math.random() * operators.length)];
  let a, b, answer;
  if (op === "+") {
    a = Math.floor(Math.random() * 12) + 3;
    b = Math.floor(Math.random() * 12) + 3;
    answer = a + b;
  } else if (op === "-") {
    a = Math.floor(Math.random() * 15) + 8;
    b = Math.floor(Math.random() * (a - 2)) + 1;
    answer = a - b;
  } else {
    a = Math.floor(Math.random() * 8) + 2;
    b = Math.floor(Math.random() * 8) + 2;
    answer = a * b;
  }
  return { a, b, op, answer };
};

const AGE_GATE_BG =
  "https://images.unsplash.com/photo-1648330578222-13ca65367087?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2MzR8MHwxfHNlYXJjaHwyfHxhZXN0aGV0aWMlMjBmZW1pbmluZSUyMHBvcnRyYWl0JTIwc2hhZG93fGVufDB8fHx8MTc4MzU5OTcxNXww&ixlib=rb-4.1.0&q=85";

const ValidationGate = ({ onSuccess }) => {
  const [q, setQ] = useState(generateQuestion());
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, [q]);

  // Track initial page view once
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
      trackEvent("gate_passed");
      setFadingOut(true);
      setTimeout(() => onSuccess?.(), 700);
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

  return (
    <div
      data-testid="validation-gate"
      className={`relative min-h-dvh w-full flex items-center justify-center px-6 py-12 spotlight-wine noise-overlay transition-opacity duration-700 ${
        fadingOut ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* Blurred background image */}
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

      {/* Card */}
      <div
        className={`glass-card relative z-10 w-full max-w-md p-10 sm:p-12 ${
          shake ? "animate-shake" : ""
        }`}
      >
        {/* Emblem */}
        <div className="flex flex-col items-center gap-4 mb-8">
          <div className="w-11 h-11 rounded-full border border-white/15 flex items-center justify-center text-[#EED6D3]">
            <Lock strokeWidth={1} className="w-4 h-4" />
          </div>
          <div className="rose-divider" />
          <p
            className="font-body-clean text-[10px] tracking-[0.5em] uppercase text-white/60"
            data-testid="age-gate-label"
          >
            Solo para mayores de 18
          </p>
        </div>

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
              {q.a} <span className="text-[#EED6D3] mx-1">{q.op}</span> {q.b}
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
              <span>Verificar</span>
            </button>
          </div>
        </form>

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
