// Contenido del calendario. Este es el único archivo que necesitas editar para llenar los días.
//
// Cada día puede tener:
//   tipo:    "mensaje", "foto", "video", "audio" (nota de voz), "vale" (sobre el cupón) o "reto" (sobre la polaroid)
//   titulo:  el encabezado de la ventana
//   texto:   el mensaje (usa \n para saltar de línea)
//   archivo: solo para "foto", "video" y "audio", por ejemplo "media/dia-2.jpg" o "media/dia-5.mp4"
//            (en "foto" también puede ser una lista: ["media/a.jpg", "media/b.jpg"])
//   portada: opcional para "video": la imagen que se ve antes de darle play
//   dosPaginas, descargar: opcionales para "foto": texto primero y fotos después; botón para guardarlas
//   ilustracion: true para "foto": dibujo de fondo blanco que se funde con la ventana
//   lista:   true para mostrar cada línea del texto como un punto de lista
//   opciones, correcta, acierto, fallo: para "trivia" (correcta debe ser igual a una de las opciones)
//   preguntas: para "preguntas": lista que se pasa una por una, sin respuestas
//   pantallas: para "wrapped": historias a pantalla completa (fondo, arriba, numero, grande, lista, apodos, cancion, foto, fotos, completas, abajo)
//   imagenAcierto, imagenFallo: fotos opcionales del resultado de la trivia
//
// Ejemplos:
//   2: { tipo: "foto",  titulo: "Ese día", texto: "...", archivo: "media/dia-2.jpg" },
//   3: { tipo: "video", titulo: "Para ti", texto: "...", archivo: "media/dia-3.mp4" },
//   4: { tipo: "vale",  titulo: "Un masaje", texto: "Canjéalo cuando quieras." },
//
// Un día que no esté en esta lista muestra un aviso de "todavía estoy preparando esto".

const CONFIG = {
    anio: 2026,
    mes: 12,        // diciembre
    totalDias: 24,
    desbloqueados: [],   // días que se pueden abrir antes de su fecha
};

// Cajón sorpresa: aparece al volver al calendario después de abrir el día 24.
const CAJON = {
    dia: 25,        // desde qué día de diciembre se puede abrir
    titulo: "Feliz cumpleaños de Diosito",
    texto: "Raspa el envoltorio para descubrir tu regalo",
    premio: "Vale por:\nun día de spa y relajación",   // lo que aparece al raspar (usa \n para saltar de línea)
};

