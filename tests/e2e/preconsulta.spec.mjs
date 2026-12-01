// Pruebas de punta a punta: abren la app en un Chrome con tamaño de teléfono,
// usan un micrófono simulado y una IA simulada (tests/gemini-falso.mjs).
import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

const CLAVE_GUARDADO = "preconsulta.fichaBase.v1";

async function grabar(page, milisegundos = 1500) {
  await page.getByRole("button", { name: "Grabar" }).click();
  await page.waitForTimeout(milisegundos);
  await page.getByRole("button", { name: "Detener" }).click();
  await expect(page.locator("audio")).toBeVisible();
}

// El paso 1 va por pantallas: "Tipo de consulta", "Tus datos", "Motivo", "Medidas" y "Tu relato".
async function ir(page, pantalla) {
  await page.getByRole("button", { name: `Ir a: ${pantalla}` }).click();
}

async function simularCompartir(page) {
  await page.evaluate(() => {
    window.compartido = null;
    navigator.canShare = (datos) => Boolean(datos?.files?.length);
    navigator.share = async (datos) => {
      window.compartido = { nombre: datos.files[0].name, tipo: datos.files[0].type };
    };
  });
}

// El tutorial de bienvenida se prueba aparte (tutorial.spec.mjs); aquí se da por visto.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem("preconsulta.tutorialVisto", "1");
    // El aviso de consentimiento se prueba aparte (servicio.spec.mjs).
    window.localStorage.setItem("preconsulta.consentimiento.v1", "1");
  });
});

