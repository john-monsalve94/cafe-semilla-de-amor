// Forma de los datos de los archivos .json (así TypeScript avisa si algo no cuadra)

/** Un producto de la carta: [nombre, precio, descripción opcional] */
export type ItemCarta = [nombre: string, precio: number, descripcion?: string]

export interface Cafe {
  id: string
  name: string
  chip: string
  process: string
  aroma: string
  acidez?: string
  notas: string[]
  band: string
  prices: Record<string, number>
  img?: string           // imagen de la etiqueta (se usa si no hay foto de la bolsa)
  foto?: string          // foto de la bolsa (la que se ve en la tarjeta)
  antojo?: string        // palabra corta para el selector «¿Qué se te antoja?» (Clásico, Dulce…)
  pregunta?: string      // pregunta de la guía, por ejemplo «¿Amas los cafés dulces?»
  paraTi?: string        // por qué ese café es para ti (sale al escoger su antojo)
  agotado?: boolean      // true si se acabó: sale «Agotado» y no se puede pedir
}

export interface Favorito { n: string; icon: string }
export interface Negocio {
  PHONE: string
  HOURS: Record<string, [number, number] | null>
  DAYS: string[]
  HOUSE: Favorito[]
}
/** Foto de «De nuestra cocina». «carta» es el nombre exacto del producto en menu.json (para mostrar el precio y llevar a la carta) */
export interface Foto { img: string; texto: string; carta?: string }

/** Elemento de la lista plana que usan la carta y el chat */
export interface Producto {
  n: string
  p: number
  d?: string
  g: string      // grupo
  tab: string    // pestaña
  cafe?: Cafe    // si es un café en bolsa
}

export interface Promocion {
  imagen: string
  texto: string
  hasta: string
  desde?: string
  pestaña?: string
}
