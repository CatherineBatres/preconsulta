// Calcula el puntaje SUS (System Usability Scale, 0 a 100) desde un CSV.
// Uso: node scripts/calcular-sus.mjs respuestas.csv [columna_inicial]
// El CSV debe tener, a partir de columna_inicial (por defecto, la primera que empiece con "1"
// o "SUS1"), 10 columnas seguidas con las respuestas del 1 al 5 a las preguntas del SUS, en orden.
// No sube nada: el CSV con respuestas se queda fuera del repositorio.
import { readFileSync } from "node:fs";

function leerCsv(texto) {
  const filas = [];
  let fila = [];
  let campo = "";
  let comillas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (comillas) {
      if (c === '"' && texto[i + 1] === '"') {
        campo += '"';
        i++;
      } else if (c === '"') comillas = false;
      else campo += c;
    } else if (c === '"') comillas = true;
    else if (c === ",") {
      fila.push(campo);
      campo = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && texto[i + 1] === "\n") i++;
      fila.push(campo);
      if (fila.some((v) => v.trim())) filas.push(fila);
      fila = [];
      campo = "";
    } else campo += c;
  }
  fila.push(campo);
  if (fila.some((v) => v.trim())) filas.push(fila);
  return filas;
}

export function puntajeSus(respuestas) {
  if (respuestas.length !== 10 || respuestas.some((r) => !(r >= 1 && r <= 5))) return null;
  const suma = respuestas.reduce((s, r, i) => s + (i % 2 === 0 ? r - 1 : 5 - r), 0);
  return suma * 2.5;
}

function main() {
  const [archivo, columna] = process.argv.slice(2);
  if (!archivo) {
    console.error("Uso: node scripts/calcular-sus.mjs respuestas.csv [columna_inicial]");
    process.exit(1);
  }
  const [encabezado, ...filas] = leerCsv(readFileSync(archivo, "utf8").replace(/^﻿/, ""));
  const inicio =
    columna !== undefined ? Number(columna) : encabezado.findIndex((h) => /^\s*(SUS\s*)?1\b/i.test(h));
  if (inicio < 0) {
    console.error("No encontré la primera pregunta del SUS. Indica el número de columna (contando desde 0).");
    process.exit(1);
  }
  const puntajes = filas
    .map((f) => puntajeSus(f.slice(inicio, inicio + 10).map((v) => Number(String(v).trim().charAt(0)))))
    .filter((p) => p !== null);
  if (puntajes.length === 0) {
    console.error("No hay filas completas con 10 respuestas del 1 al 5.");
    process.exit(1);
  }
  const n = puntajes.length;
  const media = puntajes.reduce((s, p) => s + p, 0) / n;
  const de = Math.sqrt(puntajes.reduce((s, p) => s + (p - media) ** 2, 0) / Math.max(1, n - 1));
  const margen = n > 1 ? (1.96 * de) / Math.sqrt(n) : 0;
  console.log(`Personas con SUS completo: ${n}`);
  console.log(`Puntajes: ${puntajes.join(", ")}`);
  console.log(`Promedio: ${media.toFixed(1)} (aprox. ${(media - margen).toFixed(1)} a ${(media + margen).toFixed(1)}, 95%)`);
  console.log(`68 o más (buena): ${puntajes.filter((p) => p >= 68).length} de ${n}`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
