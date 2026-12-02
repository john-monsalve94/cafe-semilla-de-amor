// Talleres de café y formulario de reserva (la solicitud se envía por WhatsApp).
// Los talleres salen de menu.json, pestaña «Talleres». Si un nombre lleva « · » (por ejemplo
// «Introducción al café · pareja»), los que comparten la primera parte se juntan en una sola tarjeta
// con un selector Individual / Pareja.
// El formulario tiene dos modos:
//  - Taller: se llena solo desde la tarjeta. Solo pide el nombre y qué día (los próximos sábados).
//  - Mesa: pide nombre, fecha, hora y personas, como una reserva normal.
import { useRef, useState, type FormEvent } from 'react'
import { MENU, NEGOCIO } from '../../datos'
import Revelar from '../../compartido/Revelar'
import { fmtH } from '../../compartido/horario'
import { cop, irA, norm, reducirMovimiento, vars } from '../../compartido/utilidades'
import './Talleres.css'

const TALLERES = Object.values(MENU['Talleres'])[0]

/** Una forma de tomar el taller (individual, pareja…) con su nombre completo y su precio */
interface Opcion { nombre: string; modalidad: string; precio: number }
/** Una tarjeta: el taller con sus opciones y los datos de la descripción */
interface Grupo { titulo: string; datos: string[]; opciones: Opcion[] }
/** Lo que la persona escogió en una tarjeta */
interface Eleccion { grupo: Grupo; opcion: Opcion }

// Junta los talleres por la parte del nombre antes de « · » (es como un GROUP BY de SQL)
const GRUPOS: Grupo[] = []
for (const [nombre, precio, descripcion = ''] of TALLERES) {
  const [titulo, modalidad = ''] = nombre.split(' · ')
  let grupo = GRUPOS.find(g => g.titulo === titulo)
  if (!grupo) {
    // De la descripción se quita el aviso de «separa tu cupo»: ese se muestra una sola vez, abajo
    const datos = descripcion.split(' · ').filter(d => d && !norm(d).includes('separa'))
    grupo = { titulo, datos, opciones: [] }
    GRUPOS.push(grupo)
  }
  grupo.opciones.push({ nombre, modalidad, precio })
}

// El aviso para separar el cupo (si alguna descripción lo trae), con la primera letra en mayúscula
const avisoCupo = TALLERES.map(([, , d = '']) => d.split(' · ').find(x => norm(x).includes('separa'))).find(Boolean)
const AVISO = avisoCupo ? avisoCupo[0].toUpperCase() + avisoCupo.slice(1) : ''
// Cuántos días antes hay que separar el cupo: sale del aviso («… 2 días antes»). Si no dice, 1 día.
const DIAS_ANTES = Number(avisoCupo?.match(/(\d+)\s*d[ií]a/)?.[1] ?? 1)

const CANTIDAD = ['', 'Una experiencia', 'Dos experiencias', 'Tres experiencias', 'Cuatro experiencias', 'Cinco experiencias', 'Seis experiencias']
const DIAS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado']

// ── Fechas (siempre con la fecha de Bogotá) ──
const hoyISO = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' })
/** Convierte '2026-12-05' en una fecha a mediodía (así no se corre de día por la zona horaria) */
const aFecha = (iso: string) => new Date(iso + 'T12:00:00Z')
const aISO = (f: Date) => f.toISOString().slice(0, 10)
/** «sábado 5 de diciembre» */
const fechaLarga = (iso: string) => aFecha(iso).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).replace(',', '')
/** '16:30' → '4:30 p. m.' */
const horaBonita = (h: string) => { const [H, M] = h.split(':').map(Number); return fmtH(H + M / 60) }

/** ¿Qué día de la semana es el taller? Lo busca en sus datos («sábados» → 6). Si no dice, devuelve -1 */
const diaDelTaller = (g: Grupo) => DIAS.findIndex(d => g.datos.some(x => norm(x).startsWith(d)))

/** Las próximas fechas de ese día de la semana, respetando los días de anticipación */
function proximas(dia: number, cuantas = 4) {
  const hoy = aFecha(hoyISO())
  const lista: string[] = []
  for (let k = DIAS_ANTES; lista.length < cuantas && k < 60; k++) {
    const f = new Date(hoy.getTime() + k * 86400000)
    if (f.getUTCDay() === dia) lista.push(aISO(f))
  }
  return lista
}

