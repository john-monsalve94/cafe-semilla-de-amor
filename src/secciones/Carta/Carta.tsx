// La carta de la cafetería: pestañas por categoría, buscador y botón «+» para agregar al pedido.
// Los talleres no van al pedido (tienen fecha y cupos): llevan un botón para reservar por WhatsApp.
import { useEffect, useState } from 'react'
import { MENU, NEGOCIO, PRODUCTOS } from '../../datos'
import type { ItemCarta } from '../../datos/tipos'
import Encabezado from '../../compartido/Encabezado'
import { lineas, pedido, usePedido } from '../../compartido/pedidoStore'
import { cop, irA, MOSTRAR_EN_CARTA, norm, reducirMovimiento } from '../../compartido/utilidades'
import './Carta.css'

const TALLERES = 'Talleres', SUSCRIPCION = 'Suscripción'

/** Un producto con su botón. Guarda su propio estado de «Agregado ✓» por un momento */
function Item({ item: [n, p, d], tab, senalado = false }: { item: ItemCarta; tab: string; senalado?: boolean }) {
  const [agregado, setAgregado] = useState(false)
  useEffect(() => {
    if (!agregado) return
    const t = setTimeout(() => setAgregado(false), 1400)
    return () => clearTimeout(t)
  }, [agregado])

  const reservar = `https://wa.me/${NEGOCIO.PHONE}?text=${encodeURIComponent(`Hola, quiero reservar cupo en: ${n} (${cop(p)}). ¿Qué fechas tienen?`)}`

  return (
    <li className={'item' + (senalado ? ' senalado' : '')} data-producto={n}>
      {senalado && <span className="es-este" aria-hidden="true">¡Es este! Toca + para pedirlo</span>}
      <span className="name">{n}{d && <small>{d}</small>}</span>
      <span className="dots" /><span className="price">{cop(p)}</span>
      {tab === TALLERES
        ? <a className="add reservar" href={reservar} target="_blank" rel="noopener noreferrer" aria-label={`Reservar ${n} por WhatsApp`}>Reservar</a>
        : <button type="button" className={'add' + (agregado ? ' ok' : '')} aria-label={`Agregar ${n} al pedido`}
            onClick={() => { pedido.agregarCarta(n, p, tab === SUSCRIPCION); setAgregado(true) }}>
            <span aria-hidden="true">{agregado ? '✓' : '+'}</span>
          </button>}
    </li>
  )
}

export default function Carta() {
  const pestañas = Object.keys(MENU)
  const [tab, setTab] = useState(pestañas[0])
  const [q, setQ] = useState('')
  const buscado = q.trim()
  const filas = usePedido()
  const unidades = filas.reduce((a, f) => a + f.qty, 0)
  const total = lineas(filas).reduce((a, l) => a + l.sub, 0)
  // Producto que otra sección pidió mostrar (por ejemplo, al tocar una foto de «De nuestra cocina»)
  const [senalado, setSenalado] = useState('')

  // Escucha el aviso «mostrar en la carta»: abre la pestaña del producto y lo señala
  useEffect(() => {
    const mostrar = (e: Event) => {
      const nombre = (e as CustomEvent<string>).detail
      const prod = PRODUCTOS.find(x => x.n === nombre)
      if (MENU[nombre]) { setQ(''); setTab(nombre); irA('menu'); return }
      if (!prod) { irA('menu'); return }
      setQ(''); setTab(prod.tab); setSenalado(nombre)
    }
    window.addEventListener(MOSTRAR_EN_CARTA, mostrar)
    return () => window.removeEventListener(MOSTRAR_EN_CARTA, mostrar)
  }, [])

  // Cuando hay un producto señalado: lo centra en pantalla, pone el foco en su «+» y quita la señal después de un rato
  useEffect(() => {
    if (!senalado) return
    const fila = [...document.querySelectorAll<HTMLElement>('#menu [data-producto]')].find(el => el.dataset.producto === senalado)
    fila?.scrollIntoView({ behavior: reducirMovimiento ? 'auto' : 'smooth', block: 'center' })
    fila?.querySelector<HTMLElement>('.add')?.focus({ preventScroll: true })
    const t = setTimeout(() => setSenalado(''), 4200)
    return () => clearTimeout(t)
  }, [senalado])

  // Con búsqueda: resultados agrupados (cada producto recuerda su pestaña). Sin búsqueda: los grupos de la pestaña elegida.
  let grupos: [string, { item: ItemCarta; tab: string }[]][]
  if (buscado) {
    const por: Record<string, { item: ItemCarta; tab: string }[]> = {}
    PRODUCTOS.filter(i => !i.cafe && norm(i.n).includes(norm(buscado)))
      .forEach(h => (por[h.g] ||= []).push({ item: [h.n, h.p, h.d], tab: h.tab }))
    grupos = Object.entries(por)
  } else grupos = Object.entries(MENU[tab]).map(([g, lista]) => [g, lista.map(item => ({ item, tab }))])
  const hay = grupos.reduce((a, [, l]) => a + l.length, 0)

  return (
    <section id="menu"><div className="wrap">
      <Encabezado etiqueta="La carta" texto="Precios en pesos colombianos. Toca «+» para agregar al pedido.">Para <em>tomar y compartir</em></Encabezado>
      <div className="menu-layout">
        <div className="menu-side">
          <label htmlFor="q">Buscar en la carta
            <input id="q" type="search" placeholder="Ej. capuchino, V60, arepa" autoComplete="off" value={q} onChange={e => setQ(e.target.value)} />
          </label>
          <div className="tabs" role="tablist">
            {pestañas.map(k => <button type="button" role="tab" key={k} aria-selected={k === tab} onClick={() => { setTab(k); setQ('') }}>{k}</button>)}
          </div>
          {unidades > 0 && (
            <button type="button" className="btn ver-pedido" onClick={() => irA('pedido')}>
              Ver mi pedido · {unidades} {unidades === 1 ? 'producto' : 'productos'} · {cop(total)}
            </button>
          )}
        </div>
        <div>
          {buscado && <p className="res-count">{hay ? `${hay} resultado(s) para "${buscado}"` : `Sin resultados para "${buscado}". Prueba con otra palabra.`}</p>}
          <div className="groups">
            {grupos.map(([g, lista]) => (
              <div className="group" key={g}><h3>{g}</h3>
                <ul>{lista.map(({ item, tab: t }) => <Item key={item[0]} item={item} tab={t} senalado={item[0] === senalado} />)}</ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div></section>
  )
}
