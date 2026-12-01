# Decisiones

Registro de las decisiones del proyecto: qué se decidió, por qué y qué se descartó. Las más recientes van primero.

## 20. Aviso de privacidad más visible y partes de la cabeza en el mapa (30 de noviembre de 2026)

**Contexto.** En el formulario de pacientes, la desconfianza que más se repite es no saber quién ve los datos, y el médico que respondió puso la privacidad como condición para usar la app. Una paciente pidió que el aviso de que la app no da diagnósticos y de quién maneja la información se vea más, porque las personas mayores pueden no notarlo. Otra pensó que podía elegir la parte exacta de la cabeza que le dolía ([resultados de la ronda 1](feedback/resultados-ronda-1.md)).

**Decisión.**
- La primera pantalla cambia el aviso pequeño por uno de tres puntos, con letra de tamaño normal: no es un médico ni da diagnósticos; la ficha la ve la persona y a quien la envíe, y no se guarda en ningún servidor; el nombre y el teléfono no salen del celular, y lo que cuenta pasa por la IA de Google solo para ordenarlo.
- Al tocar la cabeza en el mapa se abre una lista: toda la cabeza, frente de la cabeza, sienes, arriba de la cabeza, ojos, oídos, nariz o pómulos, boca o dientes y mandíbula (de espalda: parte de atrás de la cabeza y nuca). La lista de zonas con botones grandes también las muestra. Las partes están en `lib/zonas.js`; ninguna activa las preguntas de menstruación (por eso "nariz o pómulos" y no "senos de la cara").

## 19. Botón de emergencia con números de ambulancia y el hospital más cercano (30 de noviembre de 2026)

**Contexto.** Varias personas pidieron que, desde la primera pantalla, se pueda elegir entre una emergencia y una consulta normal, y que en una emergencia la app muestre a quién llamar y cómo llegar rápido a un hospital. Antes solo había una frase ("si tienes una emergencia, busca atención médica") y el aviso de alarma de la IA, que aparece después de contar el relato.

