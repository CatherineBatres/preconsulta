import Link from "next/link";
import { Logo } from "../marca";
import { BotonesDeLlamada, BotonesDeMapa } from "../ayuda-urgente";
import { SENALES_DE_EMERGENCIA } from "@/lib/emergencia";

export const metadata = {
  title: "Emergencia | PreConsulta",
  description: "Números de ambulancia en Guatemala y el hospital más cercano en Google Maps o Waze.",
};

// Pantalla para quien no debe llenar la ficha: llamar a una ambulancia o ir al hospital ya.
// Es una página aparte (sin tutorial ni consentimiento) para que se abra al instante.
export default function Emergencia() {
  return (
    <main className="min-h-screen flex-1 bg-fondo font-sans text-tinta">
      <header className="border-b border-borde bg-white">
        <div className="mx-auto flex w-full max-w-xl items-center gap-2.5 px-4 py-3">
          <Logo className="h-9 w-9 shrink-0" />
          <div className="leading-tight">
            <p className="text-lg font-semibold">PreConsulta</p>
            <p className="text-sm text-slate-600">Emergencia</p>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-xl flex-col gap-5 px-4 py-6">
        <section className="rounded-2xl border border-red-300 bg-red-50 p-5 text-red-950">
          <h1 className="text-2xl font-bold">Si es una emergencia, no llenes la ficha</h1>
          <p className="mt-2 text-base">Llama a una ambulancia o ve al hospital más cercano ahora.</p>
          <div className="mt-4">
            <BotonesDeLlamada />
          </div>
        </section>

        <section className="rounded-2xl border border-borde bg-white p-5">
          <h2 className="text-lg font-semibold">Ir al hospital</h2>
          <p className="mt-1 text-sm text-slate-700">
            Abre el mapa de tu teléfono con los hospitales cerca de donde estás. Si puedes, pide a alguien que maneje o
            que te acompañe.
          </p>
          <div className="mt-4">
            <BotonesDeMapa />
          </div>
        </section>

        <section className="rounded-2xl border border-borde bg-white p-5">
          <h2 className="text-lg font-semibold">Busca ayuda ya si hay:</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-base">
            {SENALES_DE_EMERGENCIA.map((senal) => (
              <li key={senal}>{senal}</li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-slate-700">
            PreConsulta no llama ni avisa a nadie: la llamada la haces tú. Tu ubicación no se envía a la app; solo la usa
            el mapa de tu teléfono.
          </p>
        </section>

        <Link
          href="/"
          className="flex min-h-12 w-full items-center justify-center rounded-xl border border-borde bg-white px-5 py-2.5 text-center text-base font-semibold text-tinta transition hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-marca/25"
        >
          No es una emergencia: preparar mi ficha
        </Link>
      </div>
    </main>
  );
}
