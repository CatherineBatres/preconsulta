# SPEC: PreConsulta, etapa 3 (4 de noviembre al 1 de diciembre de 2026)

Fork de [CatherineBatres/preconsulta](https://github.com/CatherineBatres/preconsulta). La etapa anterior terminó con la app publicada y 14 respuestas de pacientes ([ESTADO-2-11](ESTADO-2-11.md), [resultados](docs/feedback/resultados.md)). Esta etapa busca lo que faltó: la opinión de los médicos, que la ficha llegue sola al consultorio y probar la app con quienes más la necesitan.

## Objetivo

Comprobar, con médicos y con pacientes de distintos perfiles, si PreConsulta le entrega al médico una ficha que le sirve y que el paciente puede llenar sin "doble trabajo".

**Al final de las 4 semanas:**
1. Al menos **5 médicos** evaluaron la ficha (hoy: 0).
2. Al menos **15 pacientes nuevos**, de los cuales al menos 4 tienen 60 años o más, 4 no tienen estudios universitarios y 3 viven fuera de la capital (hoy: 0, 1 y 2).
3. Cada consultorio puede tener **su propio enlace**, y la ficha le llega al WhatsApp del médico sin que el paciente busque el número.
4. La app está **lista para pacientes reales**: consentimiento, límite de gasto de la IA y conteo anónimo de fichas empezadas y terminadas.
5. Recomendación de pacientes de **8 o más en promedio** (hoy: 7.4) y médicos que dicen que la pedirían a sus pacientes.

## Qué no se hará en esta etapa

- Cuentas de usuario ni base de datos con fichas: el historial sigue en el teléfono ([decisión 5](docs/decisiones.md)).
- Diagnósticos, consejos para aliviar síntomas ni fotos del cuerpo.
- La API de WhatsApp Business: el envío se hace con un enlace de WhatsApp que el paciente toca.
- El piloto en consultorios con pacientes reales: aquí solo se prepara el protocolo para un comité de ética.

## Qué se construye

| # | Cambio | Por qué (de dónde sale) | Semana |
| --- | --- | --- | --- |
| 1 | **Enlace del consultorio.** Una página donde el médico escribe su nombre, especialidad y WhatsApp y obtiene un enlace propio (`/c/...`). El paciente que entra por ese enlace ve "Tu ficha es para Dra. …" y al final el botón abre WhatsApp con ese número y el PDF listo para adjuntar. Los datos del médico van dentro del enlace, sin base de datos. | "Que le llegue a mi médico"; "la gracia es automatizar" (resultados); H5 | 1 y 2 |
| 2 | **Consentimiento** antes de enviar el relato a la IA, con texto claro de qué se envía y qué no. | Que pida muchos datos (10 de 14) y no saber quién los ve (9 de 14) | 1 |
| 3 | **Proteger la llave:** límite de gasto en Google Cloud, límite de fichas por persona y cambio a la capa de pago de Gemini antes del piloto. | Costo y privacidad ([términos de Gemini](https://ai.google.dev/terms)) | 1 |
| 4 | **Correcciones pequeñas:** dibujo de la espalda en el mapa del cuerpo, primera pantalla del tutorial y revisión del aviso de alarma con un médico. | Respuestas abiertas de pacientes | 1 |
| 5 | **Relato más corto:** el relato pasa a ser opcional cuando el motivo, el mapa y las escalas ya dicen lo principal, y más preguntas se responden con botones. | Lo más lento para 8 de 14 | 2 |
| 6 | **Llenar la ficha para otra persona** (un hijo o un adulto mayor), con "¿Quién llena esta ficha?" en el PDF. | Comentario sobre adultos mayores; trabajo futuro de la [decisión 11](docs/decisiones.md) | 3 |
| 7 | **Letra grande** como opción, y revisión de contraste y tamaño de botones. | La persona con estudios técnicos dio 2 de 5 en legibilidad | 3 |
| 8 | **Conteo anónimo:** cuántas fichas se empiezan, cuántas se terminan y si fueron por voz o texto, sin guardar ningún contenido. | Medir H2 y H3 | 3 |
| 9 | **Protocolo del piloto** para un comité de ética: objetivo, consentimiento, lista de completitud y medición de tiempo. | H1 y H4 ([hipótesis](docs/hipotesis.md)) | 4 |

Cada cambio lleva sus pruebas (unitarias y de punta a punta con la IA simulada), su decisión en `docs/decisiones.md` y una prueba en teléfono real con Gemini antes de darlo por terminado.

## Plan por semana

| Semana | Fechas | Construir | Feedback | Entregable |
| --- | --- | --- | --- | --- |
| 1 | 4 al 10 de nov | Consentimiento, protección de la llave, correcciones pequeñas, primera versión del enlace del consultorio | Conseguir participantes para la ronda 1: lista de 8 médicos (visitador médico, Médico 1, médicos de turno, contactos de la universidad) y 15 pacientes según la meta de perfiles | Commit con los cambios; lista de participantes confirmados |
| 2 | 11 al 17 de nov | Enlace del consultorio terminado; relato más corto | **Ronda 1** (12 al 17 de nov) | Resultados de la ronda 1 en `docs/feedback/resultados-ronda-1.md` |
| 3 | 18 al 24 de nov | Cambios de la ronda 1; llenar para otra persona; letra grande; conteo anónimo | Seguimiento por WhatsApp a quienes reportaron problemas | Commit con los cambios; decisiones nuevas |
| 4 | 25 de nov al 1 de dic | Ajustes de la ronda 2; protocolo del piloto | **Ronda 2** (25 al 29 de nov) | `ESTADO-1-12.md`, artículo y repositorio listo |

## Rondas de feedback

### Ronda 1: médicos y pacientes que faltaron (12 al 17 de noviembre)

- **Médicos (meta: 5).** Reciben dos PDF de ejemplo y su propio enlace de consultorio. Llenan el [formulario para médicos](docs/feedback/formulario-medicos.md). A 2 o 3 se les pide una llamada de 15 minutos para revisar la ficha juntos.
- **Pacientes (meta: 15).** Formulario de pacientes con la pregunta de facilidad con el teléfono agregada. Para adultos mayores o personas que usan poco el teléfono: sesiones en persona o por videollamada, sin ayudarles, anotando dónde dudan.
- **Preguntas clave:** ¿el médico entiende por qué viene el paciente en menos de un minuto? ¿Qué le sobra y qué le falta? ¿La pediría a sus pacientes? ¿Las personas de 60 años o más y con menos estudios terminan la ficha y prefieren la voz?
- **Datos:** inventados, siempre. Las respuestas se analizan con el mismo método que la etapa anterior.

### Ronda 2: el flujo completo (25 al 29 de noviembre)

- **Quiénes:** los mismos médicos de la ronda 1 y al menos 2 pacientes ficticios por médico (personas que llenan una ficha inventada con el enlace de ese consultorio).
- **Qué se prueba:** el flujo de punta a punta. El paciente entra por el enlace del consultorio, llena la ficha y se la envía por WhatsApp al médico; el médico la lee y responde 5 preguntas cortas (tiempo de lectura, utilidad, qué faltó, si cambiaría algo de su consulta y si la usaría).
- **Meta:** que 4 de 5 médicos lean la ficha en un minuto o menos y digan que la pedirían; recomendación de pacientes de 8 o más; y que ningún paciente diga que fue "doble trabajo".

## Distribución de la carga

Estimación con unas 20 horas por semana. Si se suma otra persona al equipo, se le asignan el conteo anónimo (8) y la letra grande (7), y Cathy se queda con el enlace del consultorio y el feedback.

| Área | Responsable | Semana 1 | Semana 2 | Semana 3 | Semana 4 |
| --- | --- | --- | --- | --- | --- |
| Desarrollo y pruebas | Cathy | 12 h | 8 h | 12 h | 6 h |
| Feedback (conseguir participantes, sesiones, análisis) | Cathy | 5 h | 9 h | 3 h | 8 h |
| Documentación, ESTADO y artículo | Cathy | 3 h | 3 h | 5 h | 6 h |
| Revisión clínica de la ficha y del aviso de alarma | Médico 1 o Paciente 2 (con formación médica), como asesor | 1 h | 1 h | — | 1 h |
| Revisión del avance | Jefe del Innovation Lab | Revisión del SPEC | Resultados de la ronda 1 | — | Reunión de cierre |

## Riesgos

| Riesgo | Plan |
| --- | --- |
| Otra vez no responden médicos | Empezar a buscarlos la semana 1; pedir llamadas cortas en vez de formularios; ofrecer su enlace de consultorio como algo útil para ellos |
| No llegan personas de 60 años o más ni con menos estudios | Pedir ayuda a familiares de participantes y hacer sesiones acompañadas; si no se llega a la meta, decirlo en los resultados |
| Costo de la IA con más usuarios | Límite de gasto y de fichas por persona desde la semana 1 |
| El enlace del consultorio expone el WhatsApp del médico | Es un dato que el médico decide compartir; se le explica antes y puede usar el número de su clínica |
| Poco tiempo para todo | El orden de la tabla es la prioridad: si falta tiempo, se pasan a la siguiente etapa los puntos 6, 7 y 9 |

## Cómo se mide el éxito

| Meta | Cómo se mide |
| --- | --- |
| 5 médicos evalúan la ficha | Respuestas del formulario para médicos y notas de llamadas |
| 15 pacientes nuevos con los perfiles que faltaron | Formulario de pacientes (edad, estudios, dónde vive) |
| La ficha llega sola | Ronda 2: fichas recibidas por WhatsApp a través del enlace del consultorio |
| Lista para pacientes reales | Consentimiento, límites de gasto y conteo anónimo publicados y probados en teléfono |
| Recomendación de 8 o más | Promedio de la pregunta 0 a 10 en las dos rondas |