test("primera vez: preguntas en rondas hasta llenar la ficha, PDF y guardado en el teléfono", async ({ page }) => {
  await page.goto("/");

  // Paso 1, por pantallas: tipo de consulta → datos → motivo → medidas → relato
  await expect(page.getByText("1 de 5")).toBeVisible();
  await expect(page.getByRole("button", { name: /Primera vez/ })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Siguiente", exact: true }).click();
  await page.locator("#nombre").fill("María López");
  await page.locator("#edad").fill("34");
  await page.locator("#sexo").selectOption("Femenino");
  await page.getByRole("button", { name: "Siguiente", exact: true }).click();
  await page.getByRole("button", { name: "Siguiente (prefiero contarlo)" }).click();
  await page.getByRole("button", { name: "Siguiente (no me medí)" }).click();
  await expect(page.getByText("5 de 5")).toBeVisible();

  // No deja continuar sin relato
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.getByText("Elige por qué consultas, graba un audio o escribe qué te sucede")).toBeVisible();
  await page.getByRole("button", { name: "Atrás" }).click();
  await expect(page.getByText("4 de 5")).toBeVisible();
  await page.getByRole("button", { name: "Siguiente (no me medí)" }).click();
  await grabar(page, 2000);
  await page.getByRole("button", { name: "Continuar" }).click();

  // Ronda 1: texto, audio y "No sé", con avance y ánimo
  await expect(page.getByText("Pregunta 1 de 3")).toBeVisible();
  await expect(page.locator("[data-animo]")).toContainText("¡Empecemos!");
  const avanceInicial = Number(await page.getByRole("progressbar").getAttribute("aria-valuenow"));
  await page.locator("#respuesta").fill("Como dos horas");
  await expect
    .poll(async () => Number(await page.getByRole("progressbar").getAttribute("aria-valuenow")))
    .toBeGreaterThan(avanceInicial);
  await page.getByRole("button", { name: "Siguiente pregunta" }).click();
  await expect(page.getByText("Pregunta 2 de 3")).toBeVisible();
  await expect(page.locator("#respuesta")).toHaveValue("");
  await grabar(page);
  await page.getByRole("button", { name: "Siguiente pregunta" }).click();
  await expect(page.getByText("Pregunta 3 de 3")).toBeVisible();
  await expect(page.locator("audio")).toHaveCount(0);
  await page.getByRole("button", { name: "No sé" }).click();

  // Ronda 2: solo campos vacíos que no se habían preguntado
  await expect(page.getByText("Faltan unos datos para completar tu ficha")).toBeVisible();
  await expect(page.getByText("Pregunta 1 de 2")).toBeVisible();
  await expect(page.getByRole("heading", { name: "¿Has notado otros síntomas junto con el dolor?" })).toBeVisible();
  await page.getByRole("button", { name: "Siguiente pregunta" }).click(); // la deja en blanco
  await expect(page.getByRole("heading", { name: "¿Eres alérgica a algún medicamento?" })).toBeVisible();
  await page.getByRole("button", { name: "No aplica" }).click();

  // Paso 3: la ficha completa
  await expect(page.getByRole("heading", { name: "¡Tu ficha está lista!" })).toBeVisible();
  await expect(page.locator("[data-lista]")).toContainText(/Quedó \d+% completa/);
  await expect(page.getByRole("heading", { name: "Envíala a tu médico" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Ficha previa a la consulta" })).toBeVisible();
  await expect(page.locator("#ficha-intensidad")).toHaveValue("Moderada, 6 de 10");
  await expect(page.locator("#ficha-medicamentos")).toHaveValue("No sabe");
  await expect(page.locator("#ficha-alergias")).toHaveValue("No aplica");
  await expect(page.locator("#ficha-sintomas")).toHaveValue("Sin respuesta");
  await expect(page.locator("#consulta-anterior")).toHaveCount(0);
  await expect(page.locator("#nombre")).toHaveValue("María López");

  const descarga = page.waitForEvent("download");
  await page.getByRole("button", { name: "Descargar PDF" }).click();
  const contenido = await readFile(await (await descarga).path());
  expect(contenido.subarray(0, 5).toString()).toBe("%PDF-");

  await simularCompartir(page);
  await page.getByRole("button", { name: "Compartir PDF" }).click();
  await expect
    .poll(() => page.evaluate(() => window.compartido))
    .toMatchObject({ tipo: "application/pdf" });
  // El archivo lleva la fecha, no el nombre del paciente.
  expect((await page.evaluate(() => window.compartido)).nombre).toMatch(/^ficha-\d{4}-\d{2}-\d{2}-\d{4}\.pdf$/);

  // Guardar la ficha base en el teléfono
  await page.getByRole("button", { name: "Guardar en este teléfono" }).click();
  await expect(page.getByText("quedó guardada en este teléfono")).toBeVisible();
  const guardado = await page.evaluate((clave) => JSON.parse(localStorage.getItem(clave)), CLAVE_GUARDADO);
  // "No sabe" y "No aplica" no se arrastran a la siguiente consulta: ahí se vuelve a preguntar.
  expect(guardado.base).toEqual({ enfermedades: "Hipertensión arterial", alergias: "", medicamentos: "" });
  expect(guardado.historial).toHaveLength(1);
  expect(guardado.historial[0]).toMatchObject({ modo: "primera", motivo: "Dolor de cabeza por las tardes desde hace tres días" });
});

test("el motivo elegido con un toque queda como motivo de consulta con su tiempo de evolución", async ({ page }) => {
  await page.goto("/");
  await ir(page, "Motivo");
  await page.getByRole("button", { name: "Fiebre", exact: true }).click();
  await page.locator("#motivo-cantidad").fill("5");
  await expect(page.getByText("En tu ficha dirá:")).toContainText("Fiebre de 5 días de evolución");
  await ir(page, "Tu relato");
  await expect(page.getByRole("heading", { name: "Ahora cuéntanos qué pasó" })).toBeVisible();
  await page.locator("#texto").fill("Empecé el lunes con diarrea y luego me dio fiebre en las noches.");

  const peticion = page.waitForRequest("**/api/ficha");
  await page.getByRole("button", { name: "Continuar" }).click();
  expect((await peticion).postData()).toContain("Fiebre de 5 días de evolución");

  // Se responde todo con "No sé" para llegar rápido a la ficha.
  for (let i = 0; i < 5; i++) await page.getByRole("button", { name: "No sé" }).click();
  await expect(page.getByRole("heading", { name: "Envíala a tu médico" })).toBeVisible();
  await expect(page.locator("#ficha-motivo")).toHaveValue("Fiebre de 5 días de evolución");
  await expect(page.locator("#ficha-contactos")).toBeVisible();
});

test("si responde solo 'sí' le pide el detalle, y las enfermedades se marcan con un toque", async ({ page }) => {
  await page.goto("/");
  await ir(page, "Tus datos");
  await page.locator("#ocupacion").fill("Maestra");
  await ir(page, "Tu relato");
  await page.locator("#texto").fill("Tengo tos. SIMULAR_ANTECEDENTES");
  await page.getByRole("button", { name: "Continuar" }).click();

  // Alergias: "Sí" no basta
  await expect(page.locator("#respuesta")).toHaveAttribute("placeholder", /penicilina/);
  await page.locator("#respuesta").fill("Sí");
  await page.getByRole("button", { name: "Siguiente pregunta" }).click();
  await expect(page.locator("[data-repregunta]")).toContainText("¿A qué eres alérgico y qué te pasa?");
  await expect(page.getByText("Pregunta 1 de 2")).toBeVisible();
  await page.locator("#respuesta").fill("Sí, a la penicilina");
  await expect(page.locator("[data-repregunta]")).toHaveCount(0);
  await page.getByRole("button", { name: "Siguiente pregunta" }).click();

  // Enfermedades: botones que llenan la respuesta
  await expect(page.getByText("Pregunta 2 de 2")).toBeVisible();
  await page.getByRole("button", { name: "Presión alta" }).click();
  await page.getByRole("button", { name: "Diabetes" }).click();
  await expect(page.locator("#respuesta")).toHaveValue("Presión alta, Diabetes");
  await page.getByRole("button", { name: "Diabetes" }).click();
  await expect(page.locator("#respuesta")).toHaveValue("Presión alta");
  await page.getByRole("button", { name: "Ninguna" }).click();
  await expect(page.locator("#respuesta")).toHaveValue("Ninguna");
  await expect(page.getByRole("button", { name: "Presión alta" })).toHaveAttribute("aria-pressed", "false");

  // Si insiste con "sí" la segunda vez, la app lo deja seguir
  await page.locator("#respuesta").fill("si");
  const peticion = page.waitForRequest("**/api/ficha");
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.locator("[data-repregunta]")).toBeVisible();
  await page.getByRole("button", { name: "Continuar" }).click();
  const cuerpo = (await peticion).postData();
  expect(cuerpo).toContain("Sí, a la penicilina");
  expect(cuerpo).toContain("Maestra");
});

const PNG_1X1 = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64"
);
const foto = (nombre) => ({ name: nombre, mimeType: "image/png", buffer: PNG_1X1 });

test("solo se piden fotos de medicamentos, y van solo en el PDF: no se envían a la IA", async ({ page }) => {
  await page.goto("/");
  await ir(page, "Tu relato");
  // Ya no se piden fotos de lesiones (decisión 13)
  await expect(page.locator('[data-fotos="lesion"]')).toHaveCount(0);
  await page.locator("#texto").fill("Dolor de cabeza por las tardes desde hace tres días.");

  const peticiones = [];
  page.on("request", (r) => r.url().includes("/api/ficha") && peticiones.push(r.postData() ?? ""));
  await page.getByRole("button", { name: "Continuar" }).click();

  // En la pregunta de medicamentos se puede agregar la foto de la caja
  await expect(page.getByText("Pregunta 1 de 3")).toBeVisible();
  for (let i = 0; i < 2; i++) await page.getByRole("button", { name: "No sé" }).click();
  await expect(page.locator('[data-fotos="medicamento"]')).toContainText("No tomes fotos de personas");
  await page.locator('[data-entrada-fotos="medicamento"]').setInputFiles([foto("caja.png"), foto("receta.png")]);
  await expect(page.locator('[data-fotos="medicamento"] img')).toHaveCount(2);
  await page.getByRole("button", { name: "Quitar foto 2" }).click();
  await expect(page.locator('[data-fotos="medicamento"] img')).toHaveCount(1);
  await page.locator("#respuesta").fill("Losartán, la caja está en la foto");
  await page.getByRole("button", { name: "Continuar" }).click();
  for (let i = 0; i < 2; i++) await page.getByRole("button", { name: "No sé" }).click();

  await expect(page.getByRole("heading", { name: "Envíala a tu médico" })).toBeVisible();
  await expect(page.locator("[data-fotos-ficha] img")).toHaveCount(1);
  const whatsapp = await page.getByRole("link", { name: "WhatsApp", exact: true }).getAttribute("href");
  expect(decodeURIComponent(whatsapp)).toContain("Hay 1 foto adjunta en el PDF");

  expect(peticiones.length).toBeGreaterThan(0);
  for (const cuerpo of peticiones) {
    expect(cuerpo).not.toContain("data:image");
    expect(cuerpo).not.toContain("image/jpeg");
  }

  const descarga = page.waitForEvent("download");
  await page.getByRole("button", { name: "Descargar PDF" }).click();
  const pdf = await readFile(await (await descarga).path());
  expect(pdf.toString("latin1")).toContain("/Subtype /Image");
});

test("escalas del 1 al 10, mediciones en casa y municipio quedan en la ficha", async ({ page }) => {
  await page.goto("/");
  await ir(page, "Tus datos");
  await page.locator("#municipio").fill("Mixco");
  await ir(page, "Motivo");
  await page.getByRole("button", { name: "Fiebre", exact: true }).click();
  await page.locator("#motivo-cantidad").fill("2");
  const escala = page.locator('[data-escala="intensidad-motivo"]');
  await escala.getByRole("radio", { name: "7 de 10" }).click();
  await expect(escala.getByRole("radio", { name: "7 de 10" })).toHaveAttribute("aria-checked", "true");
  await expect(escala).toContainText("7 de 10 · Fuerte");

  await page.getByRole("button", { name: "Siguiente", exact: true }).click();
  await expect(page.locator("[data-mediciones]")).toBeVisible();
  await page.locator("#medicion-temperatura").fill("38.5");
  await page.locator("#medicion-presion").fill("120/80");
  await page.getByRole("button", { name: "Siguiente", exact: true }).click();
  await page.locator("#texto").fill("Tengo fiebre desde ayer.");
  const peticion = page.waitForRequest("**/api/ficha");
  await page.getByRole("button", { name: "Continuar" }).click();
  const cuerpo = (await peticion).postData();
  expect(cuerpo).toContain("Temperatura: 38.5 °C; Presión: 120/80 mmHg");
  expect(cuerpo).not.toContain("Mixco"); // el municipio no se le manda a la IA

  // La intensidad ya se eligió en la escala: no se vuelve a preguntar
  await expect(page.getByText("Pregunta 1 de 2")).toBeVisible();
  await expect(page.locator('[data-escala="intensidad-pregunta"]')).toHaveCount(0);
  for (let i = 0; i < 4; i++) await page.getByRole("button", { name: "No sé" }).click();
  await expect(page.getByRole("heading", { name: "Envíala a tu médico" })).toBeVisible();
  await expect(page.locator("#ficha-intensidad")).toHaveValue(/^7 de 10/);
  await expect(page.locator("#ficha-mediciones")).toHaveValue("Temperatura: 38.5 °C; Presión: 120/80 mmHg");
  await expect(page.locator("#municipio")).toHaveValue("Mixco");
  // Hombre o sin sexo indicado: no aparece la sección gineco-obstétrica
  await expect(page.getByText("Antecedentes gineco-obstétricos")).toHaveCount(0);
});

test("en una mujer pregunta lo gineco-obstétrico con 'Prefiero no decir', y la intensidad se toca en la escala", async ({ page }) => {
  await page.goto("/");
  await ir(page, "Tus datos");
  await page.locator("#sexo").selectOption("Femenino");
  await page.locator("#edad").fill("29");
  await ir(page, "Tu relato");
  await page.locator("#texto").fill("Me duele el estómago. SIMULAR_GINECO");
  await page.getByRole("button", { name: "Continuar" }).click();

  // La intensidad ya venía llena (5 de 10), así que no se pregunta; quedan menstruación y hábitos
  await expect(page.getByText("Pregunta 1 de 2")).toBeVisible();
  await expect(page.getByRole("heading", { name: /última menstruación/ })).toBeVisible();
  await expect(page.locator("[data-por-que]")).toContainText("no se pueden usar durante el embarazo");
  await page.getByRole("button", { name: "Prefiero no decir" }).click();

  await expect(page.getByRole("heading", { name: /Fumas o tomas alcohol/ })).toBeVisible();
  await page.getByRole("button", { name: "Fumo" }).click();
  await page.getByRole("button", { name: "Tomo alcohol" }).click();
  await expect(page.locator("#respuesta")).toHaveValue("Fumo, Tomo alcohol");
  await page.getByRole("button", { name: "Ninguno" }).click();
  await expect(page.locator("#respuesta")).toHaveValue("Ninguno");
  await page.getByRole("button", { name: "Continuar" }).click();
  // Segunda ronda (alergias y síntomas asociados)
  for (let i = 0; i < 2; i++) await page.getByRole("button", { name: "No sé" }).click();

  await expect(page.getByRole("heading", { name: "Envíala a tu médico" })).toBeVisible();
  await expect(page.getByText("Antecedentes gineco-obstétricos")).toBeVisible();
  await expect(page.locator("#ficha-menstruacion")).toHaveValue("Prefiere no decir");
});

test("en una pregunta de intensidad, la escala escribe 'N de 10' sin borrar lo demás", async ({ page }) => {
  await page.goto("/");
  await ir(page, "Tu relato");
  await page.locator("#texto").fill("Dolor de cabeza por las tardes.");
  await page.getByRole("button", { name: "Continuar" }).click();
  // La primera ronda simulada pregunta por la intensidad
  const escala = page.locator('[data-escala="intensidad-pregunta"]');
  await expect(escala).toBeVisible();
  await page.locator("#respuesta").fill("me late la cabeza");
  await escala.getByRole("radio", { name: "4 de 10" }).click();
  await expect(page.locator("#respuesta")).toHaveValue("4 de 10. me late la cabeza");
  await escala.getByRole("radio", { name: "9 de 10" }).click();
  await expect(page.locator("#respuesta")).toHaveValue("9 de 10. me late la cabeza");
  await expect(escala).toContainText("9 de 10 · Muy fuerte");
  await expect(page.getByRole("button", { name: "Prefiero no decir" })).toHaveCount(0);
});

test("mapa del cuerpo: se toca dónde molesta, de frente y de espalda, y queda en 'Dónde'", async ({ page }) => {
  await page.goto("/");
  await ir(page, "Motivo");
  await page.getByRole("button", { name: "Dolor de estómago" }).click();
  const mapa = page.locator("[data-mapa-cuerpo]");
  await mapa.getByRole("button", { name: "Abdomen arriba, lado derecho", exact: true }).click();
  await expect(mapa.getByRole("button", { name: "Abdomen arriba, lado derecho", exact: true })).toHaveAttribute("aria-pressed", "true");
  await mapa.getByRole("button", { name: "De espalda" }).click();
  await mapa.getByRole("button", { name: "Espalda baja, lado derecho", exact: true }).click();
  await expect(mapa.getByRole("list", { name: "Lugares elegidos" })).toContainText("Abdomen arriba, lado derecho");
  await expect(mapa.getByRole("list", { name: "Lugares elegidos" })).toContainText("Espalda baja, lado derecho");
  await mapa.getByRole("button", { name: "Quitar Espalda baja, lado derecho" }).click();
  await expect(mapa.getByRole("list", { name: "Lugares elegidos" })).not.toContainText("Espalda baja");

  // La cabeza abre una lista para elegir la parte exacta
  await mapa.getByRole("button", { name: "De frente" }).click();
  await mapa.getByRole("button", { name: "Cabeza: elegir la parte" }).click();
  const partes = mapa.locator("[data-partes-cabeza]");
  await partes.getByRole("button", { name: "Sien izquierda" }).click();
  await expect(partes.getByRole("button", { name: "Sien izquierda" })).toHaveAttribute("aria-pressed", "true");
  await partes.getByRole("button", { name: "Listo" }).click();
  await expect(mapa.getByRole("list", { name: "Lugares elegidos" })).toContainText("Sien izquierda");
  await mapa.getByRole("button", { name: "Quitar Sien izquierda" }).click();

  await ir(page, "Tu relato");
  await page.locator("#texto").fill("Me duele después de comer.");
  const peticion = page.waitForRequest("**/api/ficha");
  await page.getByRole("button", { name: "Continuar" }).click();
  expect((await peticion).postData()).toContain("Abdomen arriba, lado derecho");
  for (let i = 0; i < 5; i++) {
    if (await page.getByRole("heading", { name: "Envíala a tu médico" }).isVisible()) break;
    await page.getByRole("button", { name: "No sé" }).click();
  }
  await expect(page.locator("#ficha-localizacion")).toHaveValue("Abdomen arriba, lado derecho");
});

test("consulta de control: retoma la ficha guardada y pregunta por la evolución", async ({ page }) => {
  await page.goto("/");
  await page.evaluate((clave) => {
    localStorage.setItem(
      clave,
      JSON.stringify({
        version: 1,
        guardada: "2026-10-11T18:00:00.000Z",
        datos: { nombre: "María López", edad: "34", sexo: "Femenino", contacto: "5555-1234" },
        base: { enfermedades: "Hipertensión arterial", alergias: "Niega alergias", medicamentos: "Losartán 50 mg" },
        anterior: { fecha: "2026-10-11T18:00:00.000Z", motivo: "Dolor de cabeza por las tardes" },
      })
    );
  }, CLAVE_GUARDADO);

  await page.getByRole("button", { name: /Control o seguimiento/ }).click();
  await expect(page.getByRole("heading", { name: "Tu ficha guardada" })).toBeVisible();
  await expect(page.getByText("Losartán 50 mg")).toBeVisible();
  await expect(page.getByText("1 de 4")).toBeVisible(); // en control no hay pantalla de motivo
  await ir(page, "Tus datos");
  await expect(page.locator("#nombre")).toHaveValue("María López");
  await ir(page, "Tu relato");
  await expect(
    page.getByRole("heading", {
      name: "¿Cómo evolucionaron tus síntomas desde la consulta anterior y cómo te fue con el tratamiento?",
    })
  ).toBeVisible();

  await page.getByRole("radio", { name: "Mejor", exact: true }).click();
  await page.locator("#texto").fill("El dolor bajó mucho, ahora solo me da algunas noches. Tomé la medicina.");
  await page.getByRole("button", { name: "Continuar" }).click();

  await expect(page.getByText("Pregunta 1 de 2")).toBeVisible();
  await page.locator("#respuesta").fill("Como 3 de 10");
  await page.getByRole("button", { name: "Siguiente pregunta" }).click();
  await expect(page.getByRole("heading", { name: /Sigues tomando tus medicamentos/ })).toBeVisible();
  await page.locator("#respuesta").fill("Sí, sigo igual");
  await page.getByRole("button", { name: "Continuar" }).click();

  // La IA ya no pregunta nada, pero "Preguntas para el médico" siempre se hace.
  await expect(page.getByRole("heading", { name: "¿Qué te gustaría preguntarle al médico en la consulta?" })).toBeVisible();
  await page.getByRole("button", { name: "No sé" }).click();

  await expect(page.getByRole("heading", { name: "Ficha de control y seguimiento" })).toBeVisible();
  await expect(page.getByText("II. Evolución desde la consulta anterior")).toBeVisible();
  await expect(page.locator("#consulta-anterior")).toContainText("Dolor de cabeza por las tardes");
  await expect(page.locator("#ficha-evolucion")).toHaveValue(/^Se siente mejor que en la consulta anterior\. El dolor bajó/);
  await expect(page.locator("#ficha-enfermedades")).toHaveValue("Hipertensión arterial");
  await expect(page.locator("#ficha-medicamentos")).toHaveValue("Losartán 50 mg");

  const whatsapp = await page.getByRole("link", { name: "WhatsApp", exact: true }).getAttribute("href");
  expect(decodeURIComponent(whatsapp)).toContain("Consulta anterior:");

  // Al guardar, la consulta de control se suma al historial
  await page.getByRole("button", { name: "Guardar en este teléfono" }).click();
  const guardado = await page.evaluate((clave) => JSON.parse(localStorage.getItem(clave)), CLAVE_GUARDADO);
  expect(guardado.version).toBe(2);
  expect(guardado.historial).toHaveLength(2);
  expect(guardado.historial[1]).toMatchObject({
    modo: "control",
    evolucion: "Se siente mejor que en la consulta anterior. El dolor bajó; ahora aparece solo algunas noches",
  });

  page.on("dialog", (dialogo) => dialogo.accept());
  await page.getByRole("button", { name: "Empezar una ficha nueva" }).click();
  await page.getByRole("button", { name: /Control o seguimiento/ }).click();
  await expect(page.getByRole("heading", { name: "Historial de consultas (2)" })).toBeVisible();
  await expect(page.locator("[data-historial] li").first()).toContainText("Control");
  await expect(page.locator("[data-historial] li").first()).toContainText("Evolución: Se siente mejor que en la consulta anterior. El dolor bajó");
});

test("en control se pueden editar los antecedentes sin borrar el historial", async ({ page }) => {
  await page.goto("/");
  await page.evaluate((clave) => {
    localStorage.setItem(
      clave,
      JSON.stringify({
        version: 2,
        guardada: "2026-10-11T18:00:00.000Z",
        datos: { nombre: "", edad: "50", sexo: "Masculino", contacto: "" },
        base: { enfermedades: "Hipertensión arterial", alergias: "", medicamentos: "Losartán 50 mg" },
        historial: [
          { fecha: "2026-10-01T18:00:00.000Z", modo: "primera", motivo: "Dolor de cabeza", evolucion: "", tratamiento: "" },
          { fecha: "2026-10-11T18:00:00.000Z", modo: "control", motivo: "Control", evolucion: "Mejoró", tratamiento: "" },
        ],
      })
    );
  }, CLAVE_GUARDADO);

  await page.getByRole("button", { name: /Control o seguimiento/ }).click();
  await page.getByRole("button", { name: "Editar" }).click();
  await page.locator("#base-medicamentos").fill("Losartán 50 mg y metformina 850 mg");
  await page.locator("#base-alergias").fill("Penicilina");
  await page.getByRole("button", { name: "Guardar cambios" }).click();

  await expect(page.getByText("Cambios guardados. Tu historial sigue igual.")).toBeVisible();
  await expect(page.locator('[data-base="medicamentos"]')).toHaveText("Losartán 50 mg y metformina 850 mg");
  await expect(page.getByRole("heading", { name: "Historial de consultas (2)" })).toBeVisible();
  const guardado = await page.evaluate((clave) => JSON.parse(localStorage.getItem(clave)), CLAVE_GUARDADO);
  expect(guardado.base).toEqual({
    enfermedades: "Hipertensión arterial",
    alergias: "Penicilina",
    medicamentos: "Losartán 50 mg y metformina 850 mg",
  });
  expect(guardado.historial).toHaveLength(2);

  // La consulta usa los antecedentes nuevos
  await ir(page, "Tu relato");
  await page.locator("#texto").fill("Sigo mejor, ya casi no me duele.");
  const peticion = page.waitForRequest("**/api/ficha");
  await page.getByRole("button", { name: "Continuar" }).click();
  expect((await peticion).postData()).toContain("metformina 850 mg");
});

test("se puede borrar la ficha guardada", async ({ page }) => {
  await page.goto("/");
  await page.evaluate((clave) => {
    localStorage.setItem(
      clave,
      JSON.stringify({
        version: 1,
        guardada: "2026-10-11T18:00:00.000Z",
        datos: { nombre: "", edad: "", sexo: "", contacto: "" },
        base: { enfermedades: "", alergias: "", medicamentos: "Losartán 50 mg" },
        anterior: { fecha: "2026-10-11T18:00:00.000Z", motivo: "Dolor de cabeza" },
      })
    );
  }, CLAVE_GUARDADO);
  page.on("dialog", (dialogo) => dialogo.accept());
  await page.getByRole("button", { name: /Control o seguimiento/ }).click();
  await page.getByRole("button", { name: "Borrar mi ficha guardada" }).click();
  await expect(page.getByText("Borramos la ficha guardada")).toBeVisible();
  expect(await page.evaluate((clave) => localStorage.getItem(clave), CLAVE_GUARDADO)).toBeNull();
});

test("muestra el aviso de alarma ante un dolor de pecho", async ({ page }) => {
  await page.goto("/");
  await ir(page, "Tu relato");
  await page.locator("#texto").fill("Tengo dolor de pecho desde hace una hora");
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.getByText("Busca atención médica ahora")).toBeVisible();
  // El aviso trae los botones para llamar y para buscar un hospital
  const aviso = page.locator("[data-alarma]");
  await expect(aviso.locator('[data-llamar="122"]')).toHaveAttribute("href", "tel:122");
  await expect(aviso.locator('[data-mapa="google"]')).toHaveAttribute("href", /google\.com\/maps\/search\/\?api=1&query=hospital/);
  await expect(aviso.locator('[data-mapa="waze"]')).toHaveAttribute("href", "https://waze.com/ul?q=hospital");
});

