# SPEC: PreConsulta, etapa 3 (4 de noviembre al 9 de diciembre de 2026)

Fork de [CatherineBatres/preconsulta](https://github.com/CatherineBatres/preconsulta). La etapa anterior terminó con la app publicada y 14 respuestas de pacientes ([ESTADO-2-11](ESTADO-2-11.md), [resultados](docs/feedback/resultados.md)). Con tan pocas respuestas no se puede decidir si la app es válida, así que esta etapa cambia a quién se le pregunta y cómo.

Versión revisada el 3 de noviembre de 2026, después de la reunión con el jefe del Innovation Lab: el feedback se dirige a **enfermería**, que es quien llena la ficha en la preconsulta, y a los pacientes que faltaron. Se suma una [auditoría de usabilidad y seguridad](docs/auditoria.md) y un camino hacia un trabajo científico.

Actualizado el 17 de noviembre de 2026: la entrega final pasa al **9 de diciembre** y el trabajo se ordena en tres issues: [#1](https://github.com/innovationlabug/preconsulta/issues/1) (SPEC único, enlace o QR del servicio y "¿Quién llena esta ficha?"), [#2](https://github.com/innovationlabug/preconsulta/issues/2) (letra grande, preguntas en audio, relato opcional y consentimiento) y [#3](https://github.com/innovationlabug/preconsulta/issues/3) (validación con enfermería y sesiones observadas). Este es el único SPEC del repositorio.

## Objetivo

Comprobar, con enfermería y con pacientes de distintos perfiles, si PreConsulta le ahorra trabajo a quien hace la preconsulta y si el paciente puede llenarla sin "doble trabajo", con medidas que se puedan comparar con otros estudios.

**Al 9 de diciembre:**
1. Al menos **8 personas de enfermería** (auxiliares y profesionales) y **2 o 3 médicos** evaluaron la ficha (hoy: 0).
2. **10 pacientes en sesiones observadas** en la ronda 1 (5 de 60 años o más y 5 sin estudios universitarios) y **20 pacientes** en la ronda 2 con el SUS en español.
3. Las **barreras de la auditoría** están corregidas: el tutorial funciona con letra grande, la escala y el mapa tienen botones de 44 px y el contraste cumple WCAG AA.
4. La app está **lista para pacientes reales**: consentimiento, límite de uso de la IA, cabeceras de seguridad y conteo anónimo de fichas empezadas y terminadas.
5. El **protocolo del estudio de factibilidad** está listo para presentarlo a un comité de ética.

## Qué no se hará en esta etapa

- Cuentas de usuario ni base de datos con fichas: el historial sigue en el teléfono ([decisión 5](docs/decisiones.md)).
- Diagnósticos, consejos para aliviar síntomas ni fotos del cuerpo.
- La API de WhatsApp Business.
- El piloto con pacientes reales: se prepara el protocolo; el piloto empieza solo con la aprobación del comité de ética.

## Qué se construye

| # | Cambio | Por qué (de dónde sale) | Issue y estado |
| --- | --- | --- | --- |
| 1 | **Barreras de letra grande:** el tutorial hace scroll por dentro y deja los botones fijos abajo; la escala del 1 al 10 en dos filas; zonas del mapa del cuerpo de al menos 44 px; contraste de la barra de pasos | [Auditoría de usabilidad](docs/auditoria.md): con letra al 130% en un teléfono de 360 px, el botón "Siguiente" del tutorial queda tapado | #2 · hecho (17 nov) |
| 2 | **Límite de uso de la IA:** fichas por IP, revisar el origen de la petición y tope de gasto en Google Cloud | [Auditoría técnica](docs/auditoria.md): la ruta acepta llamadas de cualquier sitio sin límite | #2 · hecho: límite por IP y revisión del origen; falta el tope de gasto en Google Cloud |
| 3 | **Consentimiento** antes de enviar el relato a la IA, y una pantalla que diga qué se envía, a quién y qué no se guarda | Desconfían de los datos personales (10 de 14) y de no saber quién los ve (9 de 14) | #2 · hecho (17 nov) |
| 4 | **Cabeceras de seguridad** y nombre del PDF con la fecha en vez del nombre del paciente | Auditoría técnica | #2 · hecho el nombre del PDF; cabeceras de seguridad pendientes |
| 5 | **Modo asistido:** enfermería o un familiar llena la ficha con el paciente, y el PDF dice quién la llenó | Preconsulta a cargo de enfermería; comentario sobre adultos mayores | #1 · hecho (17 nov) |
| 6 | **Escuchar las preguntas:** un botón que lee cada pregunta en voz alta | Hay que leer unas 1,100 a 1,300 palabras antes de la ficha | #2 · hecho (17 nov) |
| 7 | **QR de la sala de espera o enlace del servicio** que ya dice a quién va la ficha, sin base de datos | "Que le llegue a mi médico"; "la gracia es automatizar" | #1 · hecho (17 nov): página `/servicio` |
| 8 | **Conteo anónimo:** fichas empezadas y terminadas, voz o texto, minutos y si fue asistida, sin guardar contenido | Medir H2 y H3 | Pendiente |
| 9 | **Relato opcional** cuando el motivo, el mapa y la escala ya dicen lo principal | Lo más lento para 8 de 14 | #2 · hecho (17 nov) |
| 10 | **Correcciones pequeñas:** dibujo de la espalda, primera pantalla del tutorial y texto del aviso de alarma revisado con enfermería o un médico | Respuestas abiertas de pacientes | Hecho el dibujo de la espalda; aviso de alarma pendiente de revisión con enfermería |
| 11 | **Protocolo del estudio de factibilidad** para un comité de ética | Ver el [documento de evidencia](#trabajo-científico) | #3 · 2 al 9 de diciembre |

Cada cambio lleva sus pruebas (unitarias y de punta a punta con la IA simulada), su decisión en `docs/decisiones.md`, una corrida de la [auditoría](tests/auditoria/auditoria.mjs) y una prueba en teléfono real con Gemini antes de darlo por terminado.

## Plan

| Tramo | Fechas | Construir | Feedback | Entregable |
| --- | --- | --- | --- | --- |
| 1 | 4 al 16 de nov | Auditoría, formulario de enfermería, SPEC revisado | Primeros contactos (Facultad de Ciencias de la Salud) | Etapa 3 en el repositorio |
| 2 | 17 al 22 de nov | Issues #1 y #2 (cambios 1 a 7 y 9) | Conseguir participantes: 8 de enfermería y 8 a 10 pacientes según los perfiles; pasar el [formulario de enfermería](docs/feedback/formulario-enfermeria.md) a Google Forms | App publicada con los cambios; auditoría sin barreras |
| 3 | 23 de nov al 1 de dic | Ajustes pequeños que salgan de las sesiones | **Ronda 1** (issue #3): formulario de enfermería y sesiones observadas con la [guía](docs/feedback/guia-sesion-observada.md) | [`resultados-ronda-1.md`](docs/feedback/resultados-ronda-1.md) |
| 4 | 2 al 5 de dic | Cambios a la ficha y al PDF que pidió enfermería | **Ronda 2**: flujo completo en sala de espera con el QR | Resultados de la ronda 2 |
| 5 | 6 al 9 de dic | Protocolo del estudio | — | `ESTADO-9-12.md`, protocolo, artículo y repositorio listo |

## Rondas de feedback

### Ronda 1: enfermería y los pacientes que faltaron (23 de noviembre al 1 de diciembre)

- **Enfermería (meta: 8).** Reciben dos PDF de ejemplo y el enlace de la app. Llenan el [formulario de enfermería](docs/feedback/formulario-enfermeria.md). A 3 se les pide una llamada de 15 minutos para comparar la ficha con lo que anotan en su preconsulta.
- **Médicos (meta: 2 o 3).** Revisan la misma ficha con el [formulario para médicos](docs/feedback/formulario-medicos.md), solo para la utilidad clínica.
- **Pacientes (meta: 8 a 10).** Sesiones observadas, en persona o por videollamada: 5 de 60 años o más y 5 sin estudios universitarios. No se les ayuda; se anota dónde dudan, cuánto tardan, si usan voz o texto y si piden ayuda. Al final, el SUS en español.
- **Preguntas clave:** ¿la ficha le ahorra tiempo a enfermería? ¿Qué datos tiene que volver a preguntar? ¿Las personas de 60 años o más y con menos estudios terminan la ficha, y con qué ayuda?
- **Datos:** inventados, siempre.

### Ronda 2: el flujo completo en la sala de espera (2 al 5 de diciembre)

- **Dónde:** un servicio (centro de salud o clínica) que acepte la prueba, con casos inventados.
- **Quiénes:** al menos 20 personas que llenan una ficha inventada en la sala de espera con el QR o el enlace del servicio, y el personal de enfermería que la recibe.
- **Qué se mide:** SUS en español, cuántos terminan, cuántos necesitan ayuda, minutos de preconsulta con cronómetro con y sin la ficha, y qué datos tuvo que volver a preguntar enfermería.
- **Meta:** SUS de 68 o más (usabilidad buena), 8 de cada 10 terminan la ficha y enfermería dice que le ahorra tiempo.

## Trabajo científico

El trabajo publicable más realista es un **estudio de factibilidad**: no promete probar que la app mejora la salud, pero mide con instrumentos aceptados si es usable, si la ficha concuerda con lo que anota enfermería y si ahorra tiempo de preconsulta.

- **Diseño:** un solo grupo en 1 o 2 servicios, con días con y sin PreConsulta.
- **Muestra:** 30 pacientes con PreConsulta y 30 sin ella (las reglas para pilotos piden al menos 12 por grupo y 30 es común), más 5 a 8 personas de enfermería, con cuotas por edad y escolaridad.
- **Medidas:** SUS en español (Sevilla-Gonzalez y colegas, 2020), completitud de la historia con una lista de 12 a 15 puntos, concordancia con el registro de enfermería, minutos de preconsulta y cuántos terminan.
- **Ética:** comité de ética, consentimiento informado, datos anonimizados y llave de la IA en la capa de pago.
- **Reporte:** guía CONSORT para estudios piloto y de factibilidad (Eldridge y colegas, BMJ, 2016) y protocolo registrado antes de empezar.

Detalle y fuentes en el documento de evidencia, auditoría y camino científico compartido con el jefe del Innovation Lab, y en [hipótesis](docs/hipotesis.md).

## Distribución de la carga

Estimación con unas 18 a 20 horas por semana. Si se suma otra persona al equipo, se le asignan el conteo anónimo (8) y escuchar las preguntas (6), y Cathy se queda con el feedback, el modo asistido y el protocolo.

| Área | Responsable | 17 al 22 nov | 23 nov al 1 dic | 2 al 5 dic | 6 al 9 dic |
| --- | --- | --- | --- | --- | --- |
| Desarrollo, pruebas y auditoría | Cathy | 10 h | 4 h | 8 h | 2 h |
| Feedback (conseguir participantes, sesiones, análisis) | Cathy | 6 h | 14 h | 8 h | 2 h |
| Protocolo del estudio | Cathy | — | — | 2 h | 6 h |
| Documentación, ESTADO y artículo | Cathy | 2 h | 2 h | 2 h | 8 h |
| Revisión clínica de la ficha y del aviso de alarma | Una persona de enfermería y el Médico 1, como asesores | — | 1 h | 1 h | 1 h |
| Revisión del avance | Jefe del Innovation Lab | Issues #1 y #2 | Resultados de la ronda 1 | Borrador del protocolo | Reunión de cierre |

## Riesgos

| Riesgo | Plan |
| --- | --- |
| No se consigue personal de enfermería | Empezar ya por varios canales (centros de salud, hospitales, escuelas de enfermería, contactos de la universidad); pedir llamadas cortas en vez de formularios |
| No llegan personas de 60 años o más ni con menos estudios | Sesiones acompañadas con familiares de participantes; si no se llega a la meta, decirlo en los resultados |
| Ningún servicio acepta la ronda 2 | Hacerla en la universidad con personal de enfermería que haga el papel de preconsulta |
| El comité de ética tarda | El protocolo se presenta el 9 de diciembre; el piloto con pacientes reales queda para enero |
| Costo de la IA con más usuarios | Límite por IP desde el 17 de noviembre; falta el tope de gasto en Google Cloud |
| Poco tiempo para todo | El orden de la tabla es la prioridad: si falta tiempo, se pasan a la siguiente etapa los puntos 9 y 10 |

## Cómo se mide el éxito

| Meta | Cómo se mide |
| --- | --- |
| 8 de enfermería y 2 o 3 médicos evalúan la ficha | Respuestas de los formularios y notas de llamadas |
| 8 a 10 pacientes de los perfiles que faltaron en la ronda 1 | Notas de las sesiones observadas |
| SUS de 68 o más en la ronda 2 | SUS en español, 20 pacientes o más |
| Sin barreras de usabilidad | `tests/auditoria/auditoria.mjs` sin barreras ni fallas graves de axe |
| Lista para pacientes reales | Consentimiento y límite de uso (hechos); cabeceras, conteo anónimo y capa de pago de Gemini (pendientes) |
| Protocolo listo | Documento del protocolo en `docs/` |
