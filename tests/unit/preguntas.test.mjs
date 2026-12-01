// Pruebas de las reglas que deciden qué preguntas de la IA llegan al paciente.
import { test } from "node:test";
import assert from "node:assert/strict";
import { fichaVacia } from "../../lib/ficha.js";
import { filtrarPreguntas } from "../../lib/preguntas.js";

const p = (campo) => ({ campo, pregunta: `¿Pregunta sobre ${campo}?` });

test("descarta campos ya llenos, ya preguntados, repetidos o inexistentes", () => {
  const ficha = { ...fichaVacia(), inicio: "Hace tres días" };
  const utiles = filtrarPreguntas([p("inicio"), p("duracion"), p("duracion"), p("alergias"), p("inventado")], {
    modo: "primera",
    ficha,
    yaPreguntados: ["alergias"],
  });
  assert.deepEqual(utiles.map((u) => u.campo), ["duracion"]);
});

test("ordena por prioridad y deja como máximo cinco", () => {
  const campos = ["dudas", "habitos", "familiares", "cirugias", "enfermedades", "alergias", "duracion"];
  const utiles = filtrarPreguntas(campos.map(p), { modo: "primera", ficha: fichaVacia(), yaPreguntados: [] });
  assert.deepEqual(utiles.map((u) => u.campo), ["duracion", "alergias", "enfermedades", "cirugias", "familiares"]);
});

test("en primera vez nunca pregunta por la evolución", () => {
  const utiles = filtrarPreguntas([p("evolucion"), p("tratamiento")], { modo: "primera", ficha: fichaVacia(), yaPreguntados: [] });
  assert.ok(!utiles.some((u) => u.campo === "evolucion" || u.campo === "tratamiento"));
});

test("en control permite una sola pregunta para confirmar la ficha base", () => {
  const ficha = { ...fichaVacia(), medicamentos: "Losartán 50 mg", alergias: "Niega alergias" };
  const utiles = filtrarPreguntas([p("medicamentos"), p("alergias"), p("intensidad")], {
    modo: "control",
    ficha,
    yaPreguntados: [],
  });
  assert.deepEqual(utiles.map((u) => u.campo), ["intensidad", "medicamentos"]);
});

test("'Preguntas para el médico' siempre se hace: en la última ronda o si la IA ya no pregunta nada", () => {
  const ficha = fichaVacia();
  const cinco = ["inicio", "localizacion", "tomado", "caracteristicas", "factores"].map((campo) => ({ campo, pregunta: "¿?" }));
  // Ronda que no es la última: se respeta lo que pidió la IA.
  assert.ok(!filtrarPreguntas(cinco, { modo: "primera", ficha, yaPreguntados: [] }).some((p) => p.campo === "dudas"));
  // Última ronda: "dudas" ocupa el último lugar, sin pasar de cinco.
  const ultima = filtrarPreguntas(cinco, { modo: "primera", ficha, yaPreguntados: [], ultima: true });
  assert.equal(ultima.length, 5);
  assert.equal(ultima.at(-1).campo, "dudas");
  // La IA ya no pregunta nada pero falta "dudas": se pregunta igual.
  assert.deepEqual(filtrarPreguntas([], { modo: "primera", ficha, yaPreguntados: [] }).map((p) => p.campo), ["dudas"]);
  // Ya preguntada o ya respondida: no se repite.
  assert.deepEqual(filtrarPreguntas([], { modo: "primera", ficha, yaPreguntados: ["dudas"] }), []);
  assert.deepEqual(filtrarPreguntas([], { modo: "primera", ficha: { ...ficha, dudas: "¿Es grave?" }, yaPreguntados: [] }), []);
});

test("menstruación no pasa el filtro si el motivo no lo amerita", () => {
  const ficha = { ...fichaVacia(), motivo: "Tos" };
  const preguntas = [{ campo: "menstruacion", pregunta: "¿Cuándo fue tu última menstruación?" }, { campo: "habitos", pregunta: "¿Fumas?" }];
  const mujer = { sexo: "Femenino", edad: "29" };
  assert.deepEqual(
    filtrarPreguntas(preguntas, { modo: "primera", ficha, yaPreguntados: [], perfil: { ...mujer, motivo: "Tos" } }).map((p) => p.campo),
    ["habitos"]
  );
  assert.deepEqual(
    filtrarPreguntas(preguntas, { modo: "primera", ficha, yaPreguntados: [], perfil: { ...mujer, motivo: "Dolor de estómago" } }).map((p) => p.campo),
    ["menstruacion", "habitos"]
  );
});