/** Escoge el dibujo de la tarjeta según el nombre del taller */
function Icono({ titulo }: { titulo: string }) {
  const t = norm(titulo)
  if (t.includes('tueste')) return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path className="llama" d="M24 6c2 6 9 9 9 18a9 9 0 0 1-18 0c0-5 3-7 4-11 2 3 2 5 4 6 1-4 0-8 1-13Z" />
      <path className="llama b" d="M24 26c1 3 4 4 4 8a4 4 0 0 1-8 0c0-2 2-4 4-8Z" />
      <path d="M12 42h24" />
    </svg>
  )
  if (t.includes('espresso') || t.includes('capuchino') || t.includes('maquina')) return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="9" y="6" width="30" height="10" rx="3" />
      <path d="M15 16v4h18v-4" />
      <path className="gota" d="M24 22v3" />
      <path d="M16 30h16l-2 9a3 3 0 0 1-3 2h-6a3 3 0 0 1-3-2Z" />
      <path d="M32 32c4 0 4 6 0 6" />
    </svg>
  )
  if (t.includes('catacion')) return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M8 26h26c0 8-6 13-13 13S8 34 8 26Z" />
      <path d="M12 42h18" />
      <g className="cuchara"><ellipse cx="34" cy="12" rx="5" ry="3.4" /><path d="M30.5 14.5 20 23" /></g>
    </svg>
  )
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M10 22h24v6c0 7-5 12-12 12s-12-5-12-12Z" />
      <path d="M34 25c6 0 6 9-1 9" />
      <path className="vapor" d="M17 17c-2-3 2-5 0-8" />
      <path className="vapor b" d="M24 17c-2-3 2-5 0-8" />
    </svg>
  )
}

