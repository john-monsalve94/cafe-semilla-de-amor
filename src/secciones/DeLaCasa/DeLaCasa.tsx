// «De la casa»: los tres productos que llevan el nombre del café, en formato revista.
// El primero va en grande (a la izquierda) y los otros dos más pequeños, apilados a la derecha.
// Las fotos se ven completas, tal cual (sin recorte ni zoom). Con mouse aparece la descripción; en celular se ve siempre.
import { NEGOCIO, PRODUCTOS } from '../../datos'
import Encabezado from '../../compartido/Encabezado'
import Revelar from '../../compartido/Revelar'
import { cop, img, vars } from '../../compartido/utilidades'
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
  return (
    <section><div className="wrap">
      <Encabezado etiqueta="De la casa">Los que llevan <em>nuestro nombre</em></Encabezado>
      <div className="picks">
        {NEGOCIO.HOUSE.map((h, k) => {
          const it = PRODUCTOS.find(i => i.n === h.n)
          if (!it) return null
          const foto = FOTOS[it.n]
          const clases = 'pick' + (foto ? ' con-foto' : '') + (k === 0 ? ' grande' : '')
          return (
            <Revelar como="article" className={clases} retraso={k * 0.14} key={h.n} style={foto ? vars({ '--forma': foto.forma }) : undefined}>
              {foto
                ? <img className="foto" src={img(foto.ruta)} alt={foto.alt} loading="lazy" />
                : <div className="circ" dangerouslySetInnerHTML={{ __html: h.icon }} />}
              <div className="velo">
                <small>{it.g}</small>
                <h3>{it.n}</h3>
                <span className="p">{cop(it.p)}</span>
                {/* Descripción y enlace: con mouse aparecen al pasar encima o al enfocar con el teclado */}
                <div className="extra"><div>
                  {it.d && <p className="desc">{it.d}</p>}
                  <a className="ver" href="#menu">Ver en la carta →</a>
                </div></div>
              </div>
            </Revelar>
          )
        })}
      </div>
    </div></section>
  )
}
