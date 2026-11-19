// Pruebas del destino (enlace del servicio), de quién llena la ficha y del límite de uso.
import assert from "node:assert/strict";
import { test } from "node:test";
import { enlaceDelServicio, leerDestino, nombreDelDestino, numeroWhatsApp, quienLlenaValido, textoQuienLlena } from "../../lib/destino.js";
import { crearLimitador, origenPermitido } from "../../lib/limite.js";
import { fichaComoTexto, fichaVacia } from "../../lib/ficha.js";

test("numeroWhatsApp acepta 8 dígitos de Guatemala y números con código de país", () => {
  assert.equal(numeroWhatsApp("5555 0000"), "50255550000");
  assert.equal(numeroWhatsApp("+502 5555-0000"), "50255550000");
  assert.equal(numeroWhatsApp("+1 (305) 555-0100"), "13055550100");
  assert.equal(numeroWhatsApp("1234"), "");
  assert.equal(numeroWhatsApp(""), "");
});

test("el enlace del servicio se lee de vuelta igual, sin caracteres peligrosos", () => {
  const enlace = enlaceDelServicio("https://preconsulta.example/", {
    para: "Centro de Salud <Zona 1>",
    area: "Enfermería",
    whatsapp: "55550000",
  });
  const destino = leerDestino(new URL(enlace).search);
  assert.deepEqual(destino, { para: "Centro de Salud Zona 1", area: "Enfermería", whatsapp: "50255550000" });
  assert.equal(nombreDelDestino(destino), "Centro de Salud Zona 1 · Enfermería");
  assert.equal(leerDestino("?area=solo-area"), null);
});

test("quién llena: valores válidos y texto para la ficha", () => {
  assert.equal(quienLlenaValido("enfermeria"), "enfermeria");
  assert.equal(quienLlenaValido("otra-cosa"), "paciente");
  assert.equal(textoQuienLlena("enfermeria"), "Personal de enfermería (modo asistido)");
});

test("la ficha en texto dice para quién es y quién la llenó", () => {
  const texto = fichaComoTexto(
    { nombre: "Paciente de ejemplo", edad: "70", sexo: "Femenino" },
    { ...fichaVacia(), motivo: "Dolor de cabeza de 3 días de evolución" },
    { destino: { para: "Centro de Salud Zona 1", area: "Enfermería" }, quienLlena: "familiar" }
  );
  assert.match(texto, /Para: Centro de Salud Zona 1 · Enfermería/);
  assert.match(texto, /Llenada por: Un familiar o acompañante/);
  assert.match(texto, /Información sobre el paciente/);
});

test("el límite deja pasar hasta el máximo por IP y luego pide esperar", () => {
  const permitir = crearLimitador({ maximo: 3, ventanaMs: 1000 });
  assert.equal(permitir("1.1.1.1", 0).permitido, true);
  assert.equal(permitir("1.1.1.1", 10).permitido, true);
  assert.equal(permitir("1.1.1.1", 20).permitido, true);
  const cuarto = permitir("1.1.1.1", 30);
  assert.equal(cuarto.permitido, false);
  assert.equal(cuarto.esperaSegundos, 1);
  assert.equal(permitir("2.2.2.2", 30).permitido, true, "otra IP tiene su propio cupo");
  assert.equal(permitir("1.1.1.1", 1001).permitido, true, "pasada la ventana vuelve a dejar pasar");
  assert.equal(crearLimitador({ maximo: 0 })("x").permitido, true, "con 0 el límite está apagado");
});

test("solo se aceptan llamadas desde la misma página", () => {
  const pedido = (origen, host = "preconsulta.example") => ({
    headers: new Headers({ host, ...(origen ? { origin: origen } : {}) }),
  });
  assert.equal(origenPermitido(pedido("https://preconsulta.example")), true);
  assert.equal(origenPermitido(pedido(null)), true);
  assert.equal(origenPermitido(pedido("https://sitio-ajeno.example")), false);
});
