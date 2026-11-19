# Auditoría de usabilidad y seguridad (3 de noviembre de 2026)

Revisión de la versión final de la etapa 2 (commit `7cc6da9`) antes de la siguiente ronda de feedback. Tiene dos partes: una auditoría de usabilidad con usuarios simulados y una auditoría técnica y de seguridad.

## Usabilidad con usuarios simulados

El script [`tests/auditoria/auditoria.mjs`](../tests/auditoria/auditoria.mjs) recorre la app completa con Playwright como tres perfiles, contra la IA simulada de las pruebas. En cada pantalla revisa:
- Accesibilidad con [axe-core](https://github.com/dequelabs/axe-core) (reglas WCAG 2.2 AA).
- Botones de menos de 24 y de 44 px.
- Letra de menos de 14 px.
- Desbordes horizontales.
- Legibilidad del texto con el índice de Fernández-Huerta (100 muy fácil, 60 a 70 normal, menos de 50 difícil).

Si un botón no se puede tocar, lo anota como barrera.

| Perfil simulado | Teléfono | Toques | Letras escritas | Preguntas de la IA | Tiempo estimado | Barreras |
| --- | --- | --- | --- | --- | --- | --- |
| Doña Rosa, 68 años, primaria, letra al 130%, red lenta, graba su voz | 360 × 640 px | 23 | 11 | 4 | 13.7 min | 4 (tutorial) |
| Luis, 35 años, con prisa, escribe todo | 375 × 667 px | 24 | 308 | 5 | 7.0 min | 0 |
| Marta, 52 años, consulta de control | 412 × 915 px | 12 | 14 | 2 | 6.4 min | 0 |

El tiempo es un modelo, no una medición. Suma tres cosas:
- Los toques y las letras escritas.
- El texto leído a la velocidad de cada perfil.
- El tiempo grabando.

Sirve para comparar perfiles y versiones.

![Tutorial con letra al 130% en un teléfono de 360 px: el texto se sale por la derecha y el botón Siguiente queda debajo](img/auditoria-tutorial-letra-grande.png)

| Hallazgo | Dónde | Gravedad | Arreglo propuesto |
| --- | --- | --- | --- |
| Con letra al 130% en 360 px, el tutorial se sale de la pantalla: "Saltar" queda cortado y el texto tapa el botón "Siguiente" en las 4 pantallas | Tutorial (`app/tutorial.js`) | Alta | Scroll dentro del tutorial y botones fijos abajo |
| Contraste insuficiente en las etiquetas de la barra de pasos, en todas las pantallas | Barra de pasos | Media | Oscurecer el gris del texto |
| Botones de menos de 24 px: puntos de la barra de pasos; con letra grande, también la escala del 1 al 10 y puntos del mapa | Pasos, escala, mapa | Media | Mínimo 44 px; escala en dos filas de 5 |
| 17 a 20 botones de menos de 44 px en el mapa del cuerpo | Motivo (`app/cuerpo.js`) | Media | Zonas más grandes, o elegir región y luego lado |
| La pantalla del motivo mide 3.5 pantallas de alto con letra grande | Motivo | Media | Separar motivo, intensidad y mapa |
| Letra de menos de 14 px en "Leve", "Moderado", "Mucho peor" y el subtítulo del encabezado | Escalas (`app/escala.js`) | Baja | 14 px o más |
| Antes de la ficha hay que leer unas 1,100 a 1,300 palabras | Todo el recorrido | Media | Acortar ayudas; leer preguntas en voz alta |
| La ficha final se lee "difícil" (45 a 48); las pantallas del paciente, "normal" (60 a 73) | Ficha lista | Baja | Resumen sencillo para el paciente |
| Carga inicial de 307 KB, 2.2 s con red lenta y teléfono 4 veces más lento | Primera carga | Baja | Sin acción |

### Después de los issues #1 y #2 (17 de noviembre de 2026)

Con los cambios de la [decisión 16](decisiones.md) y la [decisión 17](decisiones.md), la misma auditoría termina **sin barreras y sin fallas de axe** en los tres perfiles.

| Perfil simulado | Toques | Letras escritas | Preguntas de la IA | Tiempo estimado | Barreras | Fallas de axe | Se sale de la pantalla |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Doña Rosa, letra al 130%, 360 × 640 px | 24 | 11 | 4 | 18.6 min | 0 (antes 4) | 0 | No |
| Luis, con prisa | 25 | 308 | 5 | 9.0 min | 0 | 0 (antes contraste) | No |
| Marta, control | 13 | 14 | 2 | 8.8 min | 0 | 0 (antes contraste) | No |

Lo que queda por vigilar:
- **Más texto que leer.** El consentimiento y "¿Quién llena esta ficha?" suman unas 250 palabras, y el recorrido completo de Doña Rosa pasó de unas 1,300 a unas 1,800. Por eso el tiempo estimado subió. "Escuchar la pregunta" ayuda en las preguntas, pero las sesiones observadas del issue #3 dirán si el texto cansa.
- **Mapa del cuerpo.** Algunas zonas del dibujo siguen midiendo menos de 44 px con letra grande. Para eso está la lista de zonas con botones grandes.

### Cómo correrla

Desde la carpeta del proyecto, en una terminal de Linux o macOS (en Windows, con Git Bash o WSL):

```bash
npm install
npm i --no-save axe-core
node tests/gemini-falso.mjs &
GEMINI_API_KEY=llave-de-prueba GOOGLE_GEMINI_BASE_URL=http://localhost:3222 npm run build
GEMINI_API_KEY=llave-de-prueba GOOGLE_GEMINI_BASE_URL=http://localhost:3222 npx next start -p 3100 &
node tests/auditoria/auditoria.mjs http://localhost:3100 auditoria-resultados
```

Queda en `auditoria-resultados/` un `resultados.json` y una captura por pantalla y perfil. Para usar un Chrome ya instalado, define `CHROMIUM_PATH`; para un perfil solo, `PERFIL=rosa`.

## Técnica y de seguridad

| Hallazgo | Riesgo | Gravedad | Arreglo propuesto |
| --- | --- | --- | --- |
| La ruta `/api/ficha` acepta llamadas de cualquier sitio, sin límite por persona ni verificación (probado en local: respondió a llamadas seguidas y a una con origen ajeno) | Gastar la cuota o el dinero de la llave y dejar la app sin funcionar | Alta | Límite por IP (reglas del firewall de Vercel), revisar el origen y tope de gasto en Google Cloud |
| Si la llave está en la capa gratuita de Gemini, Google puede usar el contenido para mejorar sus productos y puede haber revisión humana ([términos](https://ai.google.dev/terms)) | Datos de salud reales fuera de control | Alta antes del piloto | Capa de pago antes de datos reales |
| No hay consentimiento explícito antes de enviar el relato a la IA | Decisión no informada sobre datos de salud | Alta antes del piloto | Pantalla de consentimiento |
| Los PDF con nombres reales siguen en el historial de commits, también en este fork | Se pueden recuperar desde un commit anterior | Media | Reescribir el historial con `git filter-repo` en los dos repositorios |
| Sin cabeceras de seguridad y con `X-Powered-By: Next.js` | Otra página puede incrustar o imitar la app | Media | Cabeceras en `next.config.mjs` y `poweredByHeader: false` |
| Ficha base e historial sin cifrar en el navegador (si la persona acepta) | Visible en un teléfono compartido | Media | Mantenerlo opcional y ofrecer borrado al terminar |
| El PDF se llama con el nombre del paciente | El nombre viaja al reenviarlo | Baja | Nombrar con la fecha |
| El tipo de archivo del audio no se valida contra una lista | Archivos inesperados llegan a la IA | Baja | Lista de tipos permitidos |

**Lo que ya está bien:**
- La llave vive solo en el servidor.
- El nombre, el contacto, el municipio y las fotos no salen del teléfono.
- La llamada a Gemini usa `store: false`.
- El relato se trata como datos y la respuesta sigue un esquema fijo.
- Los campos se recortan y el audio tiene un máximo de 4 MB.
- Los registros no guardan lo que dijo el paciente.
- `npm audit --omit=dev` no encontró vulnerabilidades.

Ver también: [decisión 15](decisiones.md) · [SPEC de la etapa 3](../SPEC.md)
