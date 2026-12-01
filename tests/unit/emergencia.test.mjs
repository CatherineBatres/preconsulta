// Pruebas de los datos de la pantalla de emergencia.
import { test } from "node:test";
import assert from "node:assert/strict";
import { enlaceGoogleMaps, enlaceLlamar, enlaceWaze, NUMEROS_EMERGENCIA, SENALES_DE_EMERGENCIA } from "../../lib/emergencia.js";

test("los números de emergencia de Guatemala están completos y sin repetir", () => {
  const numeros = NUMEROS_EMERGENCIA.map((n) => n.numero);
  assert.deepEqual(numeros, ["122", "123", "125", "110"]);
  for (const n of NUMEROS_EMERGENCIA) assert.ok(n.nombre && n.corto && n.detalle);
  assert.ok(SENALES_DE_EMERGENCIA.length >= 5);
});

test("los enlaces abren el teléfono, Google Maps y Waze", () => {
  assert.equal(enlaceLlamar("122"), "tel:122");
  assert.equal(enlaceLlamar(" 1 2 5 "), "tel:125");
  assert.equal(enlaceGoogleMaps(), "https://www.google.com/maps/search/?api=1&query=hospital");
  assert.equal(enlaceGoogleMaps("centro de salud"), "https://www.google.com/maps/search/?api=1&query=centro%20de%20salud");
  assert.equal(enlaceWaze(), "https://waze.com/ul?q=hospital");
});
