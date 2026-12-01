# Resultados de la ronda 1 (etapa 3)

Resultados del issue #3 al 30 de noviembre de 2026 (parciales: la ronda sigue abierta hasta el 3 de diciembre; los finales van en el `ESTADO-9-12.md`). Los CSV no se suben al repositorio; los contactos que dejaron las personas se guardan aparte.

## Enfermería y médicos

[Formulario de enfermería](formulario-enfermeria.md) y [formulario para médicos](formulario-medicos.md). Meta: al menos 8 personas de enfermería o encargadas de preconsulta y 2 o 3 médicos.

Hasta hoy respondieron **2 personas de enfermería** (una auxiliar y una técnica universitaria, las dos del IGSS) y **1 médico** (pediatría, IGSS, Ciudad de Guatemala). Es mucho menos que la meta, así que lo de abajo son pistas, no conclusiones.

| Dato | Enfermera 1 (auxiliar) | Enfermera 2 (técnica) | Médico 1 (pediatría) |
| --- | --- | --- | --- |
| Hace la preconsulta | Siempre | A veces | — |
| Pacientes al día | 10 a 20 | Más de 40 | 10 a 20 |
| Duración hoy | Preconsulta de menos de 3 min | Preconsulta de 3 a 5 min | Consulta de 10 a 20 min; más de la mitad es interrogatorio |
| Dónde registra | Sistema electrónico | Sistema electrónico del IGSS | Expediente electrónico |
| La ficha tiene lo que pide / se lee en 1 min (1 a 5) | 5 y 5 | 1 y 1 | 4 y 4 (orden, motivo y antecedentes también 4) |
| ¿Confiaría en la ficha? | Si lo confirma con el paciente | No | Sí, como punto de partida |
| Minutos que ahorraría | 1 a 2 | 1 a 2 | 5 o más |
| Dónde llenarla / cómo recibirla | En casa / impresa | "No sería útil" / en el sistema | PDF por WhatsApp; se la pediría a sus pacientes |
| Le sobra / le falta | Nada / nada | Antecedentes / "datos sólidos" | Nada / una versión por especialidad |
| Última menstruación | A toda mujer en edad fértil | No la pregunta | — |
| Recomendación | 5 (escala del formulario de 1 a 5; revisar) | 3 (ídem) | 7 de 10 |

**Lo que coincide:** la preconsulta de enfermería en el IGSS es corta, registra sobre todo datos generales, motivo, signos vitales, peso y talla, y va a un sistema propio; ahí la ficha ahorraría 1 a 2 minutos. El médico, en cambio, dice que más de la mitad de su consulta es interrogatorio y que ahorraría 5 minutos o más. Necesitarían ayuda para llenarla: adultos mayores, personas que leen poco, que hablan un idioma maya o sin teléfono inteligente. La condición del médico para usarla es la privacidad.

**Lectura:** el valor parece estar más en la consulta médica que en la preconsulta de enfermería del IGSS, lo que apoya probar primero con clínicas privadas y médicos independientes (issue #4). Sobre la última menstruación (decisión 18) las dos enfermeras responden distinto: se mantiene la decisión y se vuelve a preguntar en las sesiones.

## Pacientes: 18 respuestas (4 nuevas desde el 2 de noviembre)

| Dato | Resultado |
| --- | --- |
| Perfil | 18 a 29: 7 · 30 a 44: 8 · 45 a 59: 3 · **60 o más: 0**. Todas con estudios universitarios o técnicos; 16 en la Ciudad de Guatemala |
| Recomendación (0 a 10) | Promedio 7.7, mediana 8, NPS +11 (antes 0) |
| Se la mandaría a su médico | 14 de 18 (Wilson 95 %: 55 % a 91 %) |
| Lo más lento | El relato: 9 de 18 (respuestas anteriores al relato opcional del 17 de noviembre) |
| Lo que más ayudó | Mapa del cuerpo 12 · Grabar con la voz 10 · Escala del 1 al 10: 9 |
| Desconfianza más repetida | No saber quién ve sus datos |
| Si fuera de pago | Que la pague la clínica o el seguro: 12 · No la usaría: 3 · Solo gratis: 2 · Pagaría poco: 1 |

Pedidos nuevos: elegir la parte exacta de la cabeza en el mapa; avisos de privacidad y de "no da diagnósticos" más visibles para personas mayores; récord médico y recordatorios de medicamentos; horarios y ubicaciones de clínicas.

## Sesiones observadas

[Guía de sesión observada](guia-sesion-observada.md). Meta: 8 a 10 sesiones con personas de 60 años o más y sin estudios universitarios.

| Código | Edad | Estudios | Terminó | Minutos | Voz, texto o toques | Escuchó preguntas | Sin relato | SUS |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| S1 | | | | | | | | |

| Resumen | Resultado |
| --- | --- |
| Terminaron solas | (completar) de (completar) |
| Terminaron en modo asistido | (completar) |
| No terminaron | (completar) |
| Minutos (mediana) | (completar) |
| SUS promedio (`node scripts/calcular-sus.mjs archivo.csv`) | (completar) |

## Cambios que pidió enfermería

Lo que enfermería pidió quitar, agregar o reordenar en la ficha y el PDF, y qué se hizo.

| Pedido | Quién lo pidió | Cambio | Estado |
| --- | --- | --- | --- |
| Avisos de privacidad y de "no es un médico" más visibles | Paciente nueva; desconfianza repetida en el formulario | Aviso de tres puntos en la primera pantalla (decisión 20) | Hecho |
| Elegir la parte de la cabeza | Paciente nueva | Partes de la cabeza en el mapa (decisión 20) | Hecho |
| Versión por especialidad (pediatría) | Médico 1 | Preguntas de vacunas, peso y alimentación si el paciente es niño | Esperar a otro pediatra |
| Resumen corto para enfermería | Enfermera 1 (impresa) | Resumen arriba del PDF | Esperar: las dos enfermeras no coinciden |
| Récord médico y recordatorios | Paciente nueva | — | No por ahora: necesita cuentas y base de datos (decisión 5) |
| Conectar con el sistema del IGSS | Enfermera 2 | — | No: requiere un acuerdo institucional |
| Horarios y ubicaciones de clínicas | Paciente nueva | — | No: fuera del alcance; `/emergencia` ya abre el mapa |

## Qué se puede concluir

(Completar con cuidado: con 8 a 10 sesiones se encuentran problemas de uso, pero no se puede afirmar que la app funcione para toda la población.)
