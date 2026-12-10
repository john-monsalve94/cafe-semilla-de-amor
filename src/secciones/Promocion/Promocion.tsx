// Ventana emergente con la promoción vigente. Los datos salen de promociones.json.
// Sale a los 3 segundos, una vez por visita, y se apaga sola después de la fecha «hasta».
import { useEffect, useState } from 'react'
import { PROMOCIONES } from '../../datos'
import { img, mostrarEnCarta } from '../../compartido/utilidades'
import s from './Promocion.module.css'

const VISTA = 'promoVista'   // nombre de la anotación en la libreta del navegador

export default function Promocion() {
  const hoy = new Date().toLocaleDateString('en-CA')
  const promo = PROMOCIONES.find(p => hoy <= p.hasta)

  const [abierto, setAbierto] = useState(sessionStorage.getItem(VISTA) === null)
  const [listo, setListo] = useState(false)

  // Espera 3 segundos antes de mostrarse
  useEffect(() => {
    const t = setTimeout(() => setListo(true), 3000)
    return () => clearTimeout(t)
  }, [])

  // Se cierra con la tecla Esc
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') cerrar() }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [])

  function cerrar() {
    setAbierto(false)
    sessionStorage.setItem(VISTA, '1')
  }

  if (!promo || !abierto || !listo) return null
  const destino = promo.pestaña
  const fin = new Date(promo.hasta + 'T00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'long' })

  return (
    <div className={s.fondo} onClick={e => { if (e.target === e.currentTarget) cerrar() }}>
      <div className={s.ventana} role="dialog" aria-modal="true" aria-label="Promoción">
        <button className={s.cerrar} onClick={cerrar} aria-label="Cerrar promoción">✕</button>
        <img src={img(promo.imagen)} alt={promo.texto} />
        {destino && (
          <button className="btn" onClick={() => { cerrar(); mostrarEnCarta(destino) }}>Pedir ahora</button>
        )}
        <p className={s.fin}>Válida hasta el {fin}</p>
      </div>
    </div>
  )
}