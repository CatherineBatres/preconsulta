// Auditoría de usabilidad con usuarios simulados.
// Recorre la app como tres perfiles distintos y mide toques, letras escritas, pantallas,
// accesibilidad (axe-core), tamaño de botones, tamaño de letra, desbordes y legibilidad del texto.
// No reemplaza a personas reales: sirve para encontrar barreras antes de cada ronda de feedback.
//
// Uso (con la app corriendo contra la IA simulada, como en las pruebas de punta a punta):
//   node tests/gemini-falso.mjs &
//   GEMINI_API_KEY=llave-de-prueba GOOGLE_GEMINI_BASE_URL=http://localhost:3222 npm run build
//   GEMINI_API_KEY=llave-de-prueba GOOGLE_GEMINI_BASE_URL=http://localhost:3222 npx next start -p 3100 &
//   npm i --no-save axe-core
//   node tests/auditoria/auditoria.mjs http://localhost:3100 auditoria-resultados
import { chromium } from "playwright";
import { createRequire } from "node:module";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const require = createRequire(import.meta.url);
const BASE = process.argv[2] || "http://localhost:3100";
const SALIDA = process.argv[3] || "auditoria-resultados";
const AXE = await readFile(process.env.AXE_PATH || require.resolve("axe-core/axe.min.js"), "utf8");

// Tiempos del modelo de estimación (KLM adaptado a teléfono), en segundos.
// Son supuestos, no mediciones de personas: sirven para comparar perfiles y versiones.
const PERFILES = [
  {
    id: "rosa",
    nombre: "Doña Rosa, 68 años, primaria, ve poco de cerca",
    dispositivo: { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
    letraGrande: 1.3, // letra del sistema al 130%
    redLenta: true,
    tiempoToque: 2.5,
    segundosPorLetra: 1.0,
    palabrasPorMinuto: 110,
    modo: "voz",
    segundosGrabando: 40,
  },
  {
    id: "luis",
    nombre: "Luis, 35 años, universidad, con prisa, escribe",
    dispositivo: { viewport: { width: 375, height: 667 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
    letraGrande: 1,
    redLenta: false,
    tiempoToque: 1.2,
    segundosPorLetra: 0.3,
    palabrasPorMinuto: 230,
    modo: "texto",
    segundosGrabando: 0,
  },
  {
    id: "control",
    nombre: "Marta, 52 años, diabetes, consulta de control",
    dispositivo: { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.6, isMobile: true, hasTouch: true },
    letraGrande: 1.15,
    redLenta: false,
    tiempoToque: 1.6,
    segundosPorLetra: 0.5,
    palabrasPorMinuto: 170,
    modo: "control",
    segundosGrabando: 25,
  },
];

// Índice de Fernández-Huerta (legibilidad en español): 100 muy fácil, 60–70 normal, menos de 50 difícil.
function silabas(palabra) {
  const grupos = palabra.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").match(/[aeiouy]+/g);
  return Math.max(1, grupos ? grupos.length : 1);
}
function fernandezHuerta(texto) {
  const palabras = texto.match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/g) || [];
  if (palabras.length < 20) return null;
  const oraciones = Math.max(1, (texto.match(/[.!?¿¡:\n]+/g) || []).length);
  const p = (100 * palabras.reduce((s, w) => s + silabas(w), 0)) / palabras.length;
  const f = (100 * oraciones) / palabras.length;
  return Math.round(206.84 - 0.6 * p - 1.02 * f);
}

async function revisarPantalla(page, nombre, registro) {
  await page.waitForTimeout(300);
  await page.addScriptTag({ content: AXE });
  const axe = await page.evaluate(async () => {
    const r = await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] });
    return r.violations.map((v) => ({ id: v.id, impacto: v.impact, ayuda: v.help, nodos: v.nodes.length, ejemplo: v.nodes[0]?.target?.join(" ") }));
  });
  const medidas = await page.evaluate(() => {
    const visibles = (el) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none";
    };
    const tocables = [...document.querySelectorAll("button, a[href], input, select, textarea, [role=radio], [role=button]")].filter(visibles);
    const chicos24 = [];
    const chicos44 = [];
    for (const el of tocables) {
      const r = el.getBoundingClientRect();
      const nombre = (el.getAttribute("aria-label") || el.innerText || el.id || el.tagName).trim().slice(0, 40);
      if (r.width < 24 || r.height < 24) chicos24.push(nombre);
      else if (r.width < 44 || r.height < 44) chicos44.push(nombre);
    }
    const textos = [...document.querySelectorAll("p, span, label, li, button, a, h1, h2, h3, small, div")].filter(
      (el) => visibles(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 2)
    );
    const letraChica = textos.filter((el) => parseFloat(getComputedStyle(el).fontSize) < 14).map((el) => el.innerText.trim().slice(0, 40));
    return {
      tocables: tocables.length,
      chicos24,
      chicos44,
      letraChica,
      desborde: document.documentElement.scrollWidth > window.innerWidth + 1,
      altoPantallas: Math.round(document.documentElement.scrollHeight / window.innerHeight * 10) / 10,
      texto: document.body.innerText,
    };
  });
  const palabras = (medidas.texto.match(/\S+/g) || []).length;
  registro.pantallas.push({
    nombre,
    palabras,
    legibilidad: fernandezHuerta(medidas.texto),
    altoPantallas: medidas.altoPantallas,
    desborde: medidas.desborde,
    botonesMenores24: medidas.chicos24,
    botonesMenores44: medidas.chicos44.length,
    letraMenor14: medidas.letraChica.length,
    ejemplosLetraChica: medidas.letraChica.slice(0, 4),
    axe,
  });
  registro.lectura += (palabras / registro.perfil.palabrasPorMinuto) * 60;
  await page.screenshot({ path: `${SALIDA}/${registro.perfil.id}-${String(registro.pantallas.length).padStart(2, "0")}-${nombre.replace(/\W+/g, "-")}.png`, fullPage: false });
}

