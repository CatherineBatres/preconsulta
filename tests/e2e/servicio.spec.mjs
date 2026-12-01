// Pruebas de la etapa 3: enlace y QR del servicio, "¿Quién llena esta ficha?", consentimiento,
// escuchar la pregunta y relato opcional (issues #1 y #2).
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem("preconsulta.tutorialVisto", "1"));
});

test("el servicio genera su enlace y su QR, y el enlace muestra para quién es la ficha", async ({ page }) => {
  await page.goto("/servicio");
  await page.locator("#servicio-para").fill("Centro de Salud Zona 1");
  await page.locator("#servicio-area").fill("Enfermería");
  await page.locator("#servicio-whatsapp").fill("5555 0000");
  await expect(page.locator("[data-qr]")).toBeVisible();
  const enlace = await page.locator("[data-enlace]").innerText();
  expect(enlace).toContain("para=Centro+de+Salud+Zona+1");
  expect(enlace).toContain("wa=50255550000");

  await page.goto(enlace.replace(/^https?:\/\/[^/]+/, ""));
  await expect(page.locator("[data-destino]")).toContainText("Centro de Salud Zona 1 · Enfermería");
});

test("un número de WhatsApp incompleto no genera enlace", async ({ page }) => {
  await page.goto("/servicio");
  await page.locator("#servicio-para").fill("Clínica Ejemplo");
  await page.locator("#servicio-whatsapp").fill("1234");
  await expect(page.getByText("Revisa el número")).toBeVisible();
  await expect(page.locator("[data-enlace-servicio]")).toHaveCount(0);
});

test("con el enlace del servicio, quien llena la ficha queda escrito y se envía a ese WhatsApp", async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem("preconsulta.consentimiento.v1", "1"));
  await page.goto("/?para=Centro%20de%20Salud%20Zona%201&area=Enfermer%C3%ADa&wa=50255550000");
  await expect(page.locator("[data-destino]")).toContainText("Centro de Salud Zona 1");

  // ¿Quién llena esta ficha? Un familiar
  await page.locator("[data-quien-llena]").getByRole("radio", { name: "Un familiar o acompañante" }).click();
  await expect(page.locator("[data-quien-llena]").getByRole("radio", { name: "Un familiar o acompañante" })).toHaveAttribute(
    "aria-checked",
    "true"
  );
  await page.getByRole("button", { name: "Ir a: Tus datos" }).click();
  await expect(page.getByRole("heading", { name: "Datos del paciente" })).toBeVisible();
  await page.locator("#nombre").fill("Paciente de ejemplo");
  await page.getByRole("button", { name: "Ir a: Tu relato" }).click();
  await expect(page.getByRole("heading", { name: "Cuéntenos qué le sucede al paciente" })).toBeVisible();
  await page.locator("#texto").fill("Le duele la cabeza por las tardes desde hace tres días.");

  const peticion = page.waitForRequest("**/api/ficha");
  await page.getByRole("button", { name: "Continuar" }).click();
  expect((await peticion).postData()).toContain("familiar");
  // Responde todo con "No sé" hasta llegar a la ficha (espera a que cargue cada ronda).
  const lista = page.getByRole("heading", { name: "Envíala a Centro de Salud Zona 1" });
  const noSe = page.getByRole("button", { name: "No sé" });
  for (let i = 0; i < 8; i++) {
    await expect(lista.or(noSe.and(page.locator(":enabled")))).toBeVisible();
    if (await lista.isVisible()) break;
    await noSe.click();
  }

  await expect(page.getByRole("heading", { name: "Envíala a Centro de Salud Zona 1" })).toBeVisible();
  await expect(page.locator("[data-llenada-por]")).toHaveText("Un familiar o acompañante");
  await expect(page.locator("[data-para]")).toContainText("Centro de Salud Zona 1 · Enfermería");
  const enviar = page.locator("[data-enviar-destino]");
  await expect(enviar).toHaveText("Enviar a Centro de Salud Zona 1 por WhatsApp");
  const href = decodeURIComponent(await enviar.getAttribute("href"));
  expect(href).toMatch(/^https:\/\/wa\.me\/50255550000\?text=/);
  expect(href).toContain("Para: Centro de Salud Zona 1 · Enfermería");
  expect(href).toContain("Llenada por: Un familiar o acompañante");
});

test("antes del primer envío a la IA se pide el consentimiento, una sola vez", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Ir a: Tu relato" }).click();
  await page.locator("#texto").fill("Tengo tos desde ayer.");

  let llamadas = 0;
  page.on("request", (r) => r.url().includes("/api/ficha") && llamadas++);
  await page.getByRole("button", { name: "Continuar" }).click();
  const aviso = page.locator("[data-consentimiento]");
  await expect(aviso).toBeVisible();
  await expect(aviso).toContainText("Lo que nunca sale del teléfono");
  expect(llamadas).toBe(0);

  // "Volver" no envía nada
  await aviso.getByRole("button", { name: "Volver" }).click();
  await expect(aviso).toBeHidden();
  expect(llamadas).toBe(0);

  await page.getByRole("button", { name: "Continuar" }).click();
  await page.locator("[data-consentimiento]").getByRole("button", { name: "Acepto y continuar" }).click();
  await expect(page.getByText(/^Pregunta 1 de/)).toBeVisible();
  expect(llamadas).toBe(1);
  expect(await page.evaluate(() => localStorage.getItem("preconsulta.consentimiento.v1"))).toBe("1");
});

test("cada pregunta se puede escuchar en voz alta", async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem("preconsulta.consentimiento.v1", "1");
    // Voz simulada: guarda lo que se pidió leer.
    window.leido = [];
    window.SpeechSynthesisUtterance = function (texto) {
      this.text = texto;
    };
    Object.defineProperty(window, "speechSynthesis", {
      value: { speak: (u) => window.leido.push(u.text), cancel: () => {}, getVoices: () => [] },
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Ir a: Tu relato" }).click();
  await page.locator("#texto").fill("Dolor de cabeza por las tardes.");
  await page.getByRole("button", { name: "Continuar" }).click();
  const pregunta = await page.getByRole("heading", { level: 2 }).filter({ hasText: "?" }).first().innerText();
  await page.getByRole("button", { name: "Escuchar la pregunta" }).click();
  expect(await page.evaluate(() => window.leido)).toEqual([pregunta]);
});

test("si ya eligió motivo, lugar e intensidad, puede continuar sin relato", async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem("preconsulta.consentimiento.v1", "1"));
  await page.goto("/");
  await page.getByRole("button", { name: "Ir a: Motivo" }).click();
  await page.getByRole("button", { name: "Dolor de estómago" }).click();
  await page.locator("#motivo-cantidad").fill("2");
  await page.locator('[data-escala="intensidad-motivo"]').getByRole("radio", { name: "6 de 10" }).click();
  await page
    .locator("[data-mapa-cuerpo]")
    .getByRole("button", { name: "Abdomen arriba, lado derecho", exact: true })
    .first()
    .click();
  await page.getByRole("button", { name: "Ir a: Tu relato" }).click();
  await expect(page.locator("[data-relato-opcional]")).toBeVisible();
  const peticion = page.waitForRequest("**/api/ficha");
  await page.getByRole("button", { name: "Continuar sin relato" }).click();
  expect((await peticion).postData()).toContain("Dolor de estómago de 2 días de evolución");
});

test("con letra grande en un teléfono pequeño, el tutorial se puede recorrer completo", async ({ browser }) => {
  const contexto = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
  const page = await contexto.newPage();
  await page.addInitScript(() =>
    document.addEventListener("DOMContentLoaded", () => (document.documentElement.style.fontSize = "20.8px"))
  );
  await page.goto("/");
  const tutorial = page.getByRole("dialog");
  await expect(tutorial).toBeVisible();
  // Nada se sale de la pantalla a lo ancho
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  for (let i = 0; i < 4; i++) await tutorial.getByRole("button", { name: "Siguiente" }).click({ timeout: 5000 });
  await tutorial.getByRole("button", { name: /Es mi primera vez/ }).click({ timeout: 5000 });
  await expect(tutorial).toBeHidden();
  await contexto.close();
});