const DIAS = {
    1: {
        tipo: "mensaje",
        titulo: "Empieza la navidaaad",
        texto: "Abre un cajonsito cada día y recibe una sorpresa",
    },
    2: {
        tipo: "foto",
        titulo: "Una fotico que solo tú y yo tenemos",
        archivo: "media/dia-2.jpg",
    },
    3: {
        tipo: "vale",
        titulo: "Vale por:",
        texto: "Un matcha latte",
    },
    4: {
        tipo: "mensaje",
        titulo: "Una pregunta para hoy",
        texto: "¿Cuál es tu recuerdo favorito de nosotros?",
    },
    5: {
        tipo: "reto",
        titulo: "Reto del día",
        texto: "Tómate una foto de cómo estás justo ahora y mándamela",
    },
    6: {
        tipo: "foto",
        titulo: "¿Recuerdas la primera vez que fui a tu casita?",
        archivo: ["media/dia-6-1.jpg", "media/dia-6-2.jpg", "media/dia-6-3.jpg"],
    },
    7: {
        tipo: "video",
        titulo: "Noche de velitas",
        texto: "No podemos prender velitas juntos, pero encenderé una por ti, porque lo que más quiero en este mundo es que Dios y la Virgen siempre te cuiden y te protejan. Eres mi tesoro más preciado.",
        archivo: "media/dia-7.mp4",
        portada: "media/dia-7.jpg",
    },
    8: {
        tipo: "vale",
        titulo: "Vale por:",
        texto: "Madelo de:\nFresa\nArándano\nGalleta sal marina y cacao\nNutella",
    },
    9: {
        tipo: "mensaje",
        titulo: "Mis deseos contigo",
        lista: true,
        texto: "Poder seguir haciéndote reír.\nMuchos paseítos a tu lado.\nQue me sigas diciendo “amositooo”.\nQue cumplamos todos nuestros sueños.\nQue tengas mucha salud.\nQue acumulemos muchos más recuerdos lindos.",
    },
    10: {
        tipo: "mensaje",
        titulo: "Para cuando tengas un mal día",
        texto: "No dudes nunca del gran amor que siento por ti. Eres la persona más importante de mi vida, ayer, hoy y siempre. Eres mi prioridad #1 y la mujer por la que siempre voy a dar lo mejor de mí y a la que voy a hacer feliz el resto de la vida.",
    },
    11: {
        tipo: "foto",
        titulo: "Nuestras caras más chistosas",
        archivo: ["media/dia-11-1.jpg", "media/dia-11-2.jpg", "media/dia-11-3.jpg"],
    },
    12: {
        tipo: "trivia",
        titulo: "Trivia musical",
        texto: "¿De qué canción es esta parte?\n“Prefiero tus labios a cualquier premio”",
        opciones: ["Reina pepiada", "Yoko", "Griselda"],
        correcta: "Yoko",
        acierto: "kiki du yu lov me....",
        fallo: "kiki du yu heit mi...",
        imagenAcierto: "media/dia-12-acierto.jpg",
        imagenFallo: "media/dia-12-fallo.jpg",
    },
    13: {
        tipo: "mensaje",
        titulo: "Isaías 54:10",
        texto: "“Las montañas podrán cambiar de lugar, los cerros podrán venirse abajo, pero mi amor por ti no cambiará. Siempre estaré a tu lado y juntos viviremos en paz.”",
    },
    14: {
        tipo: "vale",
        titulo: "Vale por:",
        texto: "Ida a ciclovía y desayunito hecho por mí",
    },
    15: {
        tipo: "audio",
        titulo: "Una nota de voz para ti",
        archivo: "media/dia-15.m4a",
    },
    16: {
        tipo: "foto",
        titulo: "Hoy te espera una dulce navidad",
        archivo: "media/dia-20.png",
        ilustracion: true,
    },
    17: {
        tipo: "mensaje",
        titulo: "Hoy es diferente",
        texto: "Hoy el regalito te lo entrego yo ::)",
    },
    18: {
        tipo: "foto",
        titulo: "Navidad, navidad, ácida navidad",
        archivo: "media/dia-21.png",
        ilustracion: true,
    },
    19: {
        tipo: "vale",
        titulo: "Vale por:",
        texto: "Una genovesa yopalense",
    },
    20: {
        tipo: "foto",
        titulo: "Un tulipán de Medellín a Yopal",
        archivo: "media/dia-22.jpg",
        ilustracion: true,
    },
    21: {
        tipo: "preguntas",
        titulo: "Nuestro quiz",
        preguntas: [
            "¿Qué es lo que hago que te hace sentir más amada?",
            "Si nos sacaran de un restaurante, ¿por qué creerías que fue?",
            "¿Qué es algo que esperas que nunca cambie de mí?",
            "¿Qué es lo más raro que hago, pero que ahora te parece normal?",
            "¿Cuándo supiste con certeza que yo te amaba?",
        ],
    },
    22: {
        tipo: "trivia",
        titulo: "Trivia de nosotros",
        texto: "En nuestra primera llamada, ¿para qué me llamaste?",
        opciones: ["Solo para verme", "Para mostrarme algo", "Para mostrarme a Emma"],
        correcta: "Para mostrarme algo",
        acierto: "Si me amaaas",
        fallo: "jmmm así que me odias",
        imagenAcierto: "media/dia-16-acierto.jpg",
        imagenFallo: "media/dia-16-fallo.jpg",
    },
    23: {
        tipo: "foto",
        titulo: "Nuestras fotos en videollamada",
        archivo: ["media/dia-23-1.jpg", "media/dia-23-2.jpg", "media/dia-23-3.jpg", "media/dia-23-4.jpg", "media/dia-23-5.jpg"],
    },
    24: {
        tipo: "wrapped",
        titulo: "Feliz Nochebuena",
        texto: "¿Preparada para nuestro amor-wrapped 2026?",
        musica: "media/dia-24-cancion.mp3",
        // fondo: "vino", "rosa", "cafe", "ciruela" o "verde"
        pantallas: [
            { fondo: "vino", arriba: "Amorcito - Wrapped 2026", foto: "media/dia-24-portada.jpg", abajo: "Toca para avanzar" },
            { fondo: "rosa", arriba: "Desde el 17 de mayo llevamos", numero: 221, abajo: "días siendo tú y yo", fotos: ["media/dia-24-17mayo.jpg"] },
            { fondo: "verde", arriba: "Nos hemos visto", numero: 183, abajo: "días.\nBueno, masomenos jijijij", completas: true, fotos: ["media/dia-24-vistos-1.jpg", "media/dia-24-vistos-2.jpg"] },
            { fondo: "ciruela", arriba: "He pasado viendo tu hermosa carita en videollamada", numero: 442, abajo: "horas", completas: true, fotos: ["media/dia-24-llamada-1.jpg", "media/dia-24-llamada-2.jpg"] },
            { fondo: "cafe", arriba: "Entre Medellín y Yopal hay unos", numero: 365, abajo: "kilómetros en línea recta.\nY te amo en cada uno de ellos.", completas: true, fotos: ["media/dia-24-distancia.jpg", "media/dia-24-distancia-2.jpg"] },
            { fondo: "vino", arriba: "Nuestra canción del año", cancion: { titulo: "Reina Pepiada", artista: "Álvaro Díaz", portada: "media/dia-24-album.jpg" } },
            { fondo: "rosa", arriba: "Nuestro top de palabras", lista: [
                { texto: "beshito", foto: "media/dia-24-palabra-1.jpg", completa: true },
                { texto: "de kuales", foto: "media/dia-24-palabra-2.jpg", completa: true },
                { texto: "testaño", foto: "media/dia-24-palabra-3.jpg", completa: true },
                { texto: "metopeche", foto: "media/dia-24-palabra-4.jpg", completa: true },
                { texto: "meexploto", foto: "media/dia-24-palabra-5.jpg", completa: true },
            ] },
            { fondo: "verde", arriba: "Nuestros apodos", arbol: true, apodos: ["sushi burrito", "muffin burrito", "papatin", "amosito", "papa mala", "papita"] },
            { fondo: "ciruela", arriba: "Mi top 3 de ti", lista: ["Tu carita hermosa", "Tu voz mimada", "Tu espontaneidad"], completas: true, fotos: ["media/dia-24-top3.jpg"] },
            { fondo: "cafe", arriba: "Colección de fotos random", album: [
                { src: "media/dia-24-random-01.jpg", pos: "50% 82%" },
                { src: "media/dia-24-random-02.jpg", pos: "50% 45%" },
                { src: "media/dia-24-random-03.jpg", pos: "50% 62%" },
                { src: "media/dia-24-random-04.jpg", pos: "50% 30%" },
                { src: "media/dia-24-random-05.jpg", pos: "50% 45%" },
                { src: "media/dia-24-random-06.jpg", pos: "50% 35%" },
                { src: "media/dia-24-random-07.jpg", pos: "50% 25%" },
                { src: "media/dia-24-random-08.jpg", pos: "50% 25%" },
                { src: "media/dia-24-random-09.jpg", pos: "50% 50%" },
                { src: "media/dia-24-random-10.jpg", pos: "65% 50%" },
                { src: "media/dia-24-random-11.jpg", pos: "50% 35%" },
                { src: "media/dia-24-random-12.jpg", pos: "50% 35%" },
            ], abajo: "Toca una para verla" },
            // Mapa: x, y es el sitio real; dx, dy corre el pin para que no se monten.
            { fondo: "verde", arriba: "Nuestros lugares en Medellín", mapa: [
                { nombre: "Mozzafiato", x: 97.2, y: 42.0, dx: 52, dy: -12, fotos: ["media/dia-24-mozzafiato-1.jpg", "media/dia-24-mozzafiato-2.jpg", "media/dia-24-mozzafiato-3.jpg", "media/dia-24-mozzafiato-4.jpg", "media/dia-24-mozzafiato-5.jpg"] },
                { nombre: "Palma Grande", x: 227.5, y: 151.7, dx: 0, dy: 0, fotos: ["media/dia-24-palmagrande-1.jpg", "media/dia-24-palmagrande-2.jpg", "media/dia-24-palmagrande-3.jpg", "media/dia-24-palmagrande-4.jpg", "media/dia-24-palmagrande-5.jpg"] },
                { nombre: "El Centro", x: 200.7, y: 29.9, dx: 40, dy: 6, fotos: ["media/dia-24-centro-1.jpg", "media/dia-24-centro-2.jpg", "media/dia-24-centro-3.jpg", "media/dia-24-centro-4.jpg"] },
                { nombre: "Clandestino", x: 189.4, y: 179.7, dx: 12, dy: 34, fotos: ["media/dia-24-clandestino-1.jpg", "media/dia-24-clandestino-2.jpg"] },
                { nombre: "UPB", x: 118.6, y: 62.6, dx: -55, dy: 6, fotos: ["media/dia-24-upb-1.jpg", "media/dia-24-upb-2.jpg", "media/dia-24-upb-3.jpg", "media/dia-24-upb-4.jpg", "media/dia-24-upb-5.jpg", "media/dia-24-upb-6.jpg", "media/dia-24-upb-7.jpg", "media/dia-24-upb-8.jpg", "media/dia-24-upb-9.jpg"] },
                { nombre: "Unicentro", x: 127.9, y: 66.5, dx: 52, dy: 22, fotos: ["media/dia-24-unicentro-1.jpg", "media/dia-24-unicentro-2.jpg", "media/dia-24-unicentro-3.jpg", "media/dia-24-unicentro-4.jpg", "media/dia-24-unicentro-5.jpg"] },
                { nombre: "Viva Envigado", x: 110.1, y: 317.7, dx: -45, dy: -30, fotos: ["media/dia-24-viva-1.jpg", "media/dia-24-viva-2.jpg", "media/dia-24-viva-3.jpg", "media/dia-24-viva-4.jpg", "media/dia-24-viva-5.jpg", "media/dia-24-viva-6.jpg", "media/dia-24-viva-7.jpg", "media/dia-24-viva-8.jpg", "media/dia-24-viva-9.jpg"] },
                { nombre: "City Plaza", x: 180.1, y: 366.7, dx: -35, dy: 26, fotos: ["media/dia-24-cityplaza-1.jpg", "media/dia-24-cityplaza-2.jpg", "media/dia-24-cityplaza-3.jpg", "media/dia-24-cityplaza-4.jpg", "media/dia-24-cityplaza-5.jpg"] },
                { nombre: "Nativo Arena", x: 192.5, y: 357.8, dx: 42, dy: -34, fotos: ["media/dia-24-nativo-1.jpg", "media/dia-24-nativo-2.jpg", "media/dia-24-nativo-3.jpg", "media/dia-24-nativo-4.jpg", "media/dia-24-nativo-5.jpg", "media/dia-24-nativo-6.jpg", "media/dia-24-nativo-7.jpg", "media/dia-24-nativo-8.jpg", "media/dia-24-nativo-9.jpg", "media/dia-24-nativo-10.jpg", "media/dia-24-nativo-11.jpg", "media/dia-24-nativo-12.jpg"] },
            ], abajo: "Toca un punto" },
            { fondo: "vino", arriba: "La estrella invitada:", grande: "Nuestra hija, Emma!!!", collage: true,
              fotos: ["media/dia-24-emma-2.jpg", "media/dia-24-emma-1.jpg", "media/dia-24-emma-3.jpg", "media/dia-24-emma-4.jpg", "media/dia-24-emma-5.jpg"] },
            { fondo: "verde", grande: "Feliz Navidad, amor", video: "media/dia-24-mensaje.mp4", portada: "media/dia-24-mensaje.jpg" },
        ],
    },
};
