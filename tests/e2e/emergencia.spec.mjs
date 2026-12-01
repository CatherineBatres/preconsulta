// Pantalla de emergencia: botón desde el inicio, números para llamar y hospital cercano en el mapa.
import { expect, test } from "@playwright/test";

test("desde el inicio, 'Es una emergencia' lleva a llamar o al hospital sin llenar la ficha", async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem("preconsulta.tutorialVisto", "1"));
  await page.goto("/");
  await page.locator("[data-boton-emergencia]").click();
  await expect(page).toHaveURL(/\/emergencia$/);
  await expect(page.getByRole("heading", { name: "Si es una emergencia, no llenes la ficha" })).toBeVisible();
  for (const numero of ["122", "123", "125", "110"]) {
    await expect(page.locator(`[data-llamar="${numero}"]`)).toHaveAttribute("href", `tel:${numero}`);
  }
  await expect(page.getByRole("link", { name: "Hospital cercano en Google Maps" })).toHaveAttribute(
    "href",
    "https://www.google.com/maps/search/?api=1&query=hospital"
  );
  await expect(page.getByRole("link", { name: "Hospital cercano en Waze" })).toHaveAttribute("href", "https://waze.com/ul?q=hospital");
  await page.getByRole("link", { name: "No es una emergencia: preparar mi ficha" }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("el botón de emergencia está en el encabezado y dentro del tutorial", async ({ page }) => {
  await page.goto("/");
  // Primera visita: el tutorial está abierto y ya ofrece la salida de emergencia
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("link", { name: "¿Es una emergencia? Toca aquí" }).click();
  await expect(page).toHaveURL(/\/emergencia$/);
  await page.goto("/");
  await page.getByRole("button", { name: "Saltar" }).click();
  await page.getByRole("link", { name: "Emergencia", exact: true }).click();
  await expect(page).toHaveURL(/\/emergencia$/);
});

test("la pantalla de emergencia cabe en un teléfono pequeño con letra grande", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/emergencia");
  await page.addStyleTag({ content: "html { font-size: 130% !important; }" });
  const ancho = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(ancho).toBeLessThanOrEqual(360);
});

test("la primera pantalla explica claro que no es un médico y quién ve la ficha", async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem("preconsulta.tutorialVisto", "1"));
  await page.goto("/");
  const aviso = page.locator("[data-aviso-privacidad]");
  await expect(aviso).toContainText("No es un médico ni da diagnósticos");
  await expect(aviso).toContainText("Tu ficha la ves tú");
  await expect(aviso).toContainText("Tu nombre y tu teléfono no salen de tu celular");
});
