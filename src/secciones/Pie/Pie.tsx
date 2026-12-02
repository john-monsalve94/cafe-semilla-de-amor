// Pie de página
import './Pie.css'
import { FaInstagram} from 'react-icons/fa'
import { AiFillTikTok } from "react-icons/ai";
export default function Pie() {
  return (
    <footer><div className="wrap">
      <div className="foot-cols">
        <div><b>Café Semilla de Amor</b>Tienda de café de especialidad.<br />Café de productores caucanos.</div>
        <div><b>Horario</b>Lunes a viernes 8:00 a. m. a 7:30 p. m.<br />Sábado 11 a. m. a 8 p. m.<br />Domingo 1 p. m. a 7 p. m.</div>
        <div><b>Contacto</b>Pedidos: 313 582 7664 · 313 605 6922<br />Carrera Octava #3-77, Popayán<br /></div>
      </div>
      <div style={{display:'flex', justifyContent:'center', gap:'1rem', marginTop:'1rem'}}>
        
        <a href="https://www.instagram.com/semilladeamorcafe/" target="_blank" rel="noopener noreferrer" aria-label="Instagram de Café Semilla de Amor">
        <FaInstagram style={{ fill: 'url(#grad-instagram)',width: 'clamp(28px, 6vw, 44px)',height: 'clamp(28px, 6vw, 44px)', }}/> 
        </a>
        <a href="https://www.tiktok.com/@semilladeamorcafepopayan" target="_blank" rel="noopener noreferrer" aria-label="TikTok de Café Semilla de Amor">
        <AiFillTikTok  style={{ fill: '#E9C9CD', borderRadius: 8 ,width: 'clamp(28px, 6vw, 44px)',height: 'clamp(28px, 6vw, 44px)',}} />
        </a> 
      </div>
      {/* <div className="wordmark" aria-hidden="true">Semilla de Amor</div> */}
    </div></footer>
  )
}