test("explica el error cuando la IA llega a su límite de uso", async ({ page }) => {
  await page.goto("/");
  await ir(page, "Tu relato");
  await page.locator("#texto").fill("SIMULAR_LIMITE");
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.getByText("Se alcanzó el límite de uso de la IA")).toBeVisible({ timeout: 45_000 });
});

// Reconocimiento de voz simulado: devuelve frases conocidas para revisar la transcripción en vivo.
function reconocimientoFalso() {
  class ReconocimientoFalso {
    start() {
      window.reconocimientoIniciado = true;
      this.temporizadores = [
        setTimeout(() => this.emitir(false, "me duele"), 150),
        setTimeout(() => this.emitir(true, "Me duele la cabeza"), 300),
        setTimeout(() => this.emitir(false, "desde hace"), 450),
      ];
    }
    stop() {
      this.temporizadores.forEach(clearTimeout);
      setTimeout(() => {
        this.emitir(true, "desde hace tres días"); // el navegador entrega lo último al detener
        this.onend?.();
      }, 50);
    }
    abort() {
      this.temporizadores?.forEach(clearTimeout);
    }
    emitir(final, texto) {
      const resultado = [{ transcript: texto }];
      resultado.isFinal = final;
      this.onresult?.({ resultIndex: 0, results: [resultado] });
    }
  }
  window.SpeechRecognition = ReconocimientoFalso;
}

