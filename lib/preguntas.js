// Reglas para decidir qué preguntas de la IA llegan al paciente.
import { CAMPOS_BASE, camposPreguntables, PREGUNTA_DUDAS, PRIORIDAD } from "./ficha.js";

export const MAX_PREGUNTAS = 5;
export const MAX_RONDAS = 3; // rondas de preguntas como máximo, para no cansar al paciente

// Se queda solo con preguntas útiles: de un campo válido para el modo, que siga vacío,
// que no se haya preguntado antes y sin repetir. En control se permite además una
// pregunta para confirmar la ficha base. Quedan en el orden de prioridad.
// "Preguntas para el médico" (dudas) siempre se hace: si la IA ya no la incluye en la última
// ronda, o deja de preguntar antes, ocupa el último lugar (decisión 18).
export function filtrarPreguntas(preguntas, { modo, ficha, yaPreguntados, perfil = {}, ultima = false }) {
  const permitidos = new Set(camposPreguntables(modo, perfil));
  const preguntados = new Set(yaPreguntados);
  const vistas = new Set();
  let confirmacionBase = false;
  const utiles = [];
  for (const item of Array.isArray(preguntas) ? preguntas : []) {
    const campo = String(item?.campo || "");
    const pregunta = String(item?.pregunta || "").trim();
    if (!pregunta || !permitidos.has(campo) || preguntados.has(campo) || vistas.has(campo)) continue;
    const vacio = !ficha[campo];
    const confirmaBase = modo === "control" && CAMPOS_BASE.includes(campo) && !vacio;
    if (!vacio && !(confirmaBase && !confirmacionBase)) continue;
    if (confirmaBase) confirmacionBase = true;
    vistas.add(campo);
    utiles.push({ campo, pregunta: pregunta.slice(0, 300) });
  }
  utiles.sort((a, b) => PRIORIDAD.indexOf(a.campo) - PRIORIDAD.indexOf(b.campo));
  const lista = utiles.slice(0, MAX_PREGUNTAS);
  const faltanDudas =
    permitidos.has("dudas") && !preguntados.has("dudas") && !ficha.dudas && !lista.some((p) => p.campo === "dudas");
  if (faltanDudas && (ultima || lista.length === 0)) {
    if (lista.length >= MAX_PREGUNTAS) lista.pop();
    lista.push({ campo: "dudas", pregunta: PREGUNTA_DUDAS });
  }
  return lista;
}
