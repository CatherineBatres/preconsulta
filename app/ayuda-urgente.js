import { enlaceGoogleMaps, enlaceLlamar, enlaceWaze, NUMEROS_EMERGENCIA } from "@/lib/emergencia";

// Botones para llamar a una ambulancia y para buscar el hospital más cercano.
// Se usan en la pantalla de emergencia y en el aviso de alarma de la ficha.
export function BotonesDeLlamada({ compacto = false }) {
  const numeros = compacto ? NUMEROS_EMERGENCIA.slice(0, 3) : NUMEROS_EMERGENCIA;
  return (
    <ul className={`grid gap-2 ${compacto ? "grid-cols-3" : "grid-cols-1 min-[420px]:grid-cols-2"}`} aria-label="Números de emergencia">
      {numeros.map((n) => (
        <li key={n.numero}>
          <a
            href={enlaceLlamar(n.numero)}
            aria-label={`Llamar al ${n.numero}, ${n.nombre}`}
            className={`flex min-h-14 w-full rounded-xl bg-red-700 px-3 py-2.5 text-white transition hover:bg-red-800 focus:outline-none focus:ring-4 focus:ring-red-700/30 ${
              compacto ? "flex-col items-center justify-center text-center" : "items-center gap-3"
            }`}
            data-llamar={n.numero}
          >
            <span className="text-2xl font-bold tabular-nums">{n.numero}</span>
            <span className={`min-w-0 leading-tight ${compacto ? "text-center" : "text-left"}`}>
              <span className="block text-sm font-semibold">{compacto ? n.corto : n.nombre}</span>
              {!compacto && <span className="block text-sm text-red-100">{n.detalle}</span>}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function BotonesDeMapa() {
  const clase =
    "flex min-h-12 w-full items-center justify-center rounded-xl border border-red-300 bg-white px-4 py-2.5 text-center text-base font-semibold text-red-800 transition hover:bg-red-50 focus:outline-none focus:ring-4 focus:ring-red-700/20";
  return (
    <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
      <a href={enlaceGoogleMaps("hospital")} target="_blank" rel="noopener noreferrer" className={clase} data-mapa="google">
        Hospital cercano en Google Maps
      </a>
      <a href={enlaceWaze("hospital")} target="_blank" rel="noopener noreferrer" className={clase} data-mapa="waze">
        Hospital cercano en Waze
      </a>
    </div>
  );
}
