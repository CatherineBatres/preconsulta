// Límite básico de llamadas a la IA por persona (por dirección IP), para proteger la llave
// durante las rondas de prueba. Vive en la memoria del servidor: en Vercel cada instancia
// lleva su propia cuenta, así que es una protección básica, no un límite exacto. Para algo
// más estricto, usar además las reglas de límite del firewall de Vercel y un tope de gasto
// en Google Cloud.
export function crearLimitador({ maximo, ventanaMs = 60 * 60 * 1000 }) {
  const registros = new Map(); // clave -> marcas de tiempo de las llamadas dentro de la ventana

  return function permitir(clave, ahora = Date.now()) {
    if (!maximo || maximo <= 0) return { permitido: true, restantes: Infinity, esperaSegundos: 0 };
    const desde = ahora - ventanaMs;
    const recientes = (registros.get(clave) ?? []).filter((t) => t > desde);
    if (recientes.length >= maximo) {
      registros.set(clave, recientes);
      const esperaSegundos = Math.ceil((recientes[0] + ventanaMs - ahora) / 1000);
      return { permitido: false, restantes: 0, esperaSegundos };
    }
    recientes.push(ahora);
    registros.set(clave, recientes);
    // Limpieza ocasional para que el mapa no crezca sin fin.
    if (registros.size > 5000) {
      for (const [k, marcas] of registros) if (!marcas.some((t) => t > desde)) registros.delete(k);
    }
    return { permitido: true, restantes: maximo - recientes.length, esperaSegundos: 0 };
  };
}

// La IP de quien llama, según las cabeceras que pone Vercel (o un proxy).
export function ipDe(request) {
  const reenviada = request.headers.get("x-forwarded-for");
  if (reenviada) return reenviada.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "desconocida";
}

// Rechaza llamadas que vienen de otra página web. Las apps y herramientas que no mandan
// la cabecera Origin pasan; el límite por IP las cubre.
export function origenPermitido(request) {
  const origen = request.headers.get("origin");
  if (!origen) return true;
  try {
    return new URL(origen).host === request.headers.get("host");
  } catch {
    return false;
  }
}
