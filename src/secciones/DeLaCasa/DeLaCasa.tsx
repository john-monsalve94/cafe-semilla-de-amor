// «De la casa»: los tres productos que llevan el nombre del café, en formato revista.
// Título a la izquierda; a la derecha el primero en grande y los otros dos más pequeños, apilados.
// Las fotos se ven completas, tal cual (sin recorte ni zoom). Con mouse aparece la descripción; en celular se ve siempre.
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { NEGOCIO, PRODUCTOS } from '../../datos'
import Revelar from '../../compartido/Revelar'
import { cop, img, reducirMovimiento, vars } from '../../compartido/utilidades'
import './DeLaCasa.css'

// Foto de cada producto de la casa (están en public/images/casa/).
// Si un producto no tiene foto aquí, la tarjeta muestra su ícono de siempre.
// `forma` es ancho/alto de la foto: la tarjeta toma esa misma forma para que no sobre fondo.
const FOTOS: Record<string, { ruta: string; alt: string; forma: string }> = {
  'Capuchino Semilla de Amor': { ruta: 'images/casa/casa-capuchino.webp', alt: 'Capuchino con arte de corazón y mini wafles con arequipe', forma: '895 / 1120' },
  'Latte Semilla de Amor': { ruta: 'images/casa/casa-latte.webp', alt: 'Latte en taza rosada con arepa', forma: '895 / 1120' },
  'Granizado Semilla de Amor': { ruta: 'images/casa/casa-granizado.webp', alt: 'Granizado de café con crema, el logo de la casa y un wafle', forma: '864 / 1152' },
}

export default function DeLaCasa() {
  // Carrusel del celular: qué tarjeta se ve (para los puntos) y si el cliente ya deslizó (para quitar la pista)
  const pista = useRef<HTMLDivElement>(null)
  const [actual, setActual] = useState(0)
  const [deslizo, setDeslizo] = useState(false)
  const [enVista, setEnVista] = useState(false)

  // La pista se anima cuando el carrusel entra en pantalla, no antes
  useEffect(() => {
    const el = pista.current
    if (!el) return
    const o = new IntersectionObserver(es => { if (es[0].isIntersecting) { setEnVista(true); o.disconnect() } }, { threshold: 0.5 })
    o.observe(el)
    return () => o.disconnect()
  }, [])

  function alDeslizar() {
    const el = pista.current
    if (!el) return
    const ancho = (el.firstElementChild as HTMLElement | null)?.offsetWidth ?? el.clientWidth
    setActual(Math.round(el.scrollLeft / ancho))
    if (el.scrollLeft > 10) setDeslizo(true)
  }

  function irA(k: number) {
    const tarjeta = pista.current?.children[k] as HTMLElement | undefined
    tarjeta?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
  }

  const total = NEGOCIO.HOUSE.length

  // Computador: cada cierto tiempo otra bebida pasa al puesto grande (capuchino → latte → granizado → …).
  // Se pausa mientras el mouse o el teclado están sobre las fotos, para que el cliente pueda leer tranquilo.
  const [destacado, setDestacado] = useState(0)
  const pausa = useRef(false)
  useEffect(() => {
    const escritorio = window.matchMedia('(min-width: 901px)')
    if (reducirMovimiento) return
    const reloj = setInterval(() => {
      if (pausa.current || !escritorio.matches || document.hidden) return
      const cambiar = () => flushSync(() => setDestacado(d => (d + 1) % total))
      // View Transitions: el navegador anima solo el cambio de tamaño y de lugar.
      // Si no lo soporta, el cambio igual ocurre, solo que sin animación.
      if (document.startViewTransition) document.startViewTransition(cambiar)
      else cambiar()
    }, 6000)
    return () => clearInterval(reloj)
  }, [total])
  return (
    <section><div className="wrap">
      <div className="casa">
      {/* Título a la izquierda: así la sección usa todo el ancho sin crecer de alto */}
      <Revelar className="casa-intro">
        <p className="kicker izq">De la casa</p>
        <h2>Los que llevan <em>nuestro nombre</em></h2>
        <p>Tres bebidas creadas aquí, con el sello de Semilla de Amor. Pídelas en la barra o agrégalas a tu pedido desde la carta.</p>
      </Revelar>
      <div className={'picks' + (enVista && !deslizo ? ' asomar' : '')} ref={pista} onScroll={alDeslizar}
        onMouseEnter={() => (pausa.current = true)} onMouseLeave={() => (pausa.current = false)}
        onFocus={() => (pausa.current = true)} onBlur={() => (pausa.current = false)}>
        {NEGOCIO.HOUSE.map((h, k) => {
          const it = PRODUCTOS.find(i => i.n === h.n)
          if (!it) return null
          const foto = FOTOS[it.n]
          const clases = 'pick' + (foto ? ' con-foto' : '') + (k === destacado ? ' grande' : '') + (k === actual ? ' activa' : '')
          return (
            <Revelar como="article" className={clases} retraso={k * 0.14} key={h.n} style={vars({ ...(foto ? { '--forma': foto.forma } : {}), '--orden': String((k - destacado + total) % total), viewTransitionName: 'casa-' + k })}>
              {foto
                ? <img className="foto" src={img(foto.ruta)} alt={foto.alt} loading="lazy" />
                : <div className="circ" dangerouslySetInnerHTML={{ __html: h.icon }} />}
              <div className="velo">
                {/* Número de fondo (solo en celular): 01, 02, 03 */}
                <span className="num" aria-hidden="true">{String(k + 1).padStart(2, '0')}</span>
                <small>{it.g}</small>
                <h3>{it.n}</h3>
                <span className="p">{cop(it.p)}</span>
                {/* Descripción y enlace: con mouse aparecen al pasar encima o al enfocar con el teclado */}
                <div className="extra"><div>
                  {it.d && <p className="desc">{it.d}</p>}
                  <a className="ver" href="#menu">Ver en la carta <span aria-hidden="true">→</span></a>
                </div></div>
              </div>
            </Revelar>
          )
        })}
      </div>
      {/* Solo en celular: puntos para saber en cuál foto va el cliente (tocar uno lleva a esa foto) */}
      <div className="casa-nav" aria-hidden="true">
        <div className="puntos">
          {Array.from({ length: total }, (_, k) => (
            <button key={k} tabIndex={-1} className={k === actual ? 'on' : ''} onClick={() => irA(k)} />
          ))}
        </div>
      </div>
      </div>
    </div></section>
  )
}
