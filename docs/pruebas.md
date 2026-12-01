# Pruebas

**Pruebas unitarias** (47): revisan los ayudantes de la ficha (incluido el motivo con su tiempo de evolución, la detección de un "sí" sin detalle y el orden de los antecedentes el aviso de fotos en el mensaje de texto, la escala de intensidad, las mediciones cuándo aplica la sección gineco-obstétrica, cuándo vale la pena preguntar menstruación y embarazos, "No se preguntó" frente a "No referido" y el porcentaje de avance), las reglas de las preguntas (incluida "Preguntas para el médico" siempre), la ficha guardada, la edición de antecedentes y el historial, el enlace del servicio y su número de WhatsApp, quién llena la ficha, los números y enlaces de emergencia, las partes de la cabeza (que no activan las preguntas de menstruación), y el límite por IP y por origen, con el ejecutor de pruebas que trae Node. No necesitan navegador ni llave:

```bash
npm test
```

**Pruebas de punta a punta** (30): abren la app real en un Chrome del tamaño de un teléfono, con un micrófono simulado, y recorren:
- una primera vez que recorre el paso 1 por pantallas (con Atrás), dos rondas de preguntas con avance y ánimo, las respuestas rápidas y la marca "Sin respuesta", el PDF y el guardado en el teléfono;
- el motivo elegido con un toque ("Fiebre de 5 días de evolución"), que ninguna ronda de la IA puede cambiar;
- la repregunta cuando el paciente responde solo "sí", los botones de enfermedades y la ocupación;
- solo se piden fotos de medicamentos (no de lesiones): aparecen en la ficha y en el PDF, y nunca van en lo que se envía a la IA;
- las escalas del 1 al 10, las mediciones en casa y el municipio, que no se manda a la IA;
- la sección gineco-obstétrica solo en mujeres, con "Prefiero no decir", la explicación de por qué se pregunta y los botones de hábitos;
- una mujer que consulta por tos: no se le pregunta la menstruación y la ficha dice "No se preguntó";
- la escala de intensidad dentro de una pregunta, sin borrar lo que se escribió;
- el mapa del cuerpo, de frente y de espalda, con las partes de la cabeza, que llena "Dónde";
- un control que carga la ficha guardada, usa la escala "¿cómo te sientes?", pregunta por la evolución y suma la visita al historial, y que "Preguntas para el médico" se hace aunque la IA ya no pregunte nada;
- la edición de antecedentes en control sin perder el historial;
- el borrado de la ficha guardada;
- en el teléfono, que la grabación no use el reconocimiento de voz;
- en computadora, la transcripción en vivo, volver a escuchar y grabar de nuevo (con un reconocimiento de voz simulado), y la grabación en un navegador sin reconocimiento de voz;
- el aviso de alarma (con los botones para llamar y para buscar un hospital) y el mensaje de error cuando la IA llega a su límite;
- la pantalla de emergencia: se llega desde el inicio, el encabezado y el tutorial, tiene los números 122, 123, 125 y 110, los enlaces a Google Maps y Waze, y cabe con letra grande en un teléfono de 360 px; y el aviso de privacidad de la primera pantalla;
- el tutorial de bienvenida (dos pruebas);
- el enlace y el QR del servicio, el número de WhatsApp incompleto, y una ficha llenada por un familiar que muestra para quién es, quién la llenó y se envía al WhatsApp del servicio;
- el consentimiento antes del primer envío a la IA (con "Volver" no se envía nada);
- escuchar la pregunta en voz alta (con una voz simulada);
- continuar sin relato cuando ya se eligió motivo, lugar e intensidad;
- el tutorial completo con letra al 130% en un teléfono de 360 px, sin nada que se salga de la pantalla.

Nunca llaman a Google: `tests/gemini-falso.mjs` es un servidor pequeño que imita la API de Gemini, y Playwright apunta la app hacia él con `GOOGLE_GEMINI_BASE_URL`. La primera vez, instala el navegador de pruebas:

```bash
npx playwright install chromium
npm run test:e2e
```

El comando compila la app, levanta la IA simulada en el puerto 3222 y la app en el 3100, y corre `tests/e2e/preconsulta.spec.mjs` (flujo completo), `tests/e2e/servicio.spec.mjs` (etapa 3), `tests/e2e/emergencia.spec.mjs` (pantalla de emergencia) y `tests/e2e/tutorial.spec.mjs` (tutorial de bienvenida). En `preconsulta.spec.mjs` el tutorial y el consentimiento se marcan como vistos antes de cada prueba para que no tapen la pantalla.

**Auditoría de usabilidad** (`tests/auditoria/auditoria.mjs`): recorre la app como tres perfiles simulados y revisa accesibilidad, tamaño de botones y de letra. Cómo correrla y resultados en [auditoria.md](auditoria.md).

Ver también: [Volver al README](../README.es.md)
