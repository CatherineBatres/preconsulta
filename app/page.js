"use client";

import { useEffect, useRef, useState } from "react";
import Grabadora from "./grabadora";
import Fotos from "./fotos";
import { EscalaNumerica, EscalaOpciones } from "./escala";
import MapaDelCuerpo from "./cuerpo";
import Tutorial, { tutorialVisto } from "./tutorial";
import BotonEscuchar from "./escuchar";
import Consentimiento, { consentimientoDado, guardarConsentimiento } from "./consentimiento";
import { Icono, Logo } from "./marca";
import {
  aplicarRespuestas,
  AYUDAS,
  ENFERMEDADES_FRECUENTES,
  ESCALA_EVOLUCION,
  leerIntensidad,
  MEDICIONES,
  OPCIONES_RAPIDAS,
  ponerIntensidad,
  porcentajeCompleto,
  respuestasRapidasPara,
  textoIntensidad,
  textoMediciones,
  esSoloSi,
  REPREGUNTA_GENERAL,
  fechaLegible,
  fichaComoTexto,
  fichaVacia,
  lineaConsultaAnterior,
  MODOS,
  MOTIVOS_FRECUENTES,
  motivoConEvolucion,
  CAMPOS_GINECO,
  POR_QUE_GINECO,
  PREGUNTA_DE_CONTROL,
  SIN_DATO,
  SIN_DATO_PERSONAL,
  RESPUESTAS_RAPIDAS,
  seccionesPara,
  tituloNumerado,
} from "@/lib/ficha";
import { actualizarBase, borrarFichaGuardada, guardarFicha, leerFichaGuardada } from "@/lib/almacen";
import { crearArchivoPdf, precargarPdf } from "@/lib/pdf";
import { leerDestino, nombreDelDestino, QUIEN_LLENA } from "@/lib/destino";
import { MAX_RONDAS } from "@/lib/preguntas";
import { BotonesDeLlamada, BotonesDeMapa } from "./ayuda-urgente";

const PASOS = ["Cuéntanos", "Preguntas", "Tu ficha"];
const DATOS_VACIOS = { nombre: "", edad: "", sexo: "", contacto: "", ocupacion: "", municipio: "" };
const MOTIVO_VACIO = { eleccion: "", otro: "", cantidad: "", unidad: "dias", intensidad: 0 };
// Opciones para marcar con un toque en algunas preguntas; "Ninguna/Ninguno" excluye las demás.
const OPCIONES_POR_CAMPO = { enfermedades: [...ENFERMEDADES_FRECUENTES, "Ninguna"], ...OPCIONES_RAPIDAS };
const NINGUNA = new Set(["Ninguna", "Ninguno"]);

// El paso 1 va por pantallas cortas, una tarjeta a la vez, para que no sea una página larga.
const PANTALLAS_INICIO = {
  primera: [
    ["tipo", "Tipo de consulta"],
    ["datos", "Tus datos"],
    ["motivo", "Motivo"],
    ["medidas", "Medidas"],
    ["relato", "Tu relato"],
  ],
  control: [
    ["tipo", "Tipo de consulta"],
    ["datos", "Tus datos"],
    ["medidas", "Medidas"],
    ["relato", "Tu relato"],
  ],
};

// Mensajes cortos de ánimo durante las preguntas.
const ANIMOS = ["¡Gracias! Esto le sirve mucho a tu médico.", "Vas muy bien.", "Cada respuesta ahorra tiempo en tu consulta."];
function mensajeDeAnimo({ actual, total, ronda }) {
  if (ronda === 1 && actual === 0) return "¡Empecemos! Son preguntas cortas; puedes hablar o escribir.";
  if (actual === total - 1) return ronda >= MAX_RONDAS ? "¡Última pregunta!" : "Última pregunta de esta parte.";
  return ANIMOS[(actual + ronda) % ANIMOS.length];
}

// Barra de "Tu ficha va X% completa".
function AvanceDeFicha({ porcentaje }) {
  return (
    <div data-avance>
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-tinta">Tu ficha va {porcentaje}% completa</span>
        <span aria-hidden="true">{porcentaje >= 80 ? "🎉" : porcentaje >= 50 ? "💪" : "📝"}</span>
      </div>
      <div
        className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-200"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={porcentaje}
        aria-label="Avance de la ficha"
      >
        <div className="h-full rounded-full bg-marca transition-all duration-500" style={{ width: `${porcentaje}%` }} />
      </div>
    </div>
  );
}
const SEXOS = ["Femenino", "Masculino", "Prefiero no decir"];
const SEGUNDOS_POR_RESPUESTA = 45;
const MAX_BYTES_AUDIOS = 4 * 1024 * 1024;

const campo =
  "mt-1 block min-h-12 w-full rounded-lg border border-borde bg-white px-3 py-2.5 text-base text-tinta placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/30";
const etiqueta = "block text-sm font-medium text-slate-700";
const tarjeta = "rounded-2xl border border-borde bg-white p-5 shadow-[0_1px_2px_rgba(14,42,51,0.04),0_4px_16px_rgba(14,42,51,0.04)]";
const boton =
  "flex min-h-12 w-full items-center justify-center rounded-xl px-5 py-2.5 text-center text-base font-semibold transition focus:outline-none focus:ring-4 disabled:opacity-60";
const botonPrincipal = `${boton} bg-marca text-white shadow-sm hover:bg-marca-oscuro focus:ring-marca/30`;
const botonSecundario = `${boton} border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 focus:ring-slate-400/30`;
const botonChico =
  "min-h-11 rounded-full border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-4 focus:ring-slate-400/30 disabled:opacity-60";
const enlace =
  "inline-flex min-h-11 items-center text-sm font-medium text-teal-800 underline underline-offset-2 hover:text-teal-900 disabled:opacity-60";

// Estilos de la hoja de la ficha: cada dato se lee como texto y se edita al tocarlo.
const datoHoja =
  "block w-full resize-none bg-transparent px-3 py-2.5 text-base text-slate-900 placeholder:italic placeholder:text-slate-400 focus:bg-teal-50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-teal-600/50";
const etiquetaHoja = "bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-600";
const filaHoja = "grid grid-cols-[7.25rem_1fr] border-t border-slate-200";
const tituloHoja =
  "border-t border-slate-300 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-900";

// Cuadro de texto que crece con su contenido, para que la hoja se lea completa sin barras.
function TextoQueCrece({ value, ...resto }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);
  return <textarea ref={ref} rows={1} value={value} {...resto} />;
}

