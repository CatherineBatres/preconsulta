"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Logo } from "../marca";
import { enlaceDelServicio, numeroWhatsApp } from "@/lib/destino";

// Página para que un servicio, el personal de enfermería o un médico genere su enlace y su
// código QR. Los datos van dentro del enlace: no se guardan en ningún servidor.
const campo =
  "mt-1 block min-h-12 w-full rounded-lg border border-borde bg-white px-3 py-2.5 text-base text-tinta placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/30";
const etiqueta = "block text-sm font-medium text-slate-700";
const tarjeta = "rounded-2xl border border-borde bg-white p-5 shadow-[0_1px_2px_rgba(14,42,51,0.04),0_4px_16px_rgba(14,42,51,0.04)]";
const boton =
  "flex min-h-12 w-full items-center justify-center rounded-xl px-5 py-2.5 text-center text-base font-semibold transition focus:outline-none focus:ring-4 disabled:opacity-60";

export default function Servicio() {
  const [para, setPara] = useState("");
  const [area, setArea] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [qr, setQr] = useState("");
  const [copiado, setCopiado] = useState(false);
  const [origen, setOrigen] = useState("");

  useEffect(() => {
    const espera = setTimeout(() => setOrigen(window.location.origin), 0);
    return () => clearTimeout(espera);
  }, []);

  const numero = numeroWhatsApp(whatsapp);
  const listo = para.trim().length > 1 && numero;
  const enlace = listo && origen ? enlaceDelServicio(origen, { para, area, whatsapp }) : "";

  useEffect(() => {
    let vigente = true;
    if (!enlace) {
      const espera = setTimeout(() => setQr(""), 0);
      return () => clearTimeout(espera);
    }
    QRCode.toDataURL(enlace, { width: 600, margin: 2, errorCorrectionLevel: "M", color: { dark: "#0E2A33", light: "#FFFFFF" } })
      .then((url) => vigente && setQr(url))
      .catch(() => vigente && setQr(""));
    return () => {
      vigente = false;
    };
  }, [enlace]);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(enlace);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      setCopiado(false);
    }
  }

  return (
    <main className="min-h-screen flex-1 bg-fondo font-sans text-tinta">
      <header className="border-b border-borde bg-white print:hidden">
        <div className="mx-auto flex w-full max-w-xl items-center gap-2.5 px-4 py-3">
          <Logo className="h-9 w-9 shrink-0" />
          <div className="leading-tight">
            <p className="text-lg font-semibold">PreConsulta</p>
            <p className="text-sm text-slate-600">Enlace y QR para servicios de salud</p>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-xl flex-col gap-5 px-4 py-6">
        <section className={`${tarjeta} print:hidden`}>
          <h1 className="text-xl font-semibold">Crea el enlace de tu servicio</h1>
          <p className="mt-1 text-base text-slate-700">
            Quien abra el enlace o escanee el QR verá desde el inicio para quién es la ficha y, al terminar, la enviará a
            tu WhatsApp con un toque. Estos datos van dentro del enlace: no se guardan en ningún servidor.
          </p>
          <div className="mt-4 flex flex-col gap-4">
            <div>
              <label htmlFor="servicio-para" className={etiqueta}>
                Nombre del servicio, consultorio o médico
              </label>
              <input
                id="servicio-para"
                type="text"
                maxLength={80}
                value={para}
                onChange={(e) => setPara(e.target.value)}
                placeholder="Ejemplo: Centro de Salud Zona 1"
                className={campo}
              />
            </div>
            <div>
              <label htmlFor="servicio-area" className={etiqueta}>
                Área o especialidad <span className="font-normal text-slate-600">(opcional)</span>
              </label>
              <input
                id="servicio-area"
                type="text"
                maxLength={60}
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="Ejemplo: Enfermería, preconsulta de medicina general"
                className={campo}
              />
            </div>
            <div>
              <label htmlFor="servicio-whatsapp" className={etiqueta}>
                WhatsApp que recibirá las fichas
              </label>
              <input
                id="servicio-whatsapp"
                type="tel"
                inputMode="tel"
                maxLength={20}
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="Ejemplo: 5555 0000"
                className={campo}
              />
              <p className="mt-1 text-sm text-slate-600">
                Con 8 dígitos se toma como número de Guatemala (+502). De otro país, escribe el código del país. Usa el
                número del servicio, no uno personal, si lo hay.
              </p>
              {whatsapp && !numero && (
                <p role="alert" className="mt-1 text-sm font-medium text-red-700">
                  Revisa el número: debe tener 8 dígitos, o el código del país y el número.
                </p>
              )}
            </div>
          </div>
        </section>

        {enlace && (
          <section className={`${tarjeta} flex flex-col items-center text-center`} data-enlace-servicio>
            <p className="text-sm font-medium text-teal-800 print:text-base">Prepara tu ficha antes de la consulta</p>
            <h2 className="mt-1 text-2xl font-semibold">{para.trim()}</h2>
            {area.trim() && <p className="text-base text-slate-700">{area.trim()}</p>}
            {qr && (
              // eslint-disable-next-line @next/next/no-img-element -- QR generado en el navegador
              <img src={qr} alt={`Código QR para preparar la ficha de ${para.trim()}`} className="mt-4 w-64 max-w-full" data-qr />
            )}
            <p className="mt-3 text-base text-slate-700">
              Escanea con la cámara del teléfono, llena la ficha mientras esperas y envíala por WhatsApp.
            </p>
            <p className="mt-3 w-full rounded-lg bg-slate-50 px-3 py-2 text-left text-sm break-all text-slate-700" data-enlace>
              {enlace}
            </p>
            <div className="mt-4 grid w-full grid-cols-1 gap-3 sm:grid-cols-3 print:hidden">
              <button type="button" onClick={copiar} className={`${boton} bg-marca text-white hover:bg-marca-oscuro focus:ring-marca/30`}>
                {copiado ? "¡Copiado!" : "Copiar enlace"}
              </button>
              {qr && (
                <a
                  href={qr}
                  download={`qr-preconsulta-${para.trim().replace(/[^A-Za-z0-9À-ÿ]+/g, "-")}.png`}
                  className={`${boton} border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 focus:ring-slate-400/30`}
                >
                  Descargar QR
                </a>
              )}
              <button
                type="button"
                onClick={() => window.print()}
                className={`${boton} border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 focus:ring-slate-400/30`}
              >
                Imprimir cartel
              </button>
            </div>
            <a href={enlace} className="mt-4 text-sm font-medium text-teal-800 underline underline-offset-2 print:hidden">
              Probar el enlace
            </a>
          </section>
        )}
      </div>
    </main>
  );
}
