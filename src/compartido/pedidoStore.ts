// Memoria compartida del pedido. El catálogo y la guía agregan cafés aquí y la sección Pedido los muestra.
// Si quitas la sección Pedido, el resto de la página sigue funcionando.
import { useSyncExternalStore } from "react";
import { CAFES } from "../datos";

/** Café en bolsa: se elige variedad y tamaño */
export interface FilaCafe {
  tipo: "cafe";
  id: string;
  size: number;
  qty: number;
}
/** Producto de la carta (capuchino, wafle, suscripción…): nombre y precio fijos */
export interface FilaCarta {
  tipo: "carta";
  nombre: string;
  precio: number;
  suscripcion: boolean;
  qty: number;
}
/** Una fila del pedido es una de las dos */
export type Fila = FilaCafe | FilaCarta;

// El pedido empieza vacío: solo aparece lo que la persona elige
let filas: Fila[] = [];
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((f) => f());

const primerTamano = (id: string) =>
  Number(Object.keys(CAFES.find((c) => c.id === id)!.prices)[0]);
const cafe = (id: string) => CAFES.find((c) => c.id === id)!;
export const pedido = {
  // Si ese café (con ese tamaño) ya está en el pedido, suma una unidad en vez de repetir la fila
  // Si no se dice el tamaño, se agrega el más pequeño (así lo usaba el catálogo antes)
  agregar(id: string, size = primerTamano(id)) {
    const donde = filas.findIndex(
      (f) => f.tipo === "cafe" && f.id === id && f.size === size,
    );
    filas =
      donde >= 0
        ? filas.map((f, i) =>
            i === donde ? { ...f, qty: Math.min(50, f.qty + 1) } : f,
          )
        : [...filas, { tipo: "cafe", id, size, qty: 1 }];
    avisar();
  },
    // Agrega un producto de la carta. Si ya está en el pedido, suma una unidad
  agregarCarta(nombre: string, precio: number, suscripcion = false) {
    const donde = filas.findIndex(
      (f) => f.tipo === "carta" && f.nombre === nombre,
    );
    filas =
      donde >= 0
        ? filas.map((f, i) =>
            i === donde ? { ...f, qty: Math.min(50, f.qty + 1) } : f,
          )
        : [...filas, { tipo: "carta", nombre, precio, suscripcion, qty: 1 }];
    avisar();
  },
  quitar(k: number) {
    filas = filas.filter((_, i) => i !== k);
    avisar();
  },
  sumar(k: number, delta: number) {
    filas = filas.map((f, i) =>
      i === k ? { ...f, qty: Math.max(1, Math.min(50, f.qty + delta)) } : f,
    );
    avisar();
  },
  cambiarCafe(k: number, cambio: Partial<Omit<FilaCafe, 'tipo'>>) {
    filas = filas.map((f, i) => {
      if (i !== k || f.tipo !== 'cafe') return f;
      const nueva = { ...f, ...cambio };
      if (cambio.id) nueva.size = primerTamano(cambio.id);
      return nueva;
    });
    avisar();
  },
};
// Texto y subtotal de cada fila: lo usan el tiquete, el mensaje de WhatsApp y el resumen de la carta
export const lineas = (lista: Fila[]) =>
  lista.map((f) =>
    f.tipo === "cafe"
      ? {
          txt: `${f.qty} × Café ${cafe(f.id).name} ${f.size} g`,
          sub: cafe(f.id).prices[f.size] * f.qty,
          suscripcion: false,
        }
      : {
          txt: `${f.qty} × ${f.nombre}`,
          sub: f.precio * f.qty,
          suscripcion: f.suscripcion,
        },
  );
export const usePedido = () =>
  useSyncExternalStore(
    (cb) => {
      oyentes.add(cb);
      return () => {
        oyentes.delete(cb);
      };
    },
    () => filas,
  );
