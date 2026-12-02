// Distribución de los recuadros según el diseño de Figma (cuadrícula de 4 columnas).
//   col, fila:  posición de arriba a la izquierda (empiezan en 1)
//   ancho, alto: cuántas celdas ocupa (por defecto 1)
//   forma:      "estrella" recorta el recuadro con forma de estrella
//   imagen:     ilustración de fondo, dentro de img/
//   cubrir:     true para que la imagen llene todo el recuadro
//   tono:       color de fondo: "rojo", "verde" o "dorado" (los colores se definen en calendario.css)
const DISENO = {
    1:  { col: 1, fila: 1, ancho: 2, alto: 2, imagen: "ornamento.png", cubrir: true, tono: "verde" },
    2:  { col: 3, fila: 1, imagen: "regalo.svg", tono: "verde" },
    3:  { col: 4, fila: 1, imagen: "baston.svg", tono: "dorado" },
    4:  { col: 3, fila: 2, imagen: "campana.svg", tono: "rojo" },
    5:  { col: 4, fila: 2, forma: "estrella", imagen: "copo.svg", tono: "verde" },
    6:  { col: 1, fila: 3, imagen: "media.svg", tono: "dorado" },
    7:  { col: 2, fila: 3, ancho: 3, imagen: "luces.svg", cubrir: true, tono: "verde" },
    8:  { col: 1, fila: 4, forma: "estrella", imagen: "campana.svg", tono: "rojo" },
    9:  { col: 2, fila: 4, imagen: "galleta.svg", tono: "verde" },
    10: { col: 3, fila: 4, imagen: "acebo.svg", tono: "dorado" },
    11: { col: 4, fila: 4, imagen: "guante.svg", tono: "rojo" },
    12: { col: 1, fila: 5, imagen: "corona.svg", tono: "dorado" },
    13: { col: 2, fila: 5, imagen: "copo.svg", tono: "rojo" },
    14: { col: 3, fila: 5, ancho: 2, alto: 2, imagen: "arbol.png", cubrir: true, tono: "rojo" },
    15: { col: 1, fila: 6, imagen: "regalo.svg", tono: "verde" },
    16: { col: 2, fila: 6, forma: "estrella", imagen: "acebo.svg", tono: "dorado" },
    17: { col: 1, fila: 7, imagen: "baston.svg", tono: "verde" },
    18: { col: 2, fila: 7, imagen: "media.svg", tono: "dorado" },
    19: { col: 3, fila: 7, forma: "estrella", imagen: "regalo.svg", tono: "verde" },
    20: { col: 4, fila: 7, imagen: "galleta.svg", tono: "rojo" },
    21: { col: 1, fila: 8, forma: "estrella", imagen: "copo.svg", tono: "rojo" },
    22: { col: 2, fila: 8, imagen: "guante.svg", tono: "dorado" },
    23: { col: 3, fila: 8, imagen: "corona.svg", tono: "rojo" },
    24: { col: 1, fila: 9, ancho: 4, imagen: "regalos.svg", cubrir: true, grande: true, tono: "verde" },
};
