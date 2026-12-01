// Datos de la pantalla de emergencia. La app no llama ni avisa a nadie: solo abre el teléfono
// o el mapa en el aparato de la persona. No se envía nada a nuestro servidor ni a la IA.

// Números de emergencia de Guatemala (revisados el 30 de noviembre de 2026).
// Fuentes: Bomberos Voluntarios (bomberosvoluntarios.org.gt) y La Hora, "Número de emergencia en
// Guatemala" (19 de diciembre de 2023). Revisarlos cada cierto tiempo; ver docs/decisiones.md, decisión 19.
export const NUMEROS_EMERGENCIA = [
  { numero: "122", nombre: "Bomberos Voluntarios", corto: "Bomberos", detalle: "Ambulancia y rescate" },
  { numero: "123", nombre: "Bomberos Municipales", corto: "Municipales", detalle: "Ambulancia y rescate" },
  { numero: "125", nombre: "Cruz Roja", corto: "Cruz Roja", detalle: "Ambulancia" },
  { numero: "110", nombre: "Policía Nacional Civil", corto: "PNC", detalle: "Accidentes o violencia" },
];

// Señales para no llenar la ficha y buscar ayuda ya. Son las mismas que usa el aviso de alarma
// de la IA (app/api/ficha/route.js); la lista se revisa con personal de salud (issue #3).
export const SENALES_DE_EMERGENCIA = [
  "Dolor fuerte en el pecho",
  "Dificultad para respirar",
  "Desmayo o convulsiones",
  "Debilidad de un lado del cuerpo, cara torcida o dificultad para hablar que empezó de repente",
  "Sangrado abundante que no para",
  "Un golpe fuerte, sobre todo en la cabeza",
  "Ideas de hacerse daño",
];

// Enlaces que abren el mapa del teléfono buscando cerca de donde está la persona.
// Google Maps: https://developers.google.com/maps/documentation/urls/get-started
// Waze: https://developers.google.com/waze/api
export function enlaceGoogleMaps(busqueda = "hospital") {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(busqueda)}`;
}

export function enlaceWaze(busqueda = "hospital") {
  return `https://waze.com/ul?q=${encodeURIComponent(busqueda)}`;
}

export function enlaceLlamar(numero) {
  return `tel:${String(numero).replace(/[^\d+]/g, "")}`;
}