**Decisión.**
- Página `/emergencia`, sin tutorial ni consentimiento, con botones para llamar al 122 (Bomberos Voluntarios), 123 (Bomberos Municipales), 125 (Cruz Roja) y 110 (PNC), las señales para buscar ayuda ya y dos botones que abren Google Maps o Waze buscando "hospital" cerca de donde está la persona.
- Se llega desde un botón rojo "Es una emergencia" en la primera pantalla, un botón "Emergencia" en el encabezado (visible en todos los pasos) y un enlace dentro del tutorial. El aviso de alarma de la IA ahora trae también los botones para llamar y los del mapa.
- Los enlaces de mapa no usan ninguna llave ni API de pago y la ubicación no pasa por PreConsulta: solo la usa la app de mapas del teléfono ([Google Maps URLs](https://developers.google.com/maps/documentation/urls/get-started), [Waze deep links](https://developers.google.com/waze/api)).

**Descartado.** Mostrar la lista de hospitales cercanos dentro de la app: necesitaría la ubicación de la persona en nuestro servidor y una API de pago (Google Places).

**Pendiente.** Los números salen de [Bomberos Voluntarios](https://bomberosvoluntarios.org.gt/en-history) y de [La Hora (2023)](https://lahora.gt/lh-bienestar/maldana/2023/12/19/numero-de-emergencia-en-guatemala-estos-son-los-telefonos-que-debe-conocer/); conviene confirmarlos con el personal de salud (issue #3) y revisarlos cada cierto tiempo en `lib/emergencia.js`. La lista de señales también se valida con enfermería.

## 18. Menstruación y embarazo solo cuando aplica, "Preguntas para el médico" siempre y "No se preguntó" (19 de noviembre de 2026)

**Contexto.** En una prueba, una usuaria sintió invasivo que la app preguntara la última menstruación y si podría estar embarazada por un malestar que no tenía relación. Además, su ficha mostró "No referido" en Hábitos y en Preguntas para el médico, y lo leyó como si no hubiera contestado: en realidad nunca se le preguntaron. La causa es la misma: la app hace como máximo 3 rondas de 5 preguntas (15) y una ficha de mujer tiene 19 campos que se pueden preguntar; menstruación y embarazos iban antes que Hábitos y Dudas, y les quitaban el lugar.

**Decisión.**
- Menstruación y embarazos se preguntan solo a mujeres de 12 a 55 años cuyo motivo lo amerita: dolor de abdomen o pelvis, náuseas o vómitos, mareo o desmayo, sangrado o flujo vaginal, molestias al orinar, senos, atraso o sospecha de embarazo. Lo decide el código (`ginecoRelevante` en `lib/ficha.js`) con el motivo, el lugar del cuerpo, el relato y los síntomas, no solo la IA. Debajo de la pregunta se explica por qué: "algunos medicamentos y estudios no se pueden usar durante el embarazo".
- La sección gineco-obstétrica sigue en la ficha de toda mujer. Si no se preguntó, dice "No se preguntó" y el médico decide si lo pregunta en persona.
- "Preguntas para el médico" siempre se hace: en la última ronda ocupa el último lugar, y si la IA deja de preguntar antes, se hace igual (`filtrarPreguntas` en `lib/preguntas.js`).
- Un dato clínico que nadie preguntó dice "No se preguntó". "Sin respuesta" sigue siendo lo que se preguntó y quedó en blanco, y "No referido" queda solo para los datos generales que la persona dejó vacíos (nombre, edad, contacto).

**Pendiente.** Validar la lista de motivos con el personal de enfermería en las sesiones del issue #3: algunos servicios preguntan la última menstruación a toda mujer en edad fértil antes de recetar.

## 17. Accesibilidad con letra grande, preguntas en voz alta, relato opcional, consentimiento y límite de uso (17 de noviembre de 2026)

**Contexto.** La [auditoría](auditoria.md) del 3 de noviembre mostró que, con la letra del teléfono al 130% en una pantalla de 360 px, la página se salía de la pantalla y el botón "Siguiente" del tutorial quedaba tapado: una persona mayor no podía empezar. Además, 8 de 14 pacientes dijeron que el relato era lo más lento, 10 de 14 desconfían de que pida muchos datos y la ruta de la IA aceptaba llamadas sin límite (issue #2).

**Decisión.**
- El encabezado y la barra de pasos ya no se salen de la pantalla. El tutorial y el consentimiento hacen scroll por dentro, con los botones fijos abajo.
- La escala del 1 al 10 va en dos filas de 5, con botones de al menos 44 px. El mapa del cuerpo es más grande, tiene una lista de zonas con botones grandes y, de espalda, se dibuja con columna y omóplatos para que no parezca el abdomen.
- Se oscurecieron los grises y no queda texto de menos de 14 px.
- Botón **"Escuchar la pregunta"**, con la voz del propio teléfono (no se envía nada a internet).
- Si el paciente ya eligió el motivo y además el lugar o la intensidad, el relato es opcional: el botón dice **"Continuar sin relato"**.
- **Consentimiento** antes del primer envío a la IA: qué se envía, qué nunca sale del teléfono y que la persona decide a quién enviarla. Se recuerda en el teléfono.
- El PDF se nombra con la fecha y la hora, no con el nombre del paciente.
- **Límite de uso** en `/api/ficha`: hasta 60 llamadas por hora por IP (variable `LIMITE_LLAMADAS_POR_HORA`) y rechazo de llamadas desde otras páginas.

**Por qué.** Son las barreras que más frenan a quien más necesita la app, y la protección mínima de la llave antes de las rondas de prueba.

**Qué se descartó.** Un captcha (agrega una barrera justo para adultos mayores) y una base de datos para contar llamadas (por ahora basta la memoria del servidor más el firewall de Vercel y un tope de gasto).

**Cómo se verifica.** `tests/auditoria/auditoria.mjs` termina con 0 barreras y 0 fallas de axe en los tres perfiles, incluida Doña Rosa con letra al 130% en 360 px; pruebas de punta a punta del consentimiento, la voz, el relato opcional y el tutorial con letra grande.

## 16. Enlace y QR del servicio, y "¿Quién llena esta ficha?" (17 de noviembre de 2026)

**Contexto.** La crítica principal de la etapa 2 fue que llenar la ficha y luego buscar a quién enviarla es "doble trabajo". Además, en una preconsulta real suele ayudar enfermería o un familiar, y la app no distinguía quién responde (issue #1).

**Decisión.**
- La página **`/servicio`** genera un enlace y un código QR con el nombre del servicio, el área y su WhatsApp. Esos datos viajan dentro del enlace (`/?para=…&area=…&wa=…`): no hay base de datos.
- Quien abre el enlace ve desde el inicio **"Esta ficha es para: …"**. Al terminar, un botón abre WhatsApp con la ficha lista para ese número. El PDF y el texto dicen "Para: …".
- En la primera pantalla se elige **"¿Quién llena esta ficha?"**: el propio paciente, un familiar o acompañante, o personal de enfermería (modo asistido). Cambia el trato en pantalla, la IA pregunta sobre el paciente en tercera persona y queda escrito en la ficha y el PDF ("Llenada por").

**Por qué.** Quita el paso de buscar el contacto y prepara la ronda en sala de espera con enfermería, sin guardar datos en un servidor.

**Qué se descartó.** Cuentas de servicio con base de datos y la API de WhatsApp Business (más costo, más datos guardados y aprobación de plantillas). El PDF no se puede adjuntar solo con un enlace de WhatsApp, así que el envío directo va como texto y el PDF sigue disponible con "Compartir PDF".

**Cómo se verifica.** Pruebas de punta a punta: el servicio genera su enlace y su QR; con el enlace, una ficha llenada por un familiar muestra el destino y quién la llenó, y el botón abre `wa.me` con el número del servicio.

## 15. Preguntarle primero a enfermería (3 de noviembre de 2026)

**Contexto.** Con 14 respuestas de pacientes y ninguna de médicos no se puede decidir si la app es válida. En la reunión del 3 de noviembre, el jefe del Innovation Lab señaló que la ficha la llena enfermería, no el médico. En los servicios públicos, la preconsulta (recolectar la información del paciente antes de la consulta) la hace sobre todo el personal auxiliar de enfermería.

**Decisión.** La etapa 3 pide feedback primero a enfermería (al menos 8 personas) y a 2 o 3 médicos solo para la utilidad clínica. La ronda 2 se hace en la sala de espera de un servicio, con enfermería recibiendo la ficha. Se agrega el [formulario de enfermería](feedback/formulario-enfermeria.md), una [auditoría de usabilidad y seguridad](auditoria.md) y el SUS en español como medida comparable.

**Por qué.** Si la app ahorra trabajo, se nota primero en la preconsulta. Además, enfermería puede ayudar a llenar la ficha a quien no puede solo, que es justo el grupo que no respondió.

**Qué se descartó.** Seguir juntando respuestas del mismo formulario de pacientes: más respuestas de las mismas personas no cambian lo que se puede concluir.

**Cómo se verifica.** Resultados de la ronda 1 con al menos 8 personas de enfermería, y SUS de 68 o más en la ronda 2.

## 14. Continuar PreConsulta como un fork en innovationlabug (2 de noviembre de 2026)

**Contexto.** Al cerrar la etapa, el jefe pidió iniciar un repositorio nuevo en la organización innovationlabug con el siguiente proyecto y un `SPEC.md` de 4 semanas; si se sigue con el mismo proyecto, como un fork. Los resultados de 14 pacientes confirmaron el problema, pero las hipótesis principales (H1, H3, H4 y el lado del médico de H5) siguen sin comprobarse.

**Decisión.** Seguir con PreConsulta en un fork de este repositorio dentro de innovationlabug. Este repositorio queda como la versión cerrada de la etapa y el fork recibe el trabajo nuevo.

**Por qué.** Lo que falta (médicos, el enlace del consultorio y probar con adultos mayores y personas con menos estudios) se construye sobre la app que ya existe y ya fue probada. Un proyecto nuevo empezaría de cero sin haber comprobado la hipótesis.

**Qué se descartó.** Empezar otro proyecto, y seguir en este mismo repositorio (el jefe pidió que el trabajo nuevo viva en la organización).

**Cómo se verifica.** El fork existe en innovationlabug con su `SPEC.md`, y al final de las 4 semanas hay respuestas de médicos y de los grupos que faltaron.

## 13. Sin fotos de lesiones; solo de medicamentos (26 de octubre de 2026)

**Contexto.** Los médicos de turno pidieron fotos de lesiones (ronchas, heridas, inflamación) y se agregaron en la decisión 10. Al revisarlo se vio un riesgo: la app no puede controlar qué foto sube la persona. Podría ser una zona íntima, la foto de un niño o algo que no tiene que ver, y el PDF viaja por WhatsApp, donde se reenvía con facilidad.

**Decisión.** Se quitan las fotos de lesiones. Se quedan las **fotos de medicamentos** (caja, frasco o receta), con el aviso "No tomes fotos de personas". Siguen sin enviarse a la IA ni guardarse.

**Por qué.** El riesgo de una foto del cuerpo es alto y la app no tiene cómo revisarla. El médico ya tiene el mapa del cuerpo, la descripción ("Cómo es") y la escala; si necesita ver la lesión, se la puede pedir al paciente directamente, por el canal que él controla. La foto de un medicamento tiene poco riesgo y resuelve un problema real: la gente confunde los nombres.

**Qué se descartó.** Revisar las fotos con IA antes de agregarlas: implicaría mandar fotos del cuerpo a un servicio externo, que es justo lo que se quiere evitar.

## 12. Más interactiva: pantallas cortas, mapa del cuerpo y avance (26 de octubre de 2026)

**Contexto.** Con las preguntas nuevas, el paso 1 se volvió una página larga y la entrevista podía sentirse tediosa.

**Decisión.**
- **Paso 1 por pantallas**, una tarjeta a la vez con barra de avance y botones Atrás y Siguiente: tipo de consulta → tus datos → motivo → medidas → tu relato. En control no hay pantalla de motivo. Se puede saltar a cualquier pantalla tocando la barra.
- **Mapa del cuerpo** (de frente y de espalda) en la pantalla del motivo y en la pregunta "¿Dónde?": la persona toca dónde le molesta y eso llena "Dónde" en la ficha. Derecha e izquierda son las del paciente, con un aviso debajo.
- **Avance y ánimo** durante las preguntas: "Tu ficha va 56% completa", que sube al responder, y mensajes cortos ("¡Empecemos!", "Vas muy bien", "Última pregunta de esta parte").
- **Transiciones suaves** entre pantallas y preguntas (se apagan si el teléfono pide menos movimiento) y un cierre "¡Tu ficha está lista!" con una palomita animada y el porcentaje completo.

**Por qué.** Una pantalla a la vez se siente más corta en el teléfono, y ver el avance motiva a terminar. Tocar el cuerpo es más fácil y más preciso que describir con palabras dónde duele.

**Qué se descartó.** Puntos o insignias tipo juego: no van con una ficha médica. Caritas en la escala del dolor: por ahora basta la escala de colores.

## 11. Ficha más completa, como una historia clínica (26 de octubre de 2026)

**Contexto.** Se comparó la ficha de PreConsulta con fichas de historia clínica de referencia (plantilla de consulta general, guía de anamnesis de la Universidad de Salamanca y formato de la Universidad Tecnológica de Pereira). Solo se tomó lo que el paciente puede contestar en casa: el examen físico, el diagnóstico y el tratamiento son del médico.

**Decisión.**
- Historia de la enfermedad: "Dónde" (localización) y "A qué lo atribuye", la opinión del paciente.
- **Escala del 1 al 10 con botones** para la intensidad: en "¿Por qué consultas hoy?" y en la pregunta de intensidad. Se llena como las estrellas de una calificación, de verde (leve) a rojo (muy fuerte). En control, otra escala: "Comparado con tu consulta anterior, te sientes: Mucho peor… Mucho mejor".
- "¿Te mediste algo en casa?" (opcional): temperatura, presión, glucosa y peso. Se escriben tal cual en la ficha y nunca se preguntan.
- Antecedentes gineco-obstétricos (última menstruación, posible embarazo, embarazos y método anticonceptivo), **solo si el sexo es femenino y la edad es de 10 años o más**, con botón "Prefiero no decir".
- Hábitos con botones (fumo, fumaba antes, tomo alcohol, ejercicio, duermo poco) y la IA pide cantidades.
- "Contactos, viajes y animales": viajes recientes, contacto con animales o picaduras, solo si hay fiebre, diarrea, vómitos, tos o algo en la piel.
- Transfusiones, dentro de cirugías y hospitalizaciones.
- Municipio donde vive (opcional). Igual que el nombre y el contacto, no se envía a la IA.

**Por qué.** Son preguntas que están en todas las fichas profesionales y que el paciente sabe contestar. Para que la entrevista no se alargue, las nuevas solo aparecen cuando aplican, se responden con un toque cuando se puede y lo que se elige con un toque ya no se vuelve a preguntar.

**Qué se descartó por ahora.** Vacunas, una revisión rápida por sistemas y la opción de llenar la ficha para otra persona (un niño o un adulto mayor, con sus propias preguntas). Quedan como trabajo futuro. Estado civil y fecha de nacimiento no aportan a una preconsulta.

## 10. Fotos solo dentro del PDF (26 de octubre de 2026)

> Actualizada por la [decisión 13](#13-sin-fotos-de-lesiones-solo-de-medicamentos-26-de-octubre-de-2026): las fotos de lesiones se quitaron; quedan las de medicamentos.

**Contexto.** Unos tres médicos de turno revisaron la app (por medio del Paciente 2) y pidieron poder agregar fotos: de una lesión (roncha, herida, inflamación) para ver qué tipo es, y de los medicamentos, porque la gente confunde sus nombres.

**Decisión.**
- En el paso 1, "Fotos de lo que te molesta"; en las preguntas de medicamentos o de lo que ha tomado, "Fotos de tus medicamentos". Hasta 3 de cada tipo.
- El teléfono achica cada foto (máximo 1280 px, JPEG) para que el PDF pese poco y se pueda mandar por WhatsApp.
- Las fotos aparecen en la ficha y en el PDF, en una sección "Fotos adjuntas por el paciente". El mensaje de texto avisa cuántas hay en el PDF.
- **No se envían a la IA ni se guardan** en el teléfono. Al empezar una ficha nueva se borran.
- Un aviso pide no incluir la cara.

**Por qué.** Una foto del cuerpo es información de salud muy sensible, y que la IA la interprete sería acercarse a un diagnóstico, que la app no hace. Al médico sí le sirve verla, y el PDF es lo que él recibe.

**Qué se descartó.** Que la IA lea la caja del medicamento para llenar nombre y dosis: puede servir, pero las etiquetas de farmacia a veces traen el nombre del paciente; queda para después. Guardar las fotos en el historial del teléfono: ocupan mucho espacio y no hacen falta en la siguiente consulta.

## 9. Antecedentes como los pide el médico (23 de octubre de 2026)

**Contexto.** El Médico 1 probó la app y compartió el formulario en papel que usa su consultorio antes de cada cita. Dijo que respondió varias preguntas con "sí" o "no" y que la app no le preguntó cuál; que en medicamentos hace falta saber cada cuánto y desde cuándo; y que las preguntas de antecedentes deben ser más específicas.

**Decisión.**
- Si el paciente responde solo "sí", la app le pide el detalle antes de seguir ("¿A qué eres alérgico y qué te pasa?"). Si vuelve a tocar Siguiente, lo deja pasar, y la ficha dice "Refiere que sí, sin especificar" para que el médico lo pregunte.
- La IA ya no hace preguntas que se contesten solo con sí o no, y da ejemplos en la pregunta.
- Medicamentos con nombre, dosis, cada cuánto, desde cuándo y para qué, uno por línea, con un ejemplo en el cuadro de respuesta.
- Enfermedades frecuentes para marcar con un toque, como en su formulario (presión alta, diabetes, colesterol, asma, tiroides…), además de "Ninguna".
- Antecedentes en su orden: alergias, enfermedades, cirugías y hospitalizaciones, medicamentos.
- Ocupación (opcional) en los datos generales.

**Qué se descartó.** Los datos administrativos de su formulario (seguro médico, póliza, DPI, NIT para factura, quién lo refiere): son trámites del consultorio y datos sensibles que la app no necesita pedir ni enviar a la IA. Las preguntas propias de su especialidad (alergia al contraste yodado, problemas vasculares): PreConsulta es general.

## 8. Sin transcripción en vivo en teléfonos (20 de octubre de 2026)

**Contexto.** En la revisión del 14 de octubre se señaló un riesgo (Issue #2): en Android Chrome y en iPhone Safari, usar el reconocimiento de voz del navegador al mismo tiempo que la grabación puede cortar o silenciar el audio, porque los dos usan el micrófono. Ese audio es lo que la IA usa para armar la ficha.

**Decisión.** En teléfonos la app solo graba: no muestra el texto mientras se habla, y en su lugar dice "Te estamos escuchando". En computadora la transcripción en vivo sigue igual. El paciente puede escuchar su grabación y repetirla en los dos casos.

**Por qué.** Lo importante es que el audio llegue completo a Gemini; el texto en vivo era solo una guía. Casi todos los pacientes van a usar la app desde el teléfono, así que ahí no vale la pena el riesgo.

**Qué se descartó.** Detectar si el audio salió cortado y avisar después (complica la app y el paciente tendría que repetir), y apagar la transcripción en todos lados (en computadora funciona bien).

**Cómo se verifica.** Grabar una consulta de control de 30 segundos desde un teléfono real con Gemini y revisar que la ficha salga completa.

## 7. El motivo de consulta se elige con un toque, antes del relato (19 de octubre de 2026)

**Contexto.** En el feedback, el Paciente 2 (con formación en medicina) explicó que en el relato libre el paciente "divaga": cuenta todo desde el lunes, pero no queda claro qué lo hizo consultar hoy. Si la ficha dice "tos" y el paciente viene por la fiebre, el médico arranca con información equivocada.

**Decisión.**
- En primera vez, antes del relato, la pantalla pregunta "¿Por qué consultas hoy?" con botones (Fiebre, Tos, Dolor de garganta, Dolor de cabeza, Dolor de estómago, Diarrea, Vómitos, Mareo, Otro) y "¿Desde hace cuánto?". La ficha dice, por ejemplo, "Fiebre de 5 días de evolución".
- Ese motivo lo arma la app, no la IA, y ninguna ronda de preguntas lo puede cambiar.
- Las preguntas siguen el orden de un interrogatorio médico: primero el síntoma principal (qué ha tomado para eso, cómo es, qué tan fuerte del 1 al 10 y con su medida propia, qué lo mejora o empeora), después los síntomas asociados y al final los antecedentes.
- Se agregaron tres datos a la ficha: "Cómo es", "Lo que ha tomado para esto" y "Personas cercanas con síntomas parecidos". Si hay diarrea o vómitos, se pregunta cuántas veces y si está tomando líquidos.

**Por qué.** Elegir de una lista evita que el motivo se pierda en el relato, y el relato libre se conserva porque da el contexto general. Es opcional: quien no encuentra su motivo en la lista puede escribirlo en "Otro" o solo contar su historia.

**Qué se descartó.** Quitar el relato libre (el mismo médico dijo que sirve) y una lista larga de síntomas (cansa y no cabe en el teléfono).

## 6. La grabación no se guarda (14 de octubre de 2026)

**Contexto.** El paciente graba su relato y sus respuestas. Mientras habla ve la transcripción en vivo y al detener puede volver a escuchar. Había que decidir si vale la pena guardar la grabación después de enviarla.

**Decisión.** La grabación solo existe en la memoria del navegador mientras el paciente la revisa. Se envía a la IA para armar la ficha y luego se descarta: no se guarda en el teléfono, ni en un servidor, ni en el historial. Lo que queda es el texto de la ficha.

**Por qué.**
- Es lo mismo que hacen ChatGPT y Claude al dictarles: transcriben, muestran el texto y no conservan el audio.
- Un audio con la voz del paciente describiendo su salud es más sensible que el texto, y no aporta nada que la ficha no tenga.
- El médico lee la ficha; nadie necesita volver a escuchar el audio después de la consulta.
- Guardar audios ocuparía mucho espacio en el teléfono (cerca de 1 MB por minuto).

**Descartado.** Guardar el audio junto al historial, o adjuntarlo al PDF. Si en el feedback algún médico pide escuchar al paciente, se reconsidera.

## 5. Historial de consultas en el teléfono, no en una base de datos (14 de octubre de 2026)

**Contexto.** El seguimiento necesita la ficha base (enfermedades, alergias, medicamentos) y las consultas anteriores. Las opciones eran `localStorage`, Firebase o Supabase.

**Decisión.** Se guarda en `localStorage` del navegador: los datos generales, la ficha base y las últimas 10 consultas (fecha, tipo, motivo, evolución y tratamiento). Solo si el paciente presiona **Guardar en este teléfono**, y puede borrarlo cuando quiera.

**Por qué.**
- No requiere cuentas ni contraseñas: la entrada sigue siendo lo más simple posible.
- No hay una base de datos con información de salud que proteger, respaldar o borrar.
- Se construye y prueba en días, no semanas.

**Costo aceptado.** Si el paciente cambia de teléfono o de navegador, o borra los datos del sitio, empieza de cero.

**Se reconsidera si** el feedback muestra que los pacientes necesitan usarla en varios dispositivos o que el médico quiere ver el historial. Entonces Supabase o Firebase, con cuentas y consentimiento explícito.

## 4. Preguntas ligadas a campos de la ficha (13 de octubre de 2026)

La IA debe indicar qué campo completa cada pregunta. Así la app puede seguir preguntando por rondas hasta llenar la ficha, nunca repite una pregunta y distingue "No se preguntó" (nadie lo preguntó; antes decía "No referido", ver decisión 18) de "Sin respuesta" (se preguntó y quedó en blanco).

## 3. Un esquema JSON fijo para la respuesta de la IA (11 de octubre de 2026)

En lugar de pedir un resumen en texto libre, la IA responde con un esquema JSON con los mismos campos siempre. La pantalla, el PDF y el texto para WhatsApp saben dónde va cada dato, y la ficha no cambia de forma de un paciente a otro.

## 2. Un solo proveedor para audio y razonamiento (11 de octubre de 2026)

Gemini entiende el audio directamente, así que no hace falta un servicio aparte de voz a texto. Menos piezas, menos llaves y menos lugares por donde pasan los datos.

## 1. Next.js en Vercel en lugar de Streamlit (8 de octubre de 2026)

El primer prototipo fue en Streamlit (Python). Se cambió al segundo día porque la meta era un enlace público que funcionara bien en teléfonos: las apps gratuitas de Streamlit se duermen cuando nadie las usa y el diseño en móvil se controla poco. Next.js permite tener las pantallas y la ruta de servidor (la única que conoce la llave) en un mismo proyecto, y Vercel publica una versión nueva con cada `git push`.

---

Ver también: [Arquitectura](arquitectura.md) · [Volver al README](../README.es.md)
