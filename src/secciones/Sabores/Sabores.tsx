// «De nuestra cocina»: mosaico de fotos (las fotos y sus textos están en datos/sabores.json).
// Si una foto dice qué producto es («carta»), muestra su precio y al tocarla lleva a la carta y lo señala.
import { PRODUCTOS, SABORES } from '../../datos'
import Encabezado from '../../compartido/Encabezado'
import Revelar from '../../compartido/Revelar'
import { cop, img, mostrarEnCarta } from '../../compartido/utilidades'
import './Sabores.css'

export default function Sabores() {
  return (
    <section className="band" id="sabores"><div className="wrap">
      <Encabezado etiqueta="De nuestra cocina">Para <em>acompañar tu café</em></Encabezado>
      <ul className="sabores">
        {SABORES.map((s, k) => {
          const prod = s.carta ? PRODUCTOS.find(p => p.n === s.carta) : undefined
          const foto = <span className="foto"><img src={img(s.img)} alt="" loading="lazy" width={300} height={300} /></span>
          return (
            <Revelar como="li" retraso={(k % 4) * 0.08} key={s.img}>
              {prod ? (
                <button type="button" className="sabor" onClick={() => mostrarEnCarta(prod.n)}
                  aria-label={`${s.texto}, ${cop(prod.p)}. Ver en la carta`}>
                  {foto}
                  {/* Leyenda sobre la foto (en celular también muestra el precio) */}
                  <span className="leyenda" aria-hidden="true">{s.texto}<b>{cop(prod.p)}</b></span>
                  {/* Etiqueta de precio que cuelga al pasar el mouse */}
                  <span className="etiqueta" aria-hidden="true">
                    {prod.tab === 'Duos' && <span className="combo">Combo</span>}
                    <span className="e-nombre">{s.texto}</span>
                    <span className="e-precio">{cop(prod.p)}</span>
                    <span className="e-ir">Ver en la carta →</span>
                  </span>
                </button>
              ) : (
                <figure className="sabor">{foto}<figcaption className="leyenda">{s.texto}</figcaption></figure>
              )}
            </Revelar>
          )
        })}
      </ul>
    </div></section>
  )
}