function contador(page, registro) {
  return {
    // Si un botón no se puede tocar (algo lo tapa o queda fuera de la pantalla), se anota como barrera
    // y se toca a la fuerza para seguir midiendo el resto del recorrido.
    async toque(locator) {
      try {
        await locator.click({ timeout: 8000 });
      } catch (e) {
        const nombre = (await locator.innerText().catch(() => "")).trim().slice(0, 40) || String(locator);
        registro.barreras.push({ pantalla: registro.pantallas.at(-1)?.nombre || "inicio", boton: nombre, motivo: /intercepts pointer/.test(e.message) ? "otro elemento lo tapa" : "no se pudo tocar" });
        await locator.click({ force: true, timeout: 8000 });
      }
      registro.toques++;
    },
    async escribir(locator, texto) {
      await locator.click();
      await locator.fill(texto);
      registro.toques++;
      registro.letras += texto.length;
    },
  };
}

async function recorrer(navegador, perfil) {
  const contexto = await navegador.newContext({
    ...perfil.dispositivo,
    locale: "es-GT",
    permissions: ["microphone"],
    userAgent:
      "Mozilla/5.0 (Linux; Android 13; SM-A145M) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36",
  });
  const page = await contexto.newPage();
  const registro = { perfil, toques: 0, letras: 0, lectura: 0, pantallas: [], peticionesIA: 0, preguntas: 0, textosPreguntas: [], barreras: [], carga: null };
  page.on("request", (r) => r.url().includes("/api/ficha") && registro.peticionesIA++);
  const { toque, escribir } = contador(page, registro);

  if (perfil.letraGrande !== 1) {
    await page.addInitScript((escala) => {
      document.addEventListener("DOMContentLoaded", () => {
        document.documentElement.style.fontSize = `${16 * escala}px`;
      });
    }, perfil.letraGrande);
  }
  if (perfil.modo === "control") {
    await page.addInitScript(() => {
      localStorage.setItem("preconsulta.tutorialVisto", "1");
      localStorage.setItem(
        "preconsulta.fichaBase.v1",
        JSON.stringify({
          version: 2,
          guardada: "2026-10-11T18:00:00.000Z",
          datos: { nombre: "Marta Pérez", edad: "52", sexo: "Femenino", contacto: "" },
          base: { enfermedades: "Diabetes", alergias: "Niega alergias", medicamentos: "Metformina 850 mg, 2 al día" },
          historial: [{ fecha: "2026-10-11T18:00:00.000Z", modo: "primera", motivo: "Mareo por las mañanas", evolucion: "", tratamiento: "" }],
        })
      );
    });
  }

  // Carga inicial; para Doña Rosa, con red lenta (4G lento) y un teléfono 4 veces más lento.
  if (perfil.redLenta) {
    const cdp = await contexto.newCDPSession(page);
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  }
  const inicio = Date.now();
  await page.goto(BASE, { waitUntil: "load" });
  registro.carga = {
    segundos: Math.round((Date.now() - inicio) / 100) / 10,
    kbTransferidos: Math.round(
      (await page.evaluate(() => performance.getEntriesByType("resource").reduce((s, r) => s + (r.transferSize || 0), 0) + (performance.getEntriesByType("navigation")[0]?.transferSize || 0))) / 1024
    ),
  };

  // Tutorial (solo la primera vez)
  const tutorial = page.getByRole("dialog");
  if (perfil.modo !== "control") await tutorial.waitFor({ timeout: 10000 }).catch(() => {});
  if (await tutorial.isVisible().catch(() => false)) {
    await revisarPantalla(page, "tutorial", registro);
    for (let i = 0; i < 4; i++) await toque(tutorial.getByRole("button", { name: "Siguiente" }));
    await toque(tutorial.getByRole("button", { name: /Es mi primera vez/ }));
    await tutorial.waitFor({ state: "hidden" });
  }

  if (perfil.modo === "control") {
    await toque(page.getByRole("button", { name: /Control o seguimiento/ }));
  }
  await revisarPantalla(page, "tipo de consulta", registro);
  await toque(page.getByRole("button", { name: "Siguiente", exact: true }));

  // Tus datos
  await revisarPantalla(page, "tus datos", registro);
  if (perfil.modo !== "control") {
    await escribir(page.locator("#nombre"), perfil.id === "rosa" ? "Rosa Ajú" : "Luis Gómez");
    await escribir(page.locator("#edad"), perfil.id === "rosa" ? "68" : "35");
    await page.locator("#sexo").selectOption(perfil.id === "rosa" ? "Femenino" : "Masculino");
    registro.toques++;
  }
  await toque(page.getByRole("button", { name: "Siguiente", exact: true }));

  // Motivo (no existe en control)
  if (perfil.modo !== "control") {
    await revisarPantalla(page, "motivo", registro);
    if (perfil.id === "rosa") {
      await toque(page.getByRole("button", { name: "Dolor de estómago" }));
      await escribir(page.locator("#motivo-cantidad"), "3");
      await toque(page.locator('[data-escala="intensidad-motivo"]').getByRole("radio", { name: "7 de 10" }));
      await toque(page.locator("[data-mapa-cuerpo]").getByRole("button", { name: "Abdomen arriba, lado derecho", exact: true }));
      await revisarPantalla(page, "motivo con mapa", registro);
      await toque(page.getByRole("button", { name: "Siguiente", exact: true }));
    } else {
      await toque(page.getByRole("button", { name: "Siguiente (prefiero contarlo)" }));
    }
  }
  // Medidas
  await revisarPantalla(page, "medidas", registro);
  await toque(page.getByRole("button", { name: "Siguiente (no me medí)" }));

  // Relato
  await revisarPantalla(page, "relato", registro);
  if (perfil.modo === "control") await toque(page.getByRole("radio", { name: "Mejor", exact: true }));
  if (perfil.modo === "texto") {
    await escribir(page.locator("#texto"), "Desde hace tres días me duele la cabeza en las tardes, peor frente a la computadora. Tomé acetaminofén y mejora un poco.");
  } else {
    await toque(page.getByRole("button", { name: "Grabar" }));
    await page.waitForTimeout(1500); // el modelo de tiempo usa perfil.segundosGrabando
    await toque(page.getByRole("button", { name: "Detener" }));
  }
  await toque(page.getByRole("button", { name: /^Continuar/ }));
  // La primera vez se pide el consentimiento antes de enviar algo a la IA.
  const consentimiento = page.locator("[data-consentimiento]");
  if (await consentimiento.isVisible({ timeout: 3000 }).catch(() => false)) {
    await revisarPantalla(page, "consentimiento", registro);
    await toque(consentimiento.getByRole("button", { name: "Acepto y continuar" }));
  }

  // Preguntas: responde como lo haría el perfil hasta llegar a la ficha
  const lista = page.getByRole("heading", { name: "Envíala a tu médico" });
  for (let vuelta = 0; vuelta < 15; vuelta++) {
    const enPregunta = page.getByText(/^Pregunta \d+ de \d+$/);
    await Promise.race([lista.waitFor({ timeout: 25000 }), enPregunta.waitFor({ timeout: 25000 })]).catch(() => {});
    if (await lista.isVisible().catch(() => false)) break;
    const leerTitulo = () => page.locator("h2, h3").filter({ hasText: "?" }).first().innerText().catch(() => "");
    // Espera a que cambie la pregunta (la IA puede tardar entre rondas)
    let titulo = await leerTitulo();
    for (let i = 0; i < 50 && titulo === registro.textosPreguntas.at(-1) && !(await lista.isVisible()); i++) {
      await page.waitForTimeout(500);
      titulo = await leerTitulo();
    }
    if (await lista.isVisible().catch(() => false)) break;
    registro.preguntas++;
    registro.textosPreguntas.push(titulo);
    if (registro.preguntas === 1) await revisarPantalla(page, "primera pregunta", registro);
    const escala = page.getByRole("radio", { name: "6 de 10" });
    const respuesta = page.locator("#respuesta");
    const noSe = page.getByRole("button", { name: "No sé" });
    if (perfil.id === "rosa" && (await noSe.isVisible().catch(() => false))) {
      await toque(noSe);
      continue;
    }
    if (await escala.isVisible().catch(() => false)) {
      await toque(escala);
    } else if ((await respuesta.count()) > 0) {
      await escribir(respuesta, perfil.modo === "control" ? "Sí, sigo igual" : "Como dos horas cada vez, tomo losartán 50 mg");
    } else if (await noSe.isVisible().catch(() => false)) {
      await toque(noSe);
      continue;
    }
    const avanzar = page.getByRole("button", { name: /^(Siguiente pregunta|Continuar)$/ });
    await toque(avanzar.last());
    // Si la app repregunta (por ejemplo, ante un "sí"), se sigue con "Continuar"
    if (await page.locator("[data-repregunta]").isVisible().catch(() => false)) await toque(avanzar.last());
  }

  await page.getByRole("heading", { name: "Envíala a tu médico" }).waitFor({ timeout: 30000 });
  await revisarPantalla(page, "ficha lista", registro);
  await contexto.close();

  const estimado =
    registro.toques * perfil.tiempoToque + registro.letras * perfil.segundosPorLetra + registro.lectura + perfil.segundosGrabando;
  return {
    perfil: perfil.nombre,
    id: perfil.id,
    toques: registro.toques,
    letrasEscritas: registro.letras,
    pantallas: registro.pantallas.length,
    barreras: registro.barreras,
    preguntasDeLaIA: registro.preguntas,
    preguntas: registro.textosPreguntas,
    llamadasALaIA: registro.peticionesIA,
    cargaInicial: registro.carga,
    minutosEstimados: Math.round((estimado / 60) * 10) / 10,
    detalle: registro.pantallas,
  };
}

await mkdir(SALIDA, { recursive: true });
const navegador = await chromium.launch({
  args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
  executablePath: process.env.CHROMIUM_PATH || undefined, // opcional: un Chrome ya instalado
});
const resultados = [];
for (const perfil of PERFILES.filter((p) => !process.env.PERFIL || p.id === process.env.PERFIL)) {
  try {
    resultados.push(await recorrer(navegador, perfil));
    console.log("listo:", perfil.nombre);
  } catch (e) {
    console.error("falló:", perfil.nombre, e.message);
    resultados.push({ perfil: perfil.nombre, id: perfil.id, error: e.message });
  }
}
await navegador.close();
await writeFile(`${SALIDA}/resultados.json`, JSON.stringify(resultados, null, 2));
console.log(JSON.stringify(resultados.map(({ detalle, ...resto }) => resto), null, 2));
