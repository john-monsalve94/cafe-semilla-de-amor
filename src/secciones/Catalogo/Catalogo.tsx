// Catálogo de cafés en bolsa como «vitrina»: un café grande a la vez, con su ficha completa.
// Arriba, «¿Qué se te antoja?» (antes era la sección Guía) escoge el café por ti.
// Abajo, miniaturas para cambiar de café. Los estilos están en Catalogo.module.css (solo de esta sección).
import { useRef, useState, type KeyboardEvent } from 'react'
import { CAFES } from '../../datos'
import type { Cafe } from '../../datos/tipos'
import Encabezado from '../../compartido/Encabezado'
import { pedido } from '../../compartido/pedidoStore'
import { cop, img, irA, vars } from '../../compartido/utilidades'
import s from './Catalogo.module.css'

const CANTIDAD = ['', 'Un café', 'Dos cafés', 'Tres cafés', 'Cuatro cafés', 'Cinco cafés', 'Seis cafés', 'Siete cafés', 'Ocho cafés']
/** Junta clases y quita las vacías */
const clases = (...l: (string | false | undefined)[]) => l.filter(Boolean).join(' ')

/** Separa el texto de «process» en lo que es del proceso y lo que es de la finca (finca y altura) */
function partirProceso(p: Cafe) {
  const partes = p.process.split(' · ')
  const esFinca = (x: string) => /finca|m s\. n\. m\./i.test(x)
  return { proceso: partes.filter(x => !esFinca(x)).join(' · '), finca: partes.filter(esFinca).join(' · ') }
}

/** La imagen del café: la foto de la bolsa completa o, si no hay, su etiqueta sobre fondo vino */
function Imagen({ c, chica = false }: { c: Cafe; chica?: boolean }) {
  if (c.foto) return <img src={img(c.foto)} alt={chica ? '' : `Bolsa del café ${c.name}`} loading={chica ? 'lazy' : undefined} width={750} height={1000} />
  if (c.img) return <img className={s.etiqueta} src={img(c.img)} alt={chica ? '' : `Etiqueta del café ${c.name}`} />
  return null
}

export default function Catalogo() {
  const [actual, setActual] = useState(CAFES[0].id)   // café que se ve en grande
  const [porAntojo, setPorAntojo] = useState(false)   // ¿lo escogió el antojo? (muestra la cinta «Para ti»)
  const [tamano, setTamano] = useState<Record<string, string>>({}) // tamaño elegido por café
  const miniaturas = useRef<HTMLDivElement>(null)

  const c = CAFES.find(x => x.id === actual) ?? CAFES[0]
  const tamanos = Object.entries(c.prices)
  const elegido = tamano[c.id] ?? tamanos[0][0]
  const { proceso, finca } = partirProceso(c)

  const ver = (id: string, antojo: boolean) => { setActual(id); setPorAntojo(antojo) }
  const agregar = () => { pedido.agregar(c.id, Number(elegido)); irA('pedido') }

  // Flechas del teclado en las miniaturas: izquierda / derecha cambian de café
  const teclas = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    const k = CAFES.findIndex(x => x.id === actual)
    const n = (k + (e.key === 'ArrowRight' ? 1 : -1) + CAFES.length) % CAFES.length
    ver(CAFES[n].id, false)
    miniaturas.current?.querySelectorAll<HTMLButtonElement>('button')[n]?.focus()
  }

  return (
    <section id="catalogo"><div className="wrap">
      <Encabezado etiqueta="Café en bolsa" texto={`${CANTIDAD[CAFES.length] ?? CAFES.length + ' cafés'} de origen Cauca, cada uno con su perfil.`}>Catálogo de <em>cafés especiales</em></Encabezado>

      {/* ¿Qué se te antoja? */}
      <div className={s.chips} role="group" aria-label="¿Qué se te antoja?">
        {CAFES.filter(x => x.antojo).map(x => (
          <button type="button" key={x.id} aria-pressed={actual === x.id} onClick={() => ver(x.id, true)}>{x.antojo}</button>
        ))}
      </div>

      {/* Vitrina: la «key» hace que todo se vuelva a animar al cambiar de café */}
      <div className={s.vitrina} key={c.id} aria-live="polite">
        <div className={s.foto} style={vars({ '--band': c.band })}>
          <Imagen c={c} />
          {porAntojo && <span className={s.paraTi}>Para ti</span>}
        </div>

        <div className={s.info}>
          <span className={s.chip}>{c.chip}</span>
          <h3>{c.name}</h3>
          {c.pregunta && <p className={s.pregunta}>{c.pregunta}</p>}
          {c.paraTi && <p className={s.texto}>{c.paraTi}</p>}
          <div className={s.notas}>{c.notas.map(n => <span key={n}>{n}</span>)}</div>

          <dl className={s.ficha}>
            {proceso && <div><dt>Proceso</dt><dd>{proceso}</dd></div>}
            {finca && <div><dt>Finca</dt><dd>{finca}</dd></div>}
            <div><dt>Aroma</dt><dd>{c.aroma}</dd></div>
            {c.acidez && <div><dt>Acidez</dt><dd>{c.acidez}</dd></div>}
          </dl>

          <div className={s.tamanos} role="radiogroup" aria-label="Tamaño">
            {tamanos.map(([g, v]) => (
              <button type="button" disabled={c.agotado} role="radio" key={g} aria-checked={g === elegido} onClick={() => setTamano(t => ({ ...t, [c.id]: g }))}>
                {g} g · <b>{cop(v)}</b>
              </button>
            ))}
          </div>
          { c.agotado? <p className={s.agotado}>Agotado · vuelve pronto</p> : <button className="btn" type="button" onClick={agregar}>Agregar al pedido</button>}
        </div>
      </div>

      {/* Miniaturas para cambiar de café */}
      <div className={s.miniaturas} ref={miniaturas} role="tablist" aria-label="Cafés" onKeyDown={teclas}>
        {CAFES.map(x => (
          <button type="button" role="tab" key={x.id} aria-selected={x.id === actual} tabIndex={x.id === actual ? 0 : -1}
            aria-label={x.name} title={x.name} onClick={() => ver(x.id, false)} style={vars({ '--band': x.band })}>
            <Imagen c={x} chica />
          </button>
        ))}
      </div>
    </div></section>
  )
}
