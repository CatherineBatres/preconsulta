"use client";

import { useEffect, useRef } from "react";

// Aviso de consentimiento antes de la primera vez que algo se envía a la IA.
// Se recuerda en el teléfono para no preguntarlo en cada ficha.
export const CLAVE_CONSENTIMIENTO = "preconsulta.consentimiento.v1";

export function consentimientoDado() {
  try {
    return window.localStorage.getItem(CLAVE_CONSENTIMIENTO) === "1";
  } catch {
    return false;
  }
}

export function guardarConsentimiento() {
  try {
    window.localStorage.setItem(CLAVE_CONSENTIMIENTO, "1");
  } catch {}
}

export default function Consentimiento({ abierto, porOtraPersona, onAceptar, onCancelar }) {
  const ref = useRef(null);

  useEffect(() => {
    if (abierto) ref.current?.focus();
  }, [abierto]);

  if (!abierto) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#0E2A33]/50 sm:items-center sm:p-4">
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="consentimiento-titulo"
        tabIndex={-1}
        data-consentimiento
        className="flex max-h-[92dvh] w-full max-w-md flex-col rounded-t-3xl bg-white shadow-xl focus:outline-none sm:rounded-3xl"
      >
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pt-6 pb-2" tabIndex={0} aria-label="Qué pasa con tus datos">
          <h2 id="consentimiento-titulo" className="text-xl leading-tight font-semibold text-tinta">
            Antes de continuar: qué pasa con tus datos
          </h2>
          <div className="mt-4 flex flex-col gap-3 text-base leading-relaxed text-slate-700">
            <p>
              <strong className="font-semibold text-tinta">Lo que se envía:</strong> lo que cuentas (audio o texto), tus
              respuestas, la edad, el sexo, la ocupación, el motivo, el lugar del cuerpo y las medidas. Van a un servicio
              de inteligencia artificial de Google (Gemini) solo para ordenar la ficha. PreConsulta pide que no se guarden.
            </p>
            <p>
              <strong className="font-semibold text-tinta">Lo que nunca sale del teléfono:</strong> el nombre, el
              contacto, el municipio y las fotos de medicamentos.
            </p>
            <p>
              <strong className="font-semibold text-tinta">Tú decides:</strong> la ficha queda en este teléfono y tú
              eliges a quién enviarla. No es un diagnóstico.
            </p>
            {porOtraPersona && (
              <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900">
                Si llenas la ficha por otra persona, confirma que está de acuerdo.
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-3 border-t border-borde px-6 pt-4 pb-6">
          <button
            type="button"
            onClick={onAceptar}
            className="flex min-h-12 w-full items-center justify-center rounded-xl bg-marca px-5 text-base font-semibold text-white hover:bg-marca-oscuro focus:outline-none focus:ring-4 focus:ring-marca/30"
          >
            Acepto y continuar
          </button>
          <button
            type="button"
            onClick={onCancelar}
            className="flex min-h-12 w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-5 text-base font-semibold text-slate-800 hover:bg-slate-100 focus:outline-none focus:ring-4 focus:ring-slate-400/30"
          >
            Volver
          </button>
        </div>
      </div>
    </div>
  );
}
