"use client";

import { useEffect, useState } from "react";

// Lee en voz alta un texto con la voz del teléfono (síntesis de voz del navegador).
// No envía nada a internet. Si el navegador no tiene voces, el botón no aparece.
function vozEnEspanol() {
  const voces = window.speechSynthesis?.getVoices?.() ?? [];
  return (
    voces.find((v) => /^es[-_](GT|MX|US|419)/i.test(v.lang)) ?? voces.find((v) => /^es/i.test(v.lang)) ?? null
  );
}

export default function BotonEscuchar({ texto, etiqueta = "Escuchar la pregunta" }) {
  const [disponible, setDisponible] = useState(false);
  const [hablando, setHablando] = useState(false);

  useEffect(() => {
    const espera = setTimeout(() => setDisponible("speechSynthesis" in window), 0);
    return () => {
      clearTimeout(espera);
      window.speechSynthesis?.cancel();
    };
  }, []);

  // Si cambia la pregunta, se calla la anterior.
  useEffect(() => {
    window.speechSynthesis?.cancel();
    const espera = setTimeout(() => setHablando(false), 0);
    return () => clearTimeout(espera);
  }, [texto]);

  if (!disponible) return null;

  function alternar() {
    const sintesis = window.speechSynthesis;
    if (hablando) {
      sintesis.cancel();
      setHablando(false);
      return;
    }
    const frase = new SpeechSynthesisUtterance(texto);
    frase.lang = "es-GT";
    const voz = vozEnEspanol();
    if (voz) frase.voice = voz;
    frase.rate = 0.9;
    frase.onend = () => setHablando(false);
    frase.onerror = () => setHablando(false);
    sintesis.cancel();
    sintesis.speak(frase);
    setHablando(true);
  }

  return (
    <button
      type="button"
      onClick={alternar}
      aria-pressed={hablando}
      data-escuchar
      className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full border border-marca/40 bg-marca-suave px-4 text-sm font-semibold text-teal-900 transition hover:bg-teal-100 focus:outline-none focus:ring-4 focus:ring-marca/25"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {hablando ? (
          <path d="M8 6h3v12H8zM13 6h3v12h-3z" />
        ) : (
          <>
            <path d="M4 10v4h4l5 4V6L8 10z" />
            <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
          </>
        )}
      </svg>
      {hablando ? "Detener" : etiqueta}
    </button>
  );
}
