// Distribución de los recuadros según el diseño de Figma (cuadrícula de 4 columnas).
//   col, fila:  posición de arriba a la izquierda (empiezan en 1)
//   ancho, alto: cuántas celdas ocupa (por defecto 1)
//   forma:      "estrella" recorta el recuadro con forma de estrella
//   imagen:     ilustración de fondo, dentro de img/
//   cubrir:     true para que la imagen llene todo el recuadro
//   tono:       color de fondo: "rosa", "cafe", "vino", "ciruela" o "verde" (se definen en calendario.css)
const DISENO = {
    1:  { col: 1, fila: 1, ancho: 2, alto: 2, imagen: "ornamento.png", cubrir: true, tono: "ciruela" },
    2:  { col: 3, fila: 1, imagen: "regalo.svg", tono: "verde" },
    3: { col: 4, fila: 1, imagen: "baston.svg", tono: "ciruela" },
    4:  { col: 3, fila: 2, imagen: "campana.svg", tono: "vino" },
    5:  { col: 4, fila: 2, forma: "estrella", imagen: "copo.svg", tono: "rosa" },
    6:  { col: 1, fila: 3, imagen: "media.svg", tono: "verde" },
    7: { col: 2, fila: 3, ancho: 3, imagen: "luces.svg", cubrir: true, tono: "ciruela" },
    8:  { col: 1, fila: 4, forma: "estrella", imagen: "campana.svg", tono: "vino" },
    9:  { col: 2, fila: 4, imagen: "galleta.svg", tono: "rosa" },
    10: { col: 3, fila: 4, imagen: "acebo.svg", tono: "vino" },
    11: { col: 4, fila: 4, imagen: "guante.svg", tono: "cafe" },
    12: { col: 1, fila: 5, imagen: "corona.svg", tono: "rosa" },
    13: { col: 2, fila: 5, imagen: "copo.svg", tono: "ciruela" },
    14: { col: 3, fila: 5, ancho: 2, alto: 2, imagen: "arbol.png", cubrir: true, tono: "vino" },
    15: { col: 1, fila: 6, imagen: "regalo.svg", tono: "verde" },
    16:{ col: 2, fila: 6, forma: "estrella", imagen: "acebo.svg", tono: "rosa" },
    17: { col: 1, fila: 7, imagen: "baston.svg", tono: "cafe" },
    18: { col: 2, fila: 7, imagen: "media.svg", tono: "ciruela" },
    19: { col: 3, fila: 7, forma: "estrella", imagen: "regalo.svg", tono: "verde" },
    20:{ col: 4, fila: 7, imagen: "galleta.svg", tono: "rosa" },
    21: { col: 1, fila: 8, forma: "estrella", imagen: "copo.svg", tono: "vino" },
    22: { col: 2, fila: 8, imagen: "guante.svg", tono: "rosa" },
    23: { col: 3, fila: 8, imagen: "corona.svg", tono: "vino" },
    24: { col: 1, fila: 9, ancho: 4, imagen: "regalos.svg", cubrir: true, grande: true, tono: "ciruela" },
};
