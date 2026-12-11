// Calculadora de pedido: junta café en bolsa y productos de la carta, muestra el total
// y arma el mensaje de WhatsApp (las suscripciones van en su propio bloque)
import { CAFES, NEGOCIO } from '../../datos'
import Encabezado from '../../compartido/Encabezado'
import { lineas, pedido, usePedido } from '../../compartido/pedidoStore'
import { cop, img, LOGO } from '../../compartido/utilidades'
import './Pedido.css'

const cafe = (id: string) => CAFES.find(c => c.id === id)!

export default function Pedido() {
  const filas = usePedido()
  const detalle = lineas(filas)
  const total = detalle.reduce((a, l) => a + l.sub, 0)

  // Mensaje: primero lo normal, luego las suscripciones aparte para que el café las vea rápido
  const renglon = (l: typeof detalle[number]) => `• ${l.txt} — ${cop(l.sub)}`
  const normales = detalle.filter(l => !l.suscripcion), suscripciones = detalle.filter(l => l.suscripcion)
  const mensaje = ['Hola, quiero hacer este pedido:', ...normales.map(renglon),
    ...(suscripciones.length ? ['', 'Suscripción:', ...suscripciones.map(renglon)] : []),
    '', `Total estimado: ${cop(total)}`].join('\n')

  // Índice original de cada fila: quitar/sumar necesitan la posición en la lista completa
  const conIndice = filas.map((f, k) => ({ f, k }))
  const deCafe = conIndice.filter(x => x.f.tipo === 'cafe')
  const deCarta = conIndice.filter(x => x.f.tipo === 'carta')

  return (
    <section className="band" id="pedido"><div className="wrap">
      <Encabezado etiqueta="Pídelo desde casa" texto="Agrega café en bolsa o productos de la carta. Ves el total al instante y lo envías por WhatsApp.">Arma tu <em>pedido</em></Encabezado>
      <div className="order-grid">
        <div>
          {deCafe.length > 0 && <h3 className="sub-t">Café en bolsa</h3>}
          {deCafe.map(({ f, k }) => f.tipo === 'cafe' && (
            <div className="row" key={k}>
              <label htmlFor={`o-p${k}`}>Variedad
                <select id={`o-p${k}`} value={f.id} onChange={e => pedido.cambiarCafe(k, { id: e.target.value })}>
                  {CAFES.filter(c => !c.agotado).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </label>
              <label htmlFor={`o-s${k}`}>Tamaño
                <select id={`o-s${k}`} value={f.size} onChange={e => pedido.cambiarCafe(k, { size: Number(e.target.value) })}>
                  {Object.keys(cafe(f.id).prices).map(s => <option key={s} value={s}>{s} g</option>)}
                </select>
              </label>
              <label htmlFor={`o-q${k}`}>Cantidad
                <input id={`o-q${k}`} type="number" min={1} max={50} value={f.qty} onChange={e => pedido.cambiarCafe(k, { qty: Math.max(1, Math.min(50, Number(e.target.value) || 1)) })} />
              </label>
              <button className="btn ghost del" type="button" onClick={() => pedido.quitar(k)}>Quitar</button>
            </div>
          ))}

          {deCarta.length > 0 && <h3 className="sub-t">De la carta</h3>}
          {deCarta.map(({ f, k }) => f.tipo === 'carta' && (
            <div className="row row-carta" key={k}>
              <span className="nombre">{f.nombre}{f.suscripcion && <small>Suscripción</small>}</span>
              <div className="qty" role="group" aria-label={`Cantidad de ${f.nombre}`}>
                <button type="button" aria-label="Quitar uno" disabled={f.qty <= 1} onClick={() => pedido.sumar(k, -1)}>−</button>
                <output aria-live="polite">{f.qty}</output>
                <button type="button" aria-label="Agregar uno" onClick={() => pedido.sumar(k, 1)}>+</button>
              </div>
              <span className="precio">{cop(f.precio * f.qty)}</span>
              <button className="btn ghost del" type="button" onClick={() => pedido.quitar(k)}>Quitar</button>
            </div>
          ))}

          <div className="acciones">
            <button className="btn ghost" type="button" onClick={() => pedido.agregar(CAFES.find(c => !c.agotado)!.id)}>+ Agregar café en bolsa</button>
            <a className="btn ghost" href="#menu">+ Agregar de la carta</a>
          </div>
        </div>

        <aside className="ticket" aria-live="polite">
          <div className="t-head"><img src={img(LOGO)} alt="" /><div><b>Tu pedido</b><small>Café Semilla de Amor</small></div></div>
          <div>
            {filas.length === 0
              ? <p className="vacio">Aún no has agregado nada. Elige productos de la carta con el botón «+» o un café en bolsa del catálogo.</p>
              : <>
                  <ul>{normales.map((l, i) => <li key={i}><span>{l.txt}</span><span>{cop(l.sub)}</span></li>)}</ul>
                  {suscripciones.length > 0 && <>
                    <p className="t-sub">Suscripción</p>
                    <ul>{suscripciones.map((l, i) => <li key={i}><span>{l.txt}</span><span>{cop(l.sub)}</span></li>)}</ul>
                  </>}
                  <div className="sum"><span>Total estimado</span><span>{cop(total)}</span></div>
                </>}
            <small className="fine">Precios de la carta. No incluye envío; se confirma por WhatsApp.</small>
          </div>
          {filas.length === 0
            ? <button className="btn" type="button" disabled>Enviar por WhatsApp</button>
            : <a className="btn" href={`https://wa.me/${NEGOCIO.PHONE}?text=${encodeURIComponent(mensaje)}`} target="_blank" rel="noopener noreferrer">Enviar por WhatsApp</a>}
        </aside>
      </div>
    </div></section>
  )
}