// La transcripción en vivo solo se activa en computadora (decisión 8): aquí se simula una.
test.describe("en computadora", () => {
  test.use({
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36",
    isMobile: false,
    hasTouch: false,
    viewport: { width: 1280, height: 800 },
  });

  test("transcribe en vivo, deja volver a escuchar y grabar de nuevo", async ({ page }) => {
    await page.addInitScript(reconocimientoFalso);
    await page.goto("/");
    await ir(page, "Tu relato");

    await page.getByRole("button", { name: "Grabar" }).click();
    const enVivo = page.locator("[data-transcripcion-en-vivo]");
    await expect(enVivo).toContainText("Me duele la cabeza");
    await expect(enVivo).toContainText("desde hace");
    await page.getByRole("button", { name: "Detener" }).click();

    await expect(page.getByText("Escucha tu grabación")).toBeVisible();
    await expect(page.locator("audio")).toBeVisible();
    await expect(page.locator("[data-transcripcion]")).toHaveText("Me duele la cabeza desde hace tres días");

    await page.getByRole("button", { name: "Grabar de nuevo" }).click();
    await expect(page.getByRole("button", { name: "Detener" })).toBeVisible();
    await expect(page.locator("audio")).toHaveCount(0);
    await expect(enVivo).toContainText("Me duele la cabeza");
    await page.getByRole("button", { name: "Detener" }).click();
    await expect(page.locator("[data-transcripcion]")).toHaveText("Me duele la cabeza desde hace tres días");

    await page.getByRole("button", { name: "Borrar", exact: true }).click();
    await expect(page.locator("audio")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Grabar" })).toBeVisible();
  });

  test("sin reconocimiento de voz en el navegador, igual graba y avisa", async ({ page }) => {
    await page.addInitScript(() => {
      delete window.SpeechRecognition;
      delete window.webkitSpeechRecognition;
    });
    await page.goto("/");
    await ir(page, "Tu relato");
    await page.getByRole("button", { name: "Grabar" }).click();
    await expect(page.getByText("Este navegador no muestra el texto mientras hablas")).toBeVisible();
    await page.waitForTimeout(800);
    await page.getByRole("button", { name: "Detener" }).click();
    await expect(page.locator("audio")).toBeVisible();
    await expect(page.locator("[data-transcripcion]")).toHaveCount(0);
  });
});

test("en el teléfono no usa el reconocimiento de voz, para no cortar la grabación", async ({ page }) => {
  await page.addInitScript(reconocimientoFalso); // aunque el navegador lo tenga
  await page.goto("/");
  await ir(page, "Tu relato");
  await page.getByRole("button", { name: "Grabar" }).click();
  await expect(page.getByText("Te estamos escuchando")).toBeVisible();
  await page.waitForTimeout(800);
  await page.getByRole("button", { name: "Detener" }).click();
  await expect(page.locator("audio")).toBeVisible();
  expect(await page.evaluate(() => window.reconocimientoIniciado ?? false)).toBe(false);
  await expect(page.locator("[data-transcripcion]")).toHaveCount(0);
});

test("en una mujer con tos no pregunta la menstruación, y en la ficha dice 'No se preguntó'", async ({ page }) => {
  await page.goto("/");
  await ir(page, "Tus datos");
  await page.locator("#sexo").selectOption("Femenino");
  await page.locator("#edad").fill("29");
  await ir(page, "Tu relato");
  await page.locator("#texto").fill("Tengo tos desde hace 3 días. SIMULAR_TOS_MUJER");
  await page.getByRole("button", { name: "Continuar" }).click();

  await expect(page.getByRole("heading", { name: /Fumas o tomas alcohol/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: /menstruación/ })).toHaveCount(0);
  await expect(page.locator("[data-por-que]")).toHaveCount(0);
  for (let i = 0; i < 6; i++) {
    if (await page.getByRole("heading", { name: "Envíala a tu médico" }).isVisible()) break;
    await expect(page.getByRole("heading", { name: /menstruación|embarazos/ })).toHaveCount(0);
    await page.getByRole("button", { name: "No sé" }).click();
    await page.waitForTimeout(300);
  }
  await expect(page.getByRole("heading", { name: "Envíala a tu médico" })).toBeVisible();
  await expect(page.getByText("Antecedentes gineco-obstétricos")).toBeVisible();
  await expect(page.locator("#ficha-menstruacion")).toHaveValue("");
  await expect(page.locator("#ficha-menstruacion")).toHaveAttribute("placeholder", "No se preguntó");
});