export default function Talleres() {
  const hoy = hoyISO()
  // null = reservar mesa. Si hay algo, es el taller escogido en una tarjeta.
  const [eleccion, setEleccion] = useState<Eleccion | null>(null)
  const [nombre, setNombre] = useState('')
  const [fecha, setFecha] = useState(hoy)
  const [diaTaller, setDiaTaller] = useState('')
  const [hora, setHora] = useState('16:00')
  const [personas, setPersonas] = useState('2')
  const [error, setError] = useState('')
  // Qué opción (individual o pareja) está elegida en cada tarjeta. Empieza en la primera.
  const [elegida, setElegida] = useState<Record<string, number>>({})
  const campoNombre = useRef<HTMLInputElement>(null)
  const tarjetaReserva = useRef<HTMLDivElement>(null)

  const destello = () => {
    if (!reducirMovimiento) tarjetaReserva.current?.animate(
      [{ boxShadow: '0 0 0 0 rgba(231,199,119,.9)' }, { boxShadow: '0 0 0 14px rgba(231,199,119,0)' }],
      { duration: 1100, delay: 350, easing: 'ease-out' })
  }

  const reservar = (grupo: Grupo, opcion: Opcion) => {
    setEleccion({ grupo, opcion })
    setDiaTaller('')
    setError('')
    irA('reservas', { block: 'center' })
    destello()
    setTimeout(() => campoNombre.current?.focus({ preventScroll: true }), 400)
  }

  /** Cambia individual / pareja en una tarjeta. Si ese taller ya está en la reserva, también se actualiza allá */
  const cambiarModo = (g: Grupo, j: number) => {
    setElegida(e => ({ ...e, [g.titulo]: j }))
    if (eleccion?.grupo.titulo === g.titulo) setEleccion({ grupo: g, opcion: g.opciones[j] })
  }

  const enviar = (e: FormEvent) => {
    e.preventDefault()
    let txt: string
    if (eleccion) {
      const dia = diaDelTaller(eleccion.grupo)
      const cuando = dia >= 0 ? diaTaller : fecha
      if (!cuando) { setError('Escoge el día del taller.'); return }
      const { opcion, grupo } = eleccion
      const detalle = [opcion.modalidad, cop(opcion.precio)].filter(Boolean).join(', ')
      txt = `Hola, quiero reservar el taller ${grupo.titulo} (${detalle}) a nombre de ${nombre}, el ${fechaLarga(cuando)}.`
    } else {
      txt = `Hola, quiero reservar una mesa a nombre de ${nombre}, ${personas} persona(s), el ${fechaLarga(fecha)} a las ${horaBonita(hora)}`  // sin punto final: la hora ya termina en «m.»
    }
    setError('')
    window.open(`https://wa.me/${NEGOCIO.PHONE}?text=${encodeURIComponent(txt)}`, '_blank', 'noopener')
  }

  const dia = eleccion ? diaDelTaller(eleccion.grupo) : -1
  const fechasTaller = dia >= 0 ? proximas(dia) : []

  return (
    <section className="tall" id="talleres"><div className="wrap">
      <header className="tall-head">
        <p className="kicker izq">Talleres</p>
        <h2>Aprende de <em>café</em></h2>
        <p className="intro">{CANTIDAD[GRUPOS.length] ?? `${GRUPOS.length} experiencias`} para vivir el café de cerca, del grano a la taza, guiado por el equipo de Semilla de Amor.</p>
      </header>

      <div className="tall-grid">
        <div>
          <div className="talleres">
            {GRUPOS.map((g, k) => {
              const i = elegida[g.titulo] ?? 0
              const op = g.opciones[i]
              const activo = eleccion?.grupo.titulo === g.titulo
              return (
                <Revelar como="article" className={'tcard' + (activo ? ' activo' : '')} retraso={k * 0.12} key={g.titulo}>
                  <span className="num" aria-hidden="true">{String(k + 1).padStart(2, '0')}</span>
                  <div className="medalla"><Icono titulo={g.titulo} /></div>
                  <h3>{g.titulo}</h3>
                  {g.datos.length > 0 && (
                    <ul className="datos">{g.datos.map(d => <li key={d}>{d}</li>)}</ul>
                  )}

                  {g.opciones.length > 1 ? (
                    <div className="modos" role="group" aria-label={`Modalidad de ${g.titulo}`}>
                      {g.opciones.map((o, j) => (
                        <button type="button" key={o.nombre} aria-pressed={j === i} onClick={() => cambiarModo(g, j)}>
                          <span>{o.modalidad}</span><b>{cop(o.precio)}</b>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="precio"><span>Por persona</span><b>{cop(op.precio)}</b></p>
                  )}

                  <button className="btn gold" type="button" onClick={() => reservar(g, op)}>
                    Reservar
                  </button>
                  {activo && <span className="en-reserva">En tu reserva</span>}
                </Revelar>
              )
            })}
          </div>
          {AVISO && <p className="cupo"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>{AVISO}.</p>}
        </div>

        <div className="card" id="reservas" ref={tarjetaReserva}>
          {/* La «key» hace que el contenido se vuelva a animar cada vez que cambia el modo o el taller */}
          <div className="res-cuerpo" key={eleccion ? eleccion.opcion.nombre : 'mesa'}>
            {eleccion ? (
              <>
                <h3>Reserva tu taller</h3>
                {/* Tiquete con lo que escogió en la tarjeta */}
                <div className="tiquete">
                  <span className="sello" aria-hidden="true">Taller</span>
                  <b className="t-titulo">{eleccion.grupo.titulo}</b>
                  <div className="t-linea">
                    {eleccion.opcion.modalidad && <span className="t-modo">{eleccion.opcion.modalidad}</span>}
                    <span className="t-precio">{cop(eleccion.opcion.precio)}</span>
                  </div>
                  {eleccion.grupo.datos.length > 0 && <small>{eleccion.grupo.datos.join(' · ')}</small>}
                </div>
              </>
            ) : (
              <>
                <h3>Reserva tu mesa</h3>
                <p className="note">¿Quieres un taller? Toca «Reservar» en la tarjeta que te guste.</p>
              </>
            )}

            <form className="res" onSubmit={enviar}>
              <label htmlFor="r-name">Nombre<input id="r-name" ref={campoNombre} required autoComplete="name" placeholder="Tu nombre" value={nombre} onChange={e => setNombre(e.target.value)} /></label>

              {eleccion && fechasTaller.length > 0 ? (
                // Taller: solo los próximos días en que se dicta, como hojas de calendario
                <fieldset className="hojas">
                  <legend>¿Qué {DIAS[dia] === 'sabado' ? 'sábado' : DIAS[dia]}?</legend>
                  <div>
                    {fechasTaller.map((f, n) => {
                      const d = aFecha(f)
                      return (
                        <label key={f} className="hoja" style={vars({ '--d': n * 0.07 + 's' })}>
                          <input type="radio" name="dia-taller" value={f} checked={diaTaller === f} onChange={() => { setDiaTaller(f); setError('') }} />
                          <span className="h-dia">{d.toLocaleDateString('es-CO', { weekday: 'short', timeZone: 'UTC' }).replace('.', '')}</span>
                          <span className="h-num">{d.getUTCDate()}</span>
                          <span className="h-mes">{d.toLocaleDateString('es-CO', { month: 'short', timeZone: 'UTC' }).replace('.', '')}</span>
                        </label>
                      )
                    })}
                  </div>
                </fieldset>
              ) : (
                <div className={eleccion ? '' : 'row2'}>
                  <label htmlFor="r-date">Fecha<input id="r-date" type="date" required min={hoy} value={fecha} onChange={e => setFecha(e.target.value)} /></label>
                  {!eleccion && <label htmlFor="r-time">Hora<input id="r-time" type="time" required value={hora} onChange={e => setHora(e.target.value)} /></label>}
                </div>
              )}

              {!eleccion && (
                <label htmlFor="r-people">Personas
                  <select id="r-people" value={personas} onChange={e => setPersonas(e.target.value)}>{[1, 2, 3, 4, 5, 6].map(n => <option key={n}>{n}</option>)}</select>
                </label>
              )}

              {error && <p className="res-error" role="alert">{error}</p>}
              <button className="btn" type="submit">Enviar por WhatsApp</button>
              {eleccion && <button type="button" className="cambiar" onClick={() => { setEleccion(null); setError('') }}>¿Prefieres reservar una mesa?</button>}
            </form>
          </div>
        </div>
      </div>
    </div></section>
  )
}
