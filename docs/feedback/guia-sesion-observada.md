# Guía de sesión observada (etapa 3, issue #3)

Sesiones de 20 a 30 minutos con personas de **60 años o más** y personas **sin estudios universitarios**, para ver si logran terminar la ficha solas o en modo asistido. Siempre con **casos inventados**: nadie cuenta su salud real.

**Meta:** de 8 a 10 sesiones antes del 3 de diciembre de 2026, por ejemplo 5 de 60 años o más y 5 sin estudios universitarios. Quien cumpla los dos criterios cuenta en los dos grupos.

## Antes de la sesión

1. Confirma día, hora y lugar (en persona de preferencia; si es por videollamada, que la persona comparta la pantalla del teléfono).
2. Pide que use **su propio teléfono**, con batería e internet. Anota el modelo aproximado (por ejemplo, Android de gama baja).
3. Prepara el enlace de la app. Si la sesión es en un servicio de salud, usa el enlace o el QR del servicio (`/servicio`).
4. Lleva impresa la tarjeta del caso inventado y la hoja de observación (abajo), o ten abierta esta guía.
5. Ten un cronómetro (el del teléfono sirve).

## Al empezar: guion de consentimiento

Léelo tal cual:

> "Gracias por ayudarnos. Estamos probando una aplicación que ayuda a preparar la consulta médica. No le vamos a evaluar a usted, sino a la aplicación: si algo no se entiende, es culpa de la aplicación. Va a usar un caso inventado, no su salud real. No vamos a anotar su nombre. Puede parar cuando quiera. ¿Está de acuerdo en participar?"

Anota solo: código del participante (S1, S2…), grupo de edad, nivel de estudios y si acepta.

## Durante la sesión

1. Dale la tarjeta del caso inventado (elige uno al azar):
   - **Caso A:** "Desde hace 3 días le duele la cabeza por las tardes. Toma un medicamento para la presión. Es alérgica a la penicilina."
   - **Caso B:** "Desde hace 2 días tiene dolor de estómago, arriba a la derecha, y le dieron ganas de vomitar dos veces. Tiene diabetes."
   - **Caso C (control):** "Vuelve a control por la presión. Se siente mejor, pero a veces se le olvida tomar la pastilla."
2. Di: **"Use la aplicación para preparar la ficha de este caso, como si fuera a ir al médico. Hable en voz alta: dígame lo que piensa mientras la usa."**
3. Inicia el cronómetro cuando toque el enlace.
4. **No le ayudes.** Si se traba más de 1 minuto o pide ayuda, ofrécele el **modo asistido**: tú o un familiar llenan con la persona, eligiendo "Personal de enfermería (modo asistido)" o "Un familiar o acompañante" en "¿Quién llena esta ficha?". Anota en qué momento pasó.
5. Detén el cronómetro cuando vea "¡Tu ficha está lista!" o cuando la persona se rinda.

## Hoja de observación

Una por participante. No anotes nombres.

| Dato | Respuesta |
| --- | --- |
| Código | S… |
| Grupo de edad | 18–29 · 30–44 · 45–59 · 60 o más |
| Estudios | Ninguno o primaria incompleta · Primaria · Básicos · Diversificado · Técnico · Universidad o más |
| Teléfono | Android · iPhone · Gama baja / media / alta · ¿Letra grande activada? |
| Caso | A · B · C |
| ¿Terminó la ficha? | Sí, sola · Sí, en modo asistido · No |
| Minutos hasta terminar (o rendirse) | |
| ¿Cómo respondió? | Voz · Texto · Botones (toques) · Mezcla |
| ¿Usó "Escuchar la pregunta"? | Sí · No |
| ¿Contó el relato o continuó sin relato? | Relato · Sin relato |
| ¿Entendió el aviso de consentimiento? | Sí · Dudó · No lo leyó |
| Dónde dudó o se equivocó (pantalla y qué pasó) | |
| Qué dijo en voz alta que valga citar | |
| Momento en que pidió ayuda, si pasó | |

## Al terminar

1. Pasa el **SUS en español** (10 preguntas, de 1 "totalmente en desacuerdo" a 5 "totalmente de acuerdo"). Usa la redacción de la versión validada en español: [Sevilla-Gonzalez y colegas, 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7773510), anexo 2 ("Spanish version of the System Usability Scale"). No uses una traducción propia: el puntaje solo se puede comparar si se usa la versión validada. Si la persona no lee bien, léele cada pregunta y anota su respuesta.
2. Tres preguntas abiertas:
   - "¿Qué fue lo más difícil?"
   - "¿Le pediría ayuda a alguien para llenarla? ¿A quién?"
   - "¿La usaría antes de su próxima consulta? ¿Por qué?"
3. Agradece. No se dan diagnósticos ni consejos médicos, aunque la persona pregunte.

## Cómo se calcula el SUS

Para cada persona, con las respuestas del 1 al 5:
- Preguntas impares (1, 3, 5, 7, 9): respuesta − 1.
- Preguntas pares (2, 4, 6, 8, 10): 5 − respuesta.
- Suma todo y multiplica por 2.5. El resultado va de 0 a 100.

Según el artículo de la versión en español, de 68 a 84 es usabilidad buena y más de 85, excelente. El script [`scripts/calcular-sus.mjs`](../../scripts/calcular-sus.mjs) lo calcula a partir del CSV.

## Dónde se anotan los resultados

En [`resultados-ronda-1.md`](resultados-ronda-1.md), con los códigos S1, S2… Las hojas de observación en papel se guardan fuera del repositorio.