function DatosGenerales({ datos, onChange }) {
  return (
    <div className="mt-4 flex flex-col gap-4">
      <div>
        <label htmlFor="nombre" className={etiqueta}>
          Nombre completo
        </label>
        <input
          id="nombre"
          name="nombre"
          type="text"
          autoComplete="name"
          value={datos.nombre}
          onChange={onChange}
          className={campo}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="edad" className={etiqueta}>
            Edad
          </label>
          <input
            id="edad"
            name="edad"
            type="number"
            inputMode="numeric"
            min="0"
            max="120"
            value={datos.edad}
            onChange={onChange}
            className={campo}
          />
        </div>
        <div>
          <label htmlFor="sexo" className={etiqueta}>
            Sexo
          </label>
          <select id="sexo" name="sexo" value={datos.sexo} onChange={onChange} className={campo}>
            <option value="">Selecciona</option>
            {SEXOS.map((sexo) => (
              <option key={sexo}>{sexo}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="ocupacion" className={etiqueta}>
          Ocupación <span className="font-normal text-slate-600">(opcional)</span>
        </label>
        <input
          id="ocupacion"
          name="ocupacion"
          type="text"
          maxLength={60}
          value={datos.ocupacion}
          onChange={onChange}
          placeholder="Ejemplo: maestra, albañil, estudiante"
          className={campo}
        />
      </div>
      <div>
        <label htmlFor="municipio" className={etiqueta}>
          Municipio donde vives <span className="font-normal text-slate-600">(opcional)</span>
        </label>
        <input
          id="municipio"
          name="municipio"
          type="text"
          maxLength={60}
          autoComplete="address-level2"
          value={datos.municipio}
          onChange={onChange}
          placeholder="Ejemplo: Mixco, Guatemala"
          className={campo}
        />
      </div>
      <div>
        <label htmlFor="contacto" className={etiqueta}>
          Teléfono o correo <span className="font-normal text-slate-600">(opcional)</span>
        </label>
        <input
          id="contacto"
          name="contacto"
          type="text"
          value={datos.contacto}
          onChange={onChange}
          className={campo}
        />
      </div>
    </div>
  );
}

// "¿Por qué consultas hoy?": el síntoma principal con un toque y desde hace cuánto.
// Así el motivo de consulta queda claro aunque el relato libre cuente muchas cosas.
function MotivoDeConsulta({ motivo, onCambiar, deshabilitado }) {
  const cambiar = (cambios) => onCambiar({ ...motivo, ...cambios });
  const opciones = [...MOTIVOS_FRECUENTES, "Otro"];
  const resumen = motivoConEvolucion(
    motivo.eleccion === "Otro" ? motivo.otro : motivo.eleccion,
    motivo.cantidad,
    motivo.unidad
  );
  return (
    <section className={tarjeta} aria-labelledby="motivo-titulo">
      <h2 id="motivo-titulo" className="text-lg font-semibold">
        ¿Por qué consultas hoy?
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        Elige lo que más te molesta, lo que te hizo buscar al médico. Lo demás lo cuentas después.
      </p>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Motivo de consulta">
        {opciones.map((opcion) => {
          const elegida = motivo.eleccion === opcion;
          return (
            <button
              key={opcion}
              type="button"
              aria-pressed={elegida}
              disabled={deshabilitado}
              onClick={() => cambiar({ eleccion: elegida ? "" : opcion })}
              className={`min-h-11 rounded-full border px-4 text-sm font-medium transition focus:outline-none focus:ring-4 focus:ring-marca/25 ${
                elegida ? "border-marca bg-marca text-white" : "border-borde bg-white text-tinta hover:bg-slate-50"
              }`}
            >
              {opcion}
            </button>
          );
        })}
      </div>
      {motivo.eleccion === "Otro" && (
        <div className="mt-4">
          <label htmlFor="motivo-otro" className={etiqueta}>
            ¿Qué es lo que más te molesta?
          </label>
          <input
            id="motivo-otro"
            type="text"
            maxLength={80}
            value={motivo.otro}
            onChange={(e) => cambiar({ otro: e.target.value })}
            placeholder="Ejemplo: dolor en la rodilla"
            className={campo}
          />
        </div>
      )}
      {motivo.eleccion && (
        <div className="mt-4">
          <label htmlFor="motivo-cantidad" className={etiqueta}>
            ¿Desde hace cuánto?
          </label>
          <div className="mt-1 grid grid-cols-[6rem_1fr] gap-3">
            <input
              id="motivo-cantidad"
              type="number"
              inputMode="numeric"
              min={1}
              max={99}
              value={motivo.cantidad}
              onChange={(e) => cambiar({ cantidad: e.target.value.slice(0, 2) })}
              className={`${campo} mt-0`}
              placeholder="3"
            />
            <select
              aria-label="Unidad de tiempo"
              value={motivo.unidad}
              onChange={(e) => cambiar({ unidad: e.target.value })}
              className={`${campo} mt-0`}
            >
              <option value="dias">días</option>
              <option value="semanas">semanas</option>
              <option value="meses">meses</option>
            </select>
          </div>
          {resumen && (
            <p className="mt-3 text-sm text-slate-600">
              En tu ficha dirá: <strong className="font-semibold text-tinta">{resumen}</strong>
            </p>
          )}
          <EscalaNumerica
            id="intensidad-motivo"
            titulo="¿Qué tan fuerte es? Toca un número del 1 al 10"
            valor={motivo.intensidad}
            onCambiar={(n) => cambiar({ intensidad: n })}
            deshabilitado={deshabilitado}
          />
        </div>
      )}
    </section>
  );
}

// "¿Quién llena esta ficha?": el propio paciente, un familiar o enfermería (modo asistido).
// Cambia el trato en pantalla y queda escrito en la ficha.
function SelectorQuienLlena({ valor, onElegir, deshabilitado }) {
  return (
    <section className={tarjeta}>
      <h2 id="quien-titulo" className="text-lg font-semibold">
        ¿Quién llena esta ficha?
      </h2>
      <div className="mt-4 flex flex-col gap-2" role="radiogroup" aria-labelledby="quien-titulo" data-quien-llena>
        {QUIEN_LLENA.map((opcion) => {
          const elegida = valor === opcion.id;
          return (
            <button
              key={opcion.id}
              type="button"
              role="radio"
              aria-checked={elegida}
              disabled={deshabilitado}
              onClick={() => onElegir(opcion.id)}
              className={`flex min-h-12 items-center gap-3 rounded-xl border px-4 py-2 text-left text-base font-medium transition focus:outline-none focus:ring-4 focus:ring-marca/25 ${
                elegida ? "border-marca bg-marca-suave/60 text-tinta ring-1 ring-marca" : "border-borde bg-white text-tinta hover:bg-slate-50"
              }`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                  elegida ? "border-marca" : "border-slate-400"
                }`}
                aria-hidden="true"
              >
                {elegida && <span className="h-2.5 w-2.5 rounded-full bg-marca" />}
              </span>
              {opcion.nombre}
            </button>
          );
        })}
      </div>
      {valor !== "paciente" && (
        <p className="mt-3 text-sm text-slate-700">
          Responde sobre el paciente. Las preguntas hablarán de él o ella en tercera persona.
        </p>
      )}
    </section>
  );
}

// Selector de "Primera vez" o "Consulta de control". Cada opción explica qué cambia.
function SelectorDeModo({ modo, onElegir, deshabilitado }) {
  const opciones = [
    { id: "primera", icono: "nueva", nombre: "Primera vez", detalle: "Cuéntanos desde el inicio qué te sucede." },
    {
      id: "control",
      icono: "control",
      nombre: "Control o seguimiento",
      detalle: "Retomamos la ficha que guardaste en este teléfono.",
    },
  ];
  return (
    <section className={tarjeta}>
      <h2 className="text-lg font-semibold">¿Qué tipo de consulta es?</h2>
      <div className="mt-4 grid grid-cols-2 gap-3" role="group" aria-label="Tipo de consulta">
        {opciones.map((opcion) => {
          const elegida = modo === opcion.id;
          return (
            <button
              key={opcion.id}
              type="button"
              aria-pressed={elegida}
              disabled={deshabilitado}
              onClick={() => onElegir(opcion.id)}
              className={`relative flex flex-col items-start justify-start rounded-xl border px-3 py-3 text-left transition focus:outline-none focus:ring-4 focus:ring-marca/25 ${
                elegida ? "border-marca bg-marca-suave/60 ring-1 ring-marca" : "border-borde bg-white hover:bg-slate-50"
              }`}
            >
              <span
                className={`mb-2 flex h-9 w-9 items-center justify-center rounded-lg ${
                  elegida ? "bg-marca text-white" : "bg-marca-suave text-marca"
                }`}
              >
                <Icono nombre={opcion.icono} className="h-5 w-5" />
              </span>
              <span className="block text-base font-semibold text-tinta">{opcion.nombre}</span>
              <span className="mt-1 block text-sm leading-snug text-slate-600">{opcion.detalle}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

// Lo que se recuerda de la consulta anterior, para que el paciente sepa qué se va a usar.
// Si cambió algún antecedente (por ejemplo, un medicamento nuevo), se edita aquí
// sin borrar el historial de consultas.
function FichaGuardada({ registro, onBorrar, onCambiarBase }) {
  const filas = [
    ["enfermedades", "Enfermedades"],
    ["alergias", "Alergias"],
    ["medicamentos", "Medicamentos"],
  ];
  const [editando, setEditando] = useState(false);
  const [borrador, setBorrador] = useState(registro.base);
  const [aviso, setAviso] = useState("");
  const visitas = [...registro.historial].reverse(); // la más reciente primero

  function empezarEdicion() {
    setBorrador(registro.base);
    setAviso("");
    setEditando(true);
  }

  function guardarCambios() {
    const ok = onCambiarBase(borrador);
    setAviso(ok ? "Cambios guardados. Tu historial sigue igual." : "No pudimos guardar los cambios en este teléfono.");
    if (ok) setEditando(false);
  }

  return (
    <section className={tarjeta}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Tu ficha guardada</h2>
          <p className="mt-1 text-sm text-slate-600">
            Guardada en este teléfono. La usaremos para no empezar de cero.
          </p>
        </div>
        {!editando && (
          <button type="button" onClick={empezarEdicion} className={`${botonChico} shrink-0`}>
            Editar
          </button>
        )}
      </div>

      {editando ? (
        <div className="mt-3 flex flex-col gap-3">
          <p className="text-sm text-slate-600">¿Cambió algo desde tu última consulta? Corrígelo aquí.</p>
          {filas.map(([id, nombre]) => (
            <div key={id}>
              <label htmlFor={`base-${id}`} className={etiqueta}>
                {nombre}
              </label>
              <input
                id={`base-${id}`}
                type="text"
                maxLength={300}
                value={borrador[id] ?? ""}
                onChange={(e) => setBorrador((b) => ({ ...b, [id]: e.target.value }))}
                placeholder="Escribe o deja vacío"
                className={campo}
              />
            </div>
          ))}
          <div className="flex gap-3">
            <button type="button" onClick={guardarCambios} className={botonPrincipal}>
              Guardar cambios
            </button>
            <button type="button" onClick={() => setEditando(false)} className={botonSecundario}>
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          {filas.map(([id, nombre]) => {
            const valor = registro.base[id];
            return (
              <div key={id} className="contents">
                <dt className="font-medium text-slate-600">{nombre}</dt>
                <dd className={valor ? "text-slate-900" : "italic text-slate-400"} data-base={id}>
                  {valor || "No registrado"}
                </dd>
              </div>
            );
          })}
        </dl>
      )}
      {aviso && (
        <p className="mt-3 text-sm font-medium text-teal-800" role="status">
          {aviso}
        </p>
      )}

      <h3 className="mt-5 text-sm font-semibold text-slate-700">
        Historial de consultas ({visitas.length})
      </h3>
      {visitas.length === 0 ? (
        <p className="mt-1 text-sm italic text-slate-400">Sin consultas guardadas.</p>
      ) : (
        <ol className="mt-2 flex flex-col gap-3 border-l-2 border-teal-200 pl-4" data-historial>
          {visitas.map((visita) => (
            <li key={visita.fecha} className="text-sm">
              <p className="font-medium text-slate-900">
                {fechaLegible(visita.fecha)}
                <span className="font-normal text-slate-600">
                  {" "}· {visita.modo === "control" ? "Control" : "Primera vez"}
                </span>
              </p>
              {visita.motivo && <p className="text-slate-700">{visita.motivo}</p>}
              {visita.evolucion && <p className="text-slate-600">Evolución: {visita.evolucion}</p>}
              {visita.tratamiento && <p className="text-slate-600">Tratamiento: {visita.tratamiento}</p>}
            </li>
          ))}
        </ol>
      )}

      <button type="button" onClick={onBorrar} className={`${enlace} mt-4`}>
        Borrar mi ficha guardada
      </button>
    </section>
  );
}

// La ficha como hoja clínica: mismas secciones y numeración que el PDF.
const NOMBRE_FOTO = { medicamento: "Medicamento" };

function HojaDeFicha({ modo, anterior, datos, onDato, ficha, onFicha, fecha, fotos = [], destino, llenadaPor }) {
  return (
    <section className="overflow-hidden rounded-md border border-slate-300 bg-white shadow-sm">
      <div className="border-t-4 border-teal-700 px-3 pt-3 pb-3">
        <h2 className="text-lg font-semibold">{MODOS[modo].tituloFicha}</h2>
        <p className="text-sm text-slate-600">{fecha}</p>
        {destino && (
          <p className="mt-1 text-sm font-semibold text-teal-900" data-para>
            Para: {nombreDelDestino(destino)}
          </p>
        )}
      </div>

      <h3 className={tituloHoja}>{tituloNumerado(0, "Datos generales")}</h3>
      <div className={filaHoja}>
        <label htmlFor="nombre" className={etiquetaHoja}>
          Nombre
        </label>
        <input
          id="nombre"
          name="nombre"
          type="text"
          value={datos.nombre}
          onChange={onDato}
          placeholder={SIN_DATO_PERSONAL}
          className={datoHoja}
        />
      </div>
      <div className={filaHoja}>
        <label htmlFor="edad" className={etiquetaHoja}>
          Edad
        </label>
        <input
          id="edad"
          name="edad"
          type="number"
          inputMode="numeric"
          min="0"
          max="120"
          value={datos.edad}
          onChange={onDato}
          placeholder="No referida"
          className={datoHoja}
        />
      </div>
      <div className={filaHoja}>
        <label htmlFor="sexo" className={etiquetaHoja}>
          Sexo
        </label>
        <select id="sexo" name="sexo" value={datos.sexo} onChange={onDato} className={datoHoja}>
          <option value="">{SIN_DATO_PERSONAL}</option>
          {SEXOS.map((sexo) => (
            <option key={sexo}>{sexo}</option>
          ))}
        </select>
      </div>
      <div className={filaHoja}>
        <label htmlFor="ocupacion" className={etiquetaHoja}>
          Ocupación
        </label>
        <input
          id="ocupacion"
          name="ocupacion"
          type="text"
          value={datos.ocupacion}
          onChange={onDato}
          placeholder="No referida"
          className={datoHoja}
        />
      </div>
      <div className={filaHoja}>
        <label htmlFor="municipio" className={etiquetaHoja}>
          Municipio
        </label>
        <input
          id="municipio"
          name="municipio"
          type="text"
          value={datos.municipio}
          onChange={onDato}
          placeholder={SIN_DATO_PERSONAL}
          className={datoHoja}
        />
      </div>
      <div className={filaHoja}>
        <label htmlFor="contacto" className={etiquetaHoja}>
          Contacto
        </label>
        <input
          id="contacto"
          name="contacto"
          type="text"
          value={datos.contacto}
          onChange={onDato}
          placeholder={SIN_DATO_PERSONAL}
          className={datoHoja}
        />
      </div>
      <div className={filaHoja}>
        <span className={etiquetaHoja}>Llenada por</span>
        <p className="px-3 py-2.5 text-base text-slate-900" data-llenada-por>
          {llenadaPor}
        </p>
      </div>

      {seccionesPara(modo, datos).map((seccion, i) => (
        <div key={seccion.titulo}>
          <h3 className={tituloHoja}>{tituloNumerado(i + 1, seccion.titulo)}</h3>
          {seccion.soloControl && (
            <div className={filaHoja}>
              <span className={etiquetaHoja}>Consulta anterior</span>
              <p
                id="consulta-anterior"
                className={`px-3 py-2.5 text-base ${anterior ? "text-slate-900" : "italic text-slate-400"}`}
              >
                {lineaConsultaAnterior(anterior) || "No registrada"}
              </p>
            </div>
          )}
          {seccion.campos.map((c) =>
            seccion.campos.length === 1 ? (
              <div key={c.id} className="border-t border-slate-200">
                <label htmlFor={`ficha-${c.id}`} className="sr-only">
                  {c.etiqueta}
                </label>
                <TextoQueCrece
                  id={`ficha-${c.id}`}
                  value={ficha[c.id]}
                  onChange={(e) => onFicha(c.id, e.target.value)}
                  placeholder={SIN_DATO}
                  className={datoHoja}
                />
              </div>
            ) : (
              <div key={c.id} className={filaHoja}>
                <label htmlFor={`ficha-${c.id}`} className={etiquetaHoja}>
                  {c.etiqueta}
                </label>
                <TextoQueCrece
                  id={`ficha-${c.id}`}
                  value={ficha[c.id]}
                  onChange={(e) => onFicha(c.id, e.target.value)}
                  placeholder={SIN_DATO}
                  className={datoHoja}
                />
              </div>
            )
          )}
        </div>
      ))}

      {fotos.length > 0 && (
        <div>
          <h3 className={tituloHoja}>
            {tituloNumerado(seccionesPara(modo, datos).length + 1, "Fotos de medicamentos")}
          </h3>
          <ul className="grid grid-cols-3 gap-2 border-t border-slate-200 p-3" data-fotos-ficha>
            {fotos.map((foto, i) => (
              <li key={foto.id}>
                {/* eslint-disable-next-line @next/next/no-img-element -- foto local del paciente */}
                <img src={foto.url} alt={`${NOMBRE_FOTO[foto.tipo]} ${i + 1}`} className="aspect-square w-full rounded object-cover" />
                <p className="mt-1 text-sm text-slate-600">{NOMBRE_FOTO[foto.tipo]}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export default function Home() {
  const [paso, setPaso] = useState(0);
  const [modo, setModo] = useState("primera");
  const [guardada, setGuardada] = useState(null); // ficha base leída del teléfono (modo control)
  const [estadoGuardado, setEstadoGuardado] = useState(""); // "", "guardada", "borrada", "error"
  const [datos, setDatos] = useState(DATOS_VACIOS);
  const [texto, setTexto] = useState("");
  const [motivo, setMotivo] = useState(MOTIVO_VACIO);
  const [audio, setAudio] = useState(null);
  const [transcripcion, setTranscripcion] = useState("");
  const [preguntas, setPreguntas] = useState([]); // ronda actual: [{ campo, pregunta }]
  const [respuestas, setRespuestas] = useState([]); // una por pregunta: { texto, audio }
  const [actual, setActual] = useState(0);
  const [ronda, setRonda] = useState(1);
  const [yaPreguntados, setYaPreguntados] = useState([]); // campos que ya se preguntaron
  const [respondidas, setRespondidas] = useState([]); // historial de todas las rondas
  const [ficha, setFicha] = useState(fichaVacia);
  const [fecha, setFecha] = useState("");
  const [alarma, setAlarma] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [tutorialAbierto, setTutorialAbierto] = useState(false);
  const [repreguntada, setRepreguntada] = useState(""); // "ronda-pregunta" donde ya se pidió el detalle
  const [mediciones, setMediciones] = useState({}); // { temperatura, presion, glucosa, peso } medidas en casa
  const [evolucionElegida, setEvolucionElegida] = useState(""); // en control: "Mucho peor"… "Mucho mejor"
  const [fotos, setFotos] = useState([]); // fotos de medicamentos: { id, tipo, url, ancho, alto }; solo van al PDF
  const [pantalla, setPantalla] = useState("tipo"); // pantalla del paso 1
  const [lugares, setLugares] = useState([]); // lugares del cuerpo tocados en el mapa
  const [quienLlena, setQuienLlena] = useState("paciente"); // "paciente" | "familiar" | "enfermeria"
  const [destino, setDestino] = useState(null); // servicio o consultorio del enlace: { para, area, whatsapp }
  const [pidiendoConsentimiento, setPidiendoConsentimiento] = useState(false);

  // El tutorial se muestra solo la primera vez que alguien abre la app en este teléfono.
  // El destino (servicio o consultorio) viene en el enlace o en el QR de la sala de espera.
  useEffect(() => {
    // Se lee después de mostrar la página, porque el servidor no conoce el localStorage ni la URL.
    const espera = setTimeout(() => {
      setDestino(leerDestino(window.location.search));
      if (!tutorialVisto()) setTutorialAbierto(true);
    }, 0);
    return () => clearTimeout(espera);
  }, []);

  const anterior = modo === "control" ? guardada?.anterior ?? null : null;

  // El motivo elegido con un toque ("Fiebre de 5 días de evolución"). Manda sobre lo que la IA
  // resuma del relato, en todas las rondas, porque es lo que el paciente dijo que lo trae hoy.
  const motivoElegido =
    modo === "primera"
      ? motivoConEvolucion(motivo.eleccion === "Otro" ? motivo.otro : motivo.eleccion, motivo.cantidad, motivo.unidad)
      : "";
  const intensidadElegida = modo === "primera" && motivo.eleccion ? textoIntensidad(motivo.intensidad) : "";
  const medicionesTexto = textoMediciones(mediciones);
  const lugaresTexto = modo === "primera" ? lugares.join(", ") : "";
  const esControl = modo === "control";
  const porOtraPersona = quienLlena !== "paciente";
  const llenadaPor = QUIEN_LLENA.find((q) => q.id === quienLlena)?.enFicha ?? QUIEN_LLENA[0].enFicha;
  const opcionesPdf = { modo, anterior, fotos, destino, quienLlena };
  // Si ya eligió el motivo con un toque y además el lugar o la intensidad, el relato libre es opcional.
  const relatoOpcional = !esControl && Boolean(motivoElegido) && (lugares.length > 0 || motivo.intensidad > 0);

  // Motivo, intensidad, mediciones y "cómo se siente" se eligieron con un toque: la IA no los cambia.
  function fijarElegidos(ficha) {
    if (motivoElegido) ficha.motivo = motivoElegido;
    if (intensidadElegida && leerIntensidad(ficha.intensidad) !== motivo.intensidad) {
      ficha.intensidad = ponerIntensidad(ficha.intensidad, motivo.intensidad);
    }
    if (medicionesTexto) ficha.mediciones = medicionesTexto;
    if (lugaresTexto) {
      const actualLugar = String(ficha.localizacion || "").trim();
      if (!actualLugar) ficha.localizacion = lugaresTexto;
      else if (!actualLugar.includes(lugares[0])) ficha.localizacion = `${lugaresTexto}. ${actualLugar}`;
    }
    if (esControl && evolucionElegida) {
      const frase = `Se siente ${evolucionElegida.toLowerCase()} que en la consulta anterior.`;
      if (!String(ficha.evolucion || "").startsWith(frase)) {
        const resto = String(ficha.evolucion || "").replace(/^Se siente [^.]* que en la consulta anterior\.\s*/, "");
        ficha.evolucion = resto ? `${frase} ${resto}` : frase;
      }
    }
    return ficha;
  }

  // El generador de PDF se descarga al llegar a la ficha, para que el botón responda al instante.
  useEffect(() => {
    if (paso === 2) precargarPdf();
  }, [paso]);

  function cambiarDato(e) {
    setDatos((d) => ({ ...d, [e.target.name]: e.target.value }));
  }

  function irA(nuevoPaso) {
    setPaso(nuevoPaso);
    setError("");
    setAviso("");
    window.scrollTo({ top: 0 });
  }

  // Al elegir "control" se lee la ficha guardada en el teléfono y se prellenan los datos generales.
  function elegirModo(nuevo) {
    setModo(nuevo);
    setError("");
    if (nuevo !== "control") return;
    const registro = leerFichaGuardada();
    setGuardada(registro);
    if (registro) {
      setDatos((d) => ({
        nombre: d.nombre || registro.datos.nombre || "",
        edad: d.edad || registro.datos.edad || "",
        sexo: d.sexo || registro.datos.sexo || "",
        contacto: d.contacto || registro.datos.contacto || "",
        ocupacion: d.ocupacion || registro.datos.ocupacion || "",
        municipio: d.municipio || registro.datos.municipio || "",
      }));
    }
  }

  function borrarGuardada() {
    if (!window.confirm("¿Borrar la ficha guardada en este teléfono?")) return;
    borrarFichaGuardada();
    setGuardada(null);
    setEstadoGuardado("borrada");
  }

  function cambiarBase(cambios) {
    const registro = actualizarBase(cambios);
    if (registro) setGuardada(registro);
    return Boolean(registro);
  }

  function guardarEnTelefono() {
    setEstadoGuardado(guardarFicha(datos, ficha, modo) ? "guardada" : "error");
  }

  // Envía la información a la ruta de servidor, que es la que habla con la IA.
  // El nombre y el contacto no se envían: la IA no los necesita.
  async function pedirFicha(campos) {
    const cuerpo = new FormData();
    cuerpo.set("modo", modo);
    cuerpo.set("edad", datos.edad);
    cuerpo.set("sexo", datos.sexo);
    cuerpo.set("ocupacion", datos.ocupacion); // la ocupación sí ayuda a la IA; el nombre y el contacto no
    cuerpo.set("quienLlena", quienLlena);
    if (modo === "control" && guardada) {
      cuerpo.set(
        "base",
        JSON.stringify({ ...guardada.base, anterior: guardada.anterior, historial: guardada.historial.slice(-3) })
      );
    }
    for (const [clave, valor] of Object.entries(campos)) {
      if (valor instanceof Blob) cuerpo.set(clave, valor, "audio");
      else if (valor != null) cuerpo.set(clave, valor);
    }

    let respuesta;
    try {
      respuesta = await fetch("/api/ficha", { method: "POST", body: cuerpo });
    } catch {
      throw new Error("No se pudo conectar. Revisa tu internet e intenta de nuevo.");
    }
    const json = await respuesta.json().catch(() => null);
    if (!respuesta.ok || !json) {
      throw new Error(json?.error || "No pudimos generar la ficha en este momento. Intenta de nuevo.");
    }
    return json;
  }

  function empezarRonda(nuevas, numero, preguntadosAntes) {
    respuestas.forEach((r) => r.audio && URL.revokeObjectURL(r.audio.url));
    setPreguntas(nuevas);
    setRespuestas(nuevas.map(() => ({ texto: "", audio: null })));
    setActual(0);
    setRonda(numero);
    setYaPreguntados([...preguntadosAntes, ...nuevas.map((p) => p.campo)]);
    setError("");
    window.scrollTo({ top: 0 });
  }

  const pantallas = PANTALLAS_INICIO[modo];
  const indicePantalla = Math.max(0, pantallas.findIndex(([id]) => id === pantalla));

  function irAPantalla(id) {
    setPantalla(id);
    setError("");
    window.scrollTo({ top: 0 });
  }

  function moverPantalla(delta) {
    const destino = pantallas[Math.min(pantallas.length - 1, Math.max(0, indicePantalla + delta))];
    irAPantalla(destino[0]);
  }

  async function analizar() {
    if (!audio && !texto.trim() && !motivoElegido) {
      setError("Elige por qué consultas, graba un audio o escribe qué te sucede para continuar.");
      return;
    }
    // La primera vez, antes de enviar algo a la IA, se explica qué se envía y qué no.
    if (!consentimientoDado()) {
      setPidiendoConsentimiento(true);
      return;
    }
    setCargando(true);
    setError("");
    try {
      const r = await pedirFicha({
        paso: "analizar",
        texto,
        audio: audio?.blob,
        motivoElegido,
        intensidadElegida,
        evolucionElegida: esControl ? evolucionElegida : "",
        mediciones: medicionesTexto,
        localizacionElegida: lugaresTexto,
        yaPreguntados: "[]",
      });
      // Lo que el paciente eligió con un toque manda sobre lo que la IA haya resumido del relato.
      const nueva = fijarElegidos({ ...r.ficha });
      // En control, lo guardado en el teléfono completa lo que la IA no haya copiado.
      if (modo === "control" && guardada) {
        for (const [id, valor] of Object.entries(guardada.base)) nueva[id] ||= valor;
      }
      setTranscripcion(r.transcripcion);
      setAlarma(r.alarma);
      setFicha(nueva);
      setRespondidas([]);
      setFecha(fechaLegible(new Date().toISOString()));
      if (r.preguntas.length > 0) {
        empezarRonda(r.preguntas, 1, []);
        irA(1);
      } else {
        irA(2);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  // Al terminar una ronda se envían sus respuestas. Si quedan campos vacíos sin preguntar,
  // la IA devuelve otra ronda (hasta MAX_RONDAS); si no, se pasa a la ficha.
  async function terminarRonda(lista = respuestas) {
    const deEstaRonda = preguntas.map((p, i) => ({
      campo: p.campo,
      pregunta: p.pregunta,
      respuesta: lista[i].texto,
      conAudio: Boolean(lista[i].audio),
    }));
    const todas = [...respondidas, ...deEstaRonda];
    const sustanciosas = deEstaRonda.some(
      (r) => r.conAudio || (r.respuesta.trim() && !RESPUESTAS_RAPIDAS[r.respuesta.trim()])
    );

    // Sin nada nuevo que procesar y sin más rondas posibles: no hace falta llamar a la IA.
    if (!sustanciosas && ronda >= MAX_RONDAS) {
      setRespondidas(todas);
      setFicha((f) => aplicarRespuestas(f, todas, { final: true }));
      irA(2);
      return;
    }

    const peso = lista.reduce((suma, r) => suma + (r.audio?.blob.size ?? 0), 0);
    if (peso > MAX_BYTES_AUDIOS) {
      setError("Los audios suman demasiado tiempo. Vuelve a grabar alguna respuesta más corta.");
      return;
    }

    setCargando(true);
    setError("");
    try {
      const campos = {
        paso: "completar",
        ficha: JSON.stringify(ficha),
        respuestas: JSON.stringify(deEstaRonda.map(({ campo, pregunta, respuesta }) => ({ campo, pregunta, respuesta }))),
        yaPreguntados: JSON.stringify(yaPreguntados),
        rondaSiguiente: String(ronda + 1),
      };
      lista.forEach((r, i) => {
        if (r.audio) campos[`audio_${i}`] = r.audio.blob;
      });
      const r = await pedirFicha(campos);
      const nueva = fijarElegidos(aplicarRespuestas(r.ficha, todas));
      if (r.alarma) setAlarma(r.alarma);
      setRespondidas(todas);
      if (r.preguntas.length > 0 && ronda < MAX_RONDAS) {
        setFicha(nueva);
        empezarRonda(r.preguntas, ronda + 1, yaPreguntados);
      } else {
        setFicha(aplicarRespuestas(nueva, todas, { final: true }));
        irA(2);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  function cambiarRespuesta(indice, cambios) {
    setRespuestas((lista) => lista.map((r, i) => (i === indice ? { ...r, ...cambios } : r)));
  }

  function siguiente(lista = respuestas) {
    // Si contestó solo "sí", se le pide el detalle una vez antes de seguir.
    const clave = `${ronda}-${actual}`;
    const r = lista[actual];
    if (!r.audio && esSoloSi(r.texto) && repreguntada !== clave) {
      setRepreguntada(clave);
      return;
    }
    if (actual < preguntas.length - 1) {
      setActual(actual + 1);
      setError("");
      window.scrollTo({ top: 0 });
    } else {
      terminarRonda(lista);
    }
  }

  // "No sé" y "No aplica" responden en un toque y pasan a la siguiente pregunta.
  function responderRapido(textoRapido) {
    const previa = respuestas[actual];
    if (previa.audio) URL.revokeObjectURL(previa.audio.url);
    const lista = respuestas.map((r, i) => (i === actual ? { texto: textoRapido, audio: null } : r));
    setRespuestas(lista);
    siguiente(lista);
  }

  function anteriorPregunta() {
    if (actual > 0) {
      setActual(actual - 1);
      setError("");
    } else if (ronda === 1) {
      irA(0);
    }
  }

  function descargar(archivo) {
    const url = URL.createObjectURL(archivo);
    const a = document.createElement("a");
    a.href = url;
    a.download = archivo.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  async function descargarPdf() {
    setAviso("");
    try {
      descargar(await crearArchivoPdf(datos, ficha, opcionesPdf));
    } catch {
      setAviso("No se pudo crear el PDF. Intenta de nuevo.");
    }
  }

  // Abre el menú de compartir del teléfono (WhatsApp, correo, etc.) con el PDF adjunto.
  async function compartirPdf() {
    setAviso("");
    try {
      const archivo = await crearArchivoPdf(datos, ficha, opcionesPdf);
      if (navigator.canShare?.({ files: [archivo] })) {
        await navigator.share({
          files: [archivo],
          title: MODOS[modo].tituloFicha,
          text: porOtraPersona ? "Le comparto la ficha previa a la consulta del paciente." : "Le comparto mi ficha previa a la consulta.",
        });
      } else {
        descargar(archivo);
        setAviso(
          "Este dispositivo no permite compartir archivos desde aquí. Descargamos el PDF para que lo adjuntes en WhatsApp o en tu correo."
        );
      }
    } catch (e) {
      if (e?.name !== "AbortError") {
        setAviso("No se pudo compartir. Descarga el PDF y adjúntalo en WhatsApp o en tu correo.");
      }
    }
  }

  function reiniciar() {
    if (!window.confirm("¿Borrar todo y empezar una ficha nueva?")) return;
    if (audio) URL.revokeObjectURL(audio.url);
    respuestas.forEach((r) => r.audio && URL.revokeObjectURL(r.audio.url));
    setModo("primera");
    setGuardada(null);
    setEstadoGuardado("");
    setDatos(DATOS_VACIOS);
    setTexto("");
    setMotivo(MOTIVO_VACIO);
    setMediciones({});
    setLugares([]);
    setPantalla("tipo");
    setEvolucionElegida("");
    setAudio(null);
    setTranscripcion("");
    setPreguntas([]);
    setRespuestas([]);
    setActual(0);
    setRonda(1);
    setYaPreguntados([]);
    setRespondidas([]);
    setFicha(fichaVacia());
    setAlarma("");
    setFotos([]);
    setQuienLlena("paciente");
    irA(0);
  }

  const asunto = `${MODOS[modo].tituloFicha}${datos.nombre ? ` - ${datos.nombre}` : ""}`;
  const opcionesTexto = { modo, anterior, fotos: fotos.length, destino, quienLlena };
  const textoWhatsApp = paso === 2 ? encodeURIComponent(fichaComoTexto(datos, ficha, opcionesTexto)) : "";
  const enlaceWhatsApp = paso === 2 ? `https://wa.me/?text=${textoWhatsApp}` : "#";
  // Con el enlace del servicio, la ficha va directo a su WhatsApp, sin buscar el contacto.
  const enlaceWhatsAppDestino =
    paso === 2 && destino?.whatsapp ? `https://wa.me/${destino.whatsapp}?text=${textoWhatsApp}` : "";
  const enlaceCorreo =
    paso === 2
      ? `mailto:?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(
          fichaComoTexto(datos, ficha, { ...opcionesTexto, negritas: false })
        )}`
      : "#";

  const respuesta = respuestas[actual];
  const esUltima = actual === preguntas.length - 1;
  const campoActual = preguntas[actual]?.campo;
  const pideDetalle = paso === 1 && repreguntada === `${ronda}-${actual}` && esSoloSi(respuestas[actual]?.texto);
  const elegidas = String(respuestas[actual]?.texto || "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const opcionesActuales = OPCIONES_POR_CAMPO[campoActual];

  // Avance: lo que ya tiene la ficha más lo que se respondió en esta ronda.
  const respondidosAhora = preguntas
    .filter((_, i) => respuestas[i]?.texto?.trim() || respuestas[i]?.audio)
    .map((p) => p.campo);
  const porcentajeEntrevista = porcentajeCompleto(ficha, modo, datos, respondidosAhora);
  const porcentajeFinal = porcentajeCompleto(ficha, modo, datos);

  // Botones de opciones: agregan o quitan la opción del texto de la respuesta.
  function marcarOpcion(opcion) {
    let lista;
    if (NINGUNA.has(opcion)) lista = elegidas.includes(opcion) ? [] : [opcion];
    else {
      const sinNinguna = elegidas.filter((t) => !NINGUNA.has(t));
      lista = sinNinguna.includes(opcion) ? sinNinguna.filter((t) => t !== opcion) : [...sinNinguna, opcion];
    }
    cambiarRespuesta(actual, { texto: lista.join(", ") });
  }

  return (
    <main className="min-h-screen flex-1 bg-fondo font-sans text-tinta">
      <header className="sticky top-0 z-30 border-b border-borde bg-white/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <Logo className="h-9 w-9 shrink-0" />
            <div className="min-w-0 leading-tight">
              <h1 className="text-lg font-semibold">PreConsulta</h1>
              <p className="text-sm text-slate-600">Tu ficha médica antes de la cita</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/emergencia"
              className="flex min-h-11 items-center rounded-full bg-red-700 px-3.5 text-sm font-semibold text-white transition hover:bg-red-800 focus:outline-none focus:ring-4 focus:ring-red-700/30"
            >
              Emergencia
            </a>
            <button
              type="button"
              onClick={() => setTutorialAbierto(true)}
              className="min-h-11 rounded-full border border-borde px-3.5 text-sm font-medium text-tinta transition hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-marca/25"
            >
              ¿Cómo funciona?
            </button>
          </div>
        </div>
      </header>

      <Tutorial
        abierto={tutorialAbierto}
        onCerrar={() => setTutorialAbierto(false)}
        onElegirModo={(m) => {
          elegirModo(m);
          if (paso !== 0) irA(0);
        }}
      />

      <Consentimiento
        abierto={pidiendoConsentimiento}
        porOtraPersona={porOtraPersona}
        onCancelar={() => setPidiendoConsentimiento(false)}
        onAceptar={() => {
          guardarConsentimiento();
          setPidiendoConsentimiento(false);
          analizar();
        }}
      />

      <div className="mx-auto flex w-full max-w-xl flex-col gap-5 px-4 py-6">
        {destino && (
          <p className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-base text-teal-900" data-destino>
            Esta ficha es para: <strong className="font-semibold">{nombreDelDestino(destino)}</strong>
          </p>
        )}
        <ol className="flex items-center gap-2" aria-label="Pasos">
          {PASOS.map((nombre, i) => (
            <li
              key={nombre}
              aria-current={i === paso ? "step" : undefined}
              className={`flex min-w-0 items-center gap-2 ${i < PASOS.length - 1 ? "flex-1" : ""}`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                  i < paso
                    ? "bg-marca text-white"
                    : i === paso
                      ? "bg-marca text-white ring-4 ring-marca/15"
                      : "border border-slate-400 bg-white text-slate-700"
                }`}
              >
                {i < paso ? "✓" : i + 1}
              </span>
              {/* En pantallas angostas solo se lee el nombre del paso actual, para que no se corte. */}
              <span
                className={`min-w-0 text-sm leading-tight font-medium whitespace-nowrap ${
                  i === paso ? "text-tinta" : "hidden text-slate-700 min-[420px]:inline"
                }`}
              >
                {nombre}
              </span>
              {i < PASOS.length - 1 && (
                <span className={`h-px flex-1 ${i < paso ? "bg-marca" : "bg-borde"}`} aria-hidden="true" />
              )}
            </li>
          ))}
        </ol>

        {alarma && paso > 0 && (
          <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-red-900" data-alarma>
            <p className="text-sm font-semibold">Busca atención médica ahora</p>
            <p className="mt-1 text-sm">{alarma}</p>
            <div className="mt-3 flex flex-col gap-2">
              <BotonesDeLlamada compacto />
              <BotonesDeMapa />
            </div>
          </div>
        )}

        {/* Paso 1: por pantallas cortas (tipo de consulta, datos, motivo, medidas y relato) */}
        {paso === 0 && (
          <>
            <nav aria-label="Pantallas del paso 1" className="flex items-center gap-1.5" data-pantallas>
              {pantallas.map(([id, nombre], i) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => irAPantalla(id)}
                  aria-label={`Ir a: ${nombre}`}
                  aria-current={id === pantalla ? "step" : undefined}
                  className="group flex h-8 flex-1 items-center rounded-full focus:outline-none focus:ring-4 focus:ring-marca/25"
                >
                  <span
                    className={`block h-2 w-full rounded-full transition-colors ${
                      i <= indicePantalla ? "bg-marca" : "bg-slate-300 group-hover:bg-slate-400"
                    }`}
                  />
                </button>
              ))}
            </nav>
            <p className="-mt-3 text-sm text-slate-700">
              {indicePantalla + 1} de {pantallas.length} ·{" "}
              <span className="font-medium text-tinta">{pantallas[indicePantalla][1]}</span>
            </p>

            <div key={pantalla} className="animar-entrada flex flex-col gap-5">
              {pantalla === "tipo" && (
                <>
                  <a
                    href="/emergencia"
                    className="flex min-h-16 items-center gap-3 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-red-950 transition hover:bg-red-100 focus:outline-none focus:ring-4 focus:ring-red-700/25"
                    data-boton-emergencia
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-700 text-xl font-bold text-white" aria-hidden="true">
                      !
                    </span>
                    <span className="min-w-0 leading-snug">
                      <span className="block text-base font-semibold">Es una emergencia</span>
                      <span className="block text-sm text-red-900">Llamar a una ambulancia o ir al hospital más cercano</span>
                    </span>
                  </a>
                  <section className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-4 text-amber-950" data-aviso-privacidad>
                    <h2 className="text-base font-semibold">Si es una consulta normal, sigue aquí. Antes, ten en cuenta:</h2>
                    <ul className="mt-3 flex flex-col gap-3 text-base leading-snug">
                      <li className="flex gap-3">
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-200 text-sm font-bold" aria-hidden="true">
                          1
                        </span>
                        <span>
                          <strong className="font-semibold">No es un médico ni da diagnósticos.</strong> Solo ordena lo
                          que te pasa en una ficha.
                        </span>
                      </li>
                      <li className="flex gap-3">
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-200 text-sm font-bold" aria-hidden="true">
                          2
                        </span>
                        <span>
                          <strong className="font-semibold">Tu ficha la ves tú</strong> y quien tú elijas: nadie la recibe
                          si no la envías. No se guarda en ningún servidor.
                        </span>
                      </li>
                      <li className="flex gap-3">
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-200 text-sm font-bold" aria-hidden="true">
                          3
                        </span>
                        <span>
                          <strong className="font-semibold">Tu nombre y tu teléfono no salen de tu celular.</strong> Lo
                          que cuentas pasa por la IA de Google solo para ordenarlo.
                        </span>
                      </li>
                    </ul>
                  </section>
                  <SelectorDeModo modo={modo} onElegir={elegirModo} deshabilitado={cargando} />
                  <SelectorQuienLlena valor={quienLlena} onElegir={setQuienLlena} deshabilitado={cargando} />
                  {esControl && guardada && (
                    <FichaGuardada registro={guardada} onBorrar={borrarGuardada} onCambiarBase={cambiarBase} />
                  )}
                  {esControl && !guardada && (
                    <p className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
                      {estadoGuardado === "borrada"
                        ? "Borramos la ficha guardada. "
                        : "No hay una ficha guardada en este teléfono. "}
                      Puedes continuar igual: te preguntaremos lo necesario.
                    </p>
                  )}
                </>
              )}

              {pantalla === "datos" && (
                <section className={tarjeta}>
                  <h2 className="text-lg font-semibold">{porOtraPersona ? "Datos del paciente" : "Tus datos"}</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    {porOtraPersona
                      ? "El nombre, el municipio y el contacto del paciente no se envían a la IA: solo van en la ficha."
                      : "Tu nombre, tu municipio y tu contacto no se envían a la IA: solo van en la ficha para tu médico."}
                  </p>
                  <DatosGenerales datos={datos} onChange={cambiarDato} />
                </section>
              )}

              {pantalla === "motivo" && (
                <>
                  <MotivoDeConsulta motivo={motivo} onCambiar={setMotivo} deshabilitado={cargando} />
                  <section className={tarjeta}>
                    <h2 className="text-lg font-semibold">
                      ¿Dónde te molesta? <span className="text-sm font-normal text-slate-600">(opcional)</span>
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">Toca una o varias partes del cuerpo.</p>
                    <MapaDelCuerpo elegidos={lugares} onCambiar={setLugares} titulo="" deshabilitado={cargando} />
                  </section>
                </>
              )}

              {pantalla === "medidas" && (
                <section className={tarjeta} data-mediciones>
                  <h2 className="text-lg font-semibold">
                    ¿Te mediste algo en casa? <span className="text-sm font-normal text-slate-600">(opcional)</span>
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Si tienes termómetro, tensiómetro o glucómetro, anota lo que marcó. Si no, toca Siguiente.
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-4">
                    {MEDICIONES.map((m) => (
                      <div key={m.id}>
                        <label htmlFor={`medicion-${m.id}`} className={etiqueta}>
                          {m.etiqueta} <span className="font-normal text-slate-600">({m.unidad})</span>
                        </label>
                        <input
                          id={`medicion-${m.id}`}
                          type="text"
                          inputMode={m.modo}
                          maxLength={12}
                          value={mediciones[m.id] ?? ""}
                          onChange={(e) => setMediciones((v) => ({ ...v, [m.id]: e.target.value }))}
                          placeholder={m.ejemplo}
                          className={campo}
                        />
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {pantalla === "relato" && (
                <section className={tarjeta}>
                  <h2 className="text-lg font-semibold">
                    {esControl
                      ? PREGUNTA_DE_CONTROL
                      : porOtraPersona
                        ? motivo.eleccion
                          ? "Ahora cuéntenos qué le pasó al paciente"
                          : "Cuéntenos qué le sucede al paciente"
                        : motivo.eleccion
                          ? "Ahora cuéntanos qué pasó"
                          : "Cuéntanos qué te sucede"}
                  </h2>
                  {relatoOpcional && (
                    <p
                      className="mt-3 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-base text-teal-900"
                      data-relato-opcional
                    >
                      Ya tenemos lo principal: el motivo{lugares.length > 0 ? ", dónde molesta" : ""}
                      {motivo.intensidad ? " y qué tan fuerte es" : ""}. Contar qué pasó es opcional; puedes continuar sin
                      relato.
                    </p>
                  )}
                  <p className="mt-1 mb-4 text-sm text-slate-600">
                    {esControl
                      ? "Cuéntanos si mejoraste, si algo cambió y si pudiste seguir las indicaciones. Puedes grabar un audio, escribirlo, o ambos."
                      : "Habla como se lo contarías a tu médico: qué sientes, desde cuándo y qué has hecho. Puedes grabar un audio, escribirlo, o ambos."}
                  </p>
                  {esControl && (
                    <EscalaOpciones
                      id="evolucion"
                      titulo="Comparado con tu consulta anterior, te sientes:"
                      opciones={ESCALA_EVOLUCION}
                      valor={evolucionElegida}
                      onCambiar={setEvolucionElegida}
                      deshabilitado={cargando}
                    />
                  )}
                  <div className={esControl ? "mt-4" : ""}>
                    <Grabadora audio={audio} onAudio={setAudio} deshabilitada={cargando} />
                  </div>
                  <label htmlFor="texto" className={`${etiqueta} mt-4`}>
                    O escríbelo aquí
                  </label>
                  <textarea
                    id="texto"
                    rows={4}
                    maxLength={4000}
                    value={texto}
                    onChange={(e) => setTexto(e.target.value)}
                    placeholder={
                      esControl
                        ? "Ejemplo: el dolor bajó mucho, pero a veces me da en la noche. Tomé la medicina como me dijeron..."
                        : "Ejemplo: desde hace tres días tengo dolor de cabeza por las tardes..."
                    }
                    className={campo}
                  />
                </section>
              )}
            </div>

            {error && (
              <p role="alert" className="text-sm font-medium text-red-700">
                {error}
              </p>
            )}
            <div className="flex gap-3">
              {indicePantalla > 0 && (
                <button
                  type="button"
                  onClick={() => moverPantalla(-1)}
                  disabled={cargando}
                  className={`${botonSecundario} flex-1`}
                >
                  Atrás
                </button>
              )}
              {pantalla === "relato" ? (
                <button type="button" onClick={analizar} disabled={cargando} className={`${botonPrincipal} flex-[2]`}>
                  {cargando
                    ? "Analizando lo que nos contaste…"
                    : relatoOpcional && !audio && !texto.trim()
                      ? "Continuar sin relato"
                      : "Continuar"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => moverPantalla(1)}
                  disabled={cargando}
                  className={`${botonPrincipal} flex-[2]`}
                >
                  {pantalla === "medidas" && !medicionesTexto
                    ? "Siguiente (no me medí)"
                    : pantalla === "motivo" && !motivo.eleccion
                      ? "Siguiente (prefiero contarlo)"
                      : "Siguiente"}
                </button>
              )}
            </div>
            {cargando && <p className="-mt-2 text-center text-sm text-slate-600">Puede tardar unos segundos.</p>}
          </>
        )}

        {/* Paso 2: entrevista, una pregunta a la vez, en rondas hasta completar la ficha */}
        {paso === 1 && respuesta && (
          <>
            {ronda === 1 && transcripcion && (
              <details className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">
                <summary className="cursor-pointer font-medium text-slate-700">
                  Ver lo que escuchamos de tu relato
                </summary>
                <p className="mt-2 whitespace-pre-wrap text-slate-700">{transcripcion}</p>
              </details>
            )}
            {ronda > 1 && (
              <p className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-900">
                Gracias. Faltan unos datos para completar tu ficha.
              </p>
            )}

            <AvanceDeFicha porcentaje={porcentajeEntrevista} />

            <section key={`${ronda}-${actual}`} className={`${tarjeta} animar-entrada`}>
              <p className="mb-3 text-sm font-medium text-marca" data-animo>
                {mensajeDeAnimo({ actual, total: preguntas.length, ronda })}
              </p>
              <div className="flex items-center gap-3">
                <p className="shrink-0 text-sm font-medium text-teal-800">
                  Pregunta {actual + 1} de {preguntas.length}
                  {ronda > 1 && <span className="text-slate-600"> · ronda {ronda}</span>}
                </p>
                <div className="flex flex-1 gap-1" aria-hidden="true">
                  {preguntas.map((_, i) => (
                    <span
                      key={i}
                      className={`h-1 flex-1 rounded-full ${i <= actual ? "bg-teal-700" : "bg-slate-200"}`}
                    />
                  ))}
                </div>
              </div>

              <h2 className="mt-4 text-2xl leading-snug font-semibold" aria-live="polite">
                {preguntas[actual].pregunta}
              </h2>
              <BotonEscuchar texto={preguntas[actual].pregunta} />

              <div className="mt-5">
                <Grabadora
                  key={`${ronda}-${actual}`}
                  audio={respuesta.audio}
                  onAudio={(nuevo) => cambiarRespuesta(actual, { audio: nuevo })}
                  deshabilitada={cargando}
                  maxSegundos={SEGUNDOS_POR_RESPUESTA}
                />
              </div>
              {campoActual === "localizacion" && (
                <MapaDelCuerpo
                  titulo="Toca dónde es"
                  elegidos={elegidas}
                  onCambiar={(lista) => cambiarRespuesta(actual, { texto: lista.join(", ") })}
                  deshabilitado={cargando}
                />
              )}
              {campoActual === "intensidad" && (
                <EscalaNumerica
                  id="intensidad-pregunta"
                  titulo="Toca un número del 1 al 10"
                  valor={leerIntensidad(respuesta.texto)}
                  onCambiar={(n) =>
                    cambiarRespuesta(actual, {
                      texto: n ? ponerIntensidad(respuesta.texto, n) : respuesta.texto.replace(/^\s*\d{1,2} de 10[.,;]?\s*/, ""),
                    })
                  }
                  deshabilitado={cargando}
                />
              )}
              {opcionesActuales && (
                <div className="mt-4">
                  <p className={etiqueta}>Toca lo que aplique</p>
                  <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Opciones">
                    {opcionesActuales.map((opcion) => {
                      const elegida = elegidas.includes(opcion);
                      return (
                        <button
                          key={opcion}
                          type="button"
                          aria-pressed={elegida}
                          onClick={() => marcarOpcion(opcion)}
                          className={`min-h-10 rounded-full border px-3.5 text-sm font-medium transition focus:outline-none focus:ring-4 focus:ring-marca/25 ${
                            elegida ? "border-marca bg-marca text-white" : "border-borde bg-white text-tinta hover:bg-slate-50"
                          }`}
                        >
                          {opcion}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
              {CAMPOS_GINECO.includes(campoActual) && (
                <p className="mt-4 rounded-xl border border-borde bg-slate-50 px-4 py-3 text-sm text-slate-700" data-por-que>
                  {POR_QUE_GINECO}
                </p>
              )}
              {pideDetalle && (
                <p
                  role="status"
                  className="mt-4 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-900"
                  data-repregunta
                >
                  {AYUDAS[campoActual]?.repregunta ?? REPREGUNTA_GENERAL} Escríbelo o grábalo; si prefieres no
                  decirlo, toca Siguiente otra vez.
                </p>
              )}
              <label htmlFor="respuesta" className={`${etiqueta} mt-4`}>
                {campoActual === "enfermedades"
                  ? "O escríbelas, con desde cuándo"
                  : campoActual === "intensidad"
                    ? "Si quieres, agrega la medida (grados, cuántas veces)"
                    : "O escribe tu respuesta"}
              </label>
              <textarea
                id="respuesta"
                rows={campoActual === "medicamentos" ? 3 : 2}
                maxLength={1000}
                value={respuesta.texto}
                onChange={(e) => cambiarRespuesta(actual, { texto: e.target.value })}
                placeholder={AYUDAS[campoActual]?.ejemplo}
                className={campo}
              />
              {(campoActual === "medicamentos" || campoActual === "tomado") && (
                <Fotos
                  fotos={fotos}
                  onCambiar={setFotos}
                  tipo="medicamento"
                  titulo="Fotos de tus medicamentos"
                  ayuda="Solo la caja, el frasco o la receta, para que tu médico sepa exactamente cuál tomas. No tomes fotos de personas. Solo van en el PDF: no se envían a la IA ni se guardan."
                  deshabilitado={cargando}
                />
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                {respuestasRapidasPara(campoActual).map((rapida) => (
                  <button
                    key={rapida}
                    type="button"
                    onClick={() => responderRapido(rapida)}
                    disabled={cargando}
                    className={botonChico}
                  >
                    {rapida}
                  </button>
                ))}
              </div>
            </section>

            {error && (
              <p role="alert" className="text-sm font-medium text-red-700">
                {error}
              </p>
            )}
            <button type="button" onClick={() => siguiente()} disabled={cargando} className={botonPrincipal}>
              {cargando ? "Preparando tu ficha…" : esUltima ? "Continuar" : "Siguiente pregunta"}
            </button>
            {(actual > 0 || ronda === 1) && (
              <button type="button" onClick={anteriorPregunta} disabled={cargando} className={botonSecundario}>
                {actual > 0 ? "Pregunta anterior" : "Volver a mi relato"}
              </button>
            )}
          </>
        )}

        {/* Paso 3: la ficha como hoja, editable al tocar, guardado y envío */}
        {paso === 2 && (
          <>
            <section className={`${tarjeta} animar-entrada flex items-center gap-4`} data-lista>
              <svg viewBox="0 0 48 48" className="animar-check h-14 w-14 shrink-0" aria-hidden="true">
                <circle cx="24" cy="24" r="22" className="fill-marca" />
                <path
                  d="M14 25l7 7 13-15"
                  fill="none"
                  stroke="white"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="animar-trazo"
                />
              </svg>
              <div>
                <h2 className="text-xl font-semibold">¡Tu ficha está lista!</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Quedó {porcentajeFinal}% completa
                  {fotos.length > 0 && ` y con ${fotos.length} ${fotos.length === 1 ? "foto" : "fotos"}`}. Revísala y
                  envíala a tu médico.
                </p>
              </div>
            </section>
            <p className="text-sm text-slate-600">
              Así la verá tu médico. Toca cualquier dato para corregirlo o completarlo.
            </p>

            <HojaDeFicha
              modo={modo}
              anterior={anterior}
              datos={datos}
              onDato={cambiarDato}
              ficha={ficha}
              onFicha={(id, valor) => setFicha((f) => ({ ...f, [id]: valor }))}
              fecha={fecha}
              fotos={fotos}
              destino={destino}
              llenadaPor={llenadaPor}
            />

            <section className={tarjeta}>
              <h2 className="text-lg font-semibold">
                {destino ? `Envíala a ${destino.para}` : "Envíala a tu médico"}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {enlaceWhatsAppDestino
                  ? "Con un toque se abre WhatsApp con la ficha lista para ese número. También puedes compartir el PDF."
                  : "Al compartir se abre WhatsApp, tu correo u otra app con el PDF adjunto."}
              </p>
              <div className="mt-4 flex flex-col gap-3">
                {enlaceWhatsAppDestino && (
                  <a
                    href={enlaceWhatsAppDestino}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={botonPrincipal}
                    data-enviar-destino
                  >
                    Enviar a {destino.para} por WhatsApp
                  </a>
                )}
                <button type="button" onClick={compartirPdf} className={enlaceWhatsAppDestino ? botonSecundario : botonPrincipal}>
                  Compartir PDF
                </button>
                <button type="button" onClick={descargarPdf} className={botonSecundario}>
                  Descargar PDF
                </button>
                <p className="mt-2 text-sm text-slate-600">O envíala como mensaje de texto:</p>
                <div className="grid grid-cols-2 gap-3">
                  <a href={enlaceWhatsApp} target="_blank" rel="noopener noreferrer" className={botonSecundario}>
                    WhatsApp
                  </a>
                  <a href={enlaceCorreo} className={botonSecundario}>
                    Correo
                  </a>
                </div>
              </div>
              {aviso && (
                <p role="status" className="mt-3 text-sm text-slate-700">
                  {aviso}
                </p>
              )}
            </section>

            <section className={tarjeta}>
              <h2 className="text-lg font-semibold">Para tu próxima consulta</h2>
              {estadoGuardado === "guardada" ? (
                <>
                  <p className="mt-1 text-sm text-slate-700" role="status">
                    Listo, quedó guardada en este teléfono. La próxima vez elige “Control o seguimiento” y
                    retomaremos desde aquí.
                  </p>
                  <button type="button" onClick={borrarGuardada} className={`${enlace} mt-3`}>
                    Borrar mi ficha guardada
                  </button>
                </>
              ) : (
                <>
                  <p className="mt-1 text-sm text-slate-600">
                    Guarda tus datos generales, enfermedades, alergias, medicamentos y un resumen de esta
                    consulta en tu historial, solo en este teléfono. No se envían a ningún servidor y puedes borrarlos cuando
                    quieras.
                  </p>
                  <button type="button" onClick={guardarEnTelefono} className={`${botonSecundario} mt-4`}>
                    Guardar en este teléfono
                  </button>
                  {estadoGuardado === "error" && (
                    <p role="alert" className="mt-2 text-sm text-red-700">
                      Este navegador no permitió guardar. Revisa que no estés en modo privado.
                    </p>
                  )}
                </>
              )}
            </section>

            <button type="button" onClick={reiniciar} className={botonSecundario}>
              Empezar una ficha nueva
            </button>
          </>
        )}

        <footer className="flex flex-col gap-2 pb-4 text-center text-sm text-slate-600">
          <p>
            Tu relato y tus respuestas se procesan con un servicio de IA (Google Gemini) solo para ordenar la ficha. El
            nombre, el contacto, el municipio y las fotos no se envían. Esta app no guarda tus datos en ningún servidor:
            solo quedan en tu teléfono si tú lo pides.
          </p>
          <p>
            ¿Trabajas en un servicio de salud?{" "}
            <a href="/servicio" className="font-medium text-teal-800 underline underline-offset-2">
              Crea el enlace y el QR para tu sala de espera
            </a>
          </p>
        </footer>
      </div>
    </main>
  );
}
