// A quién va la ficha y quién la llena.
// El destino (servicio, consultorio o médico) viaja dentro del enlace: no hay base de datos.
// Ejemplo: /?para=Centro%20de%20Salud%20Zona%201&area=Enfermer%C3%ADa&wa=50255550000

export const QUIEN_LLENA = [
  { id: "paciente", nombre: "El propio paciente", corto: "Yo soy el paciente", enFicha: "El propio paciente" },
  {
    id: "familiar",
    nombre: "Un familiar o acompañante",
    corto: "Un familiar o acompañante",
    enFicha: "Un familiar o acompañante",
  },
  {
    id: "enfermeria",
    nombre: "Personal de enfermería (modo asistido)",
    corto: "Personal de enfermería",
    enFicha: "Personal de enfermería (modo asistido)",
  },
];

export function quienLlenaValido(id) {
  return QUIEN_LLENA.some((q) => q.id === id) ? id : "paciente";
}

export function textoQuienLlena(id) {
  return (QUIEN_LLENA.find((q) => q.id === id) ?? QUIEN_LLENA[0]).enFicha;
}

const limpiarTexto = (valor, max) =>
  String(valor ?? "")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);

// Deja solo dígitos. Un número de 8 dígitos se toma como de Guatemala (+502).
export function numeroWhatsApp(valor) {
  const digitos = String(valor ?? "").replace(/\D/g, "");
  const conPais = digitos.length === 8 ? `502${digitos}` : digitos;
  return conPais.length >= 10 && conPais.length <= 15 ? conPais : "";
}

// Lee el destino de los parámetros del enlace. Devuelve null si no hay un nombre válido.
export function leerDestino(busqueda) {
  const p = new URLSearchParams(busqueda ?? "");
  const para = limpiarTexto(p.get("para"), 80);
  if (!para) return null;
  return { para, area: limpiarTexto(p.get("area"), 60), whatsapp: numeroWhatsApp(p.get("wa")) };
}

export function enlaceDelServicio(origen, { para, area, whatsapp }) {
  const p = new URLSearchParams();
  p.set("para", limpiarTexto(para, 80));
  if (limpiarTexto(area, 60)) p.set("area", limpiarTexto(area, 60));
  const numero = numeroWhatsApp(whatsapp);
  if (numero) p.set("wa", numero);
  return `${String(origen).replace(/\/$/, "")}/?${p.toString()}`;
}

export function nombreDelDestino(destino) {
  if (!destino) return "";
  return destino.area ? `${destino.para} · ${destino.area}` : destino.para;
}
