// Wrapped a pantalla completa, al estilo de las historias: tocar a la derecha avanza
// y en el tercio izquierdo se devuelve. El contenido de las pantallas está en dias.js.
function crearWrapped(pantallas) {
    const nodo = (etiqueta, clase, texto) => {
        const elemento = document.createElement(etiqueta);
        if (clase) elemento.className = clase;
        if (texto) elemento.textContent = texto;
        return elemento;
    };
    const boton = (clase, texto, nombre, accion) => {
        const elemento = nodo("button", clase, texto);
        elemento.type = "button";
        if (nombre) elemento.setAttribute("aria-label", nombre);
        elemento.addEventListener("click", accion);
        return elemento;
    };

    const historia = nodo("dialog", "wrapped");
    const barras = nodo("div", "wrapped-barras");
    pantallas.forEach(() => barras.append(nodo("span")));
    const escena = nodo("div", "wrapped-escena");
    escena.setAttribute("aria-live", "polite");
    let actual = 0;
    let cuadro = 0;

    // El número sube desde cero cada vez que aparece su pantalla.
    function contar(elemento, meta) {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            elemento.textContent = meta;
            return;
        }
        const inicio = performance.now();
        const paso = (ahora) => {
            const avance = Math.min(Math.max((ahora - inicio) / 1400, 0), 1);
            elemento.textContent = Math.round(meta * (1 - (1 - avance) ** 3));
            if (avance < 1) cuadro = requestAnimationFrame(paso);
        };
        elemento.textContent = "0";
        cuadro = requestAnimationFrame(paso);
    }

    // Tarjeta de canción al estilo de un reproductor. Sin portada muestra una nota.
    function tarjetaCancion({ titulo, artista, portada }) {
        const tarjeta = nodo("div", "wrapped-cancion");
        const caratula = nodo(portada ? "img" : "div", "caratula", portada ? "" : "♫");
        if (portada) {
            caratula.src = portada;
            caratula.alt = `Portada de ${titulo}`;
        }
        const datos = nodo("div", "datos");
        datos.append(nodo("p", "nombre", titulo), nodo("p", "artista", artista));
        const barra = nodo("div", "progreso");
        const controles = nodo("div", "controles");
        controles.setAttribute("aria-hidden", "true");
        controles.append(nodo("span", "", "⏮\uFE0E"), nodo("span", "play", "▶\uFE0E"), nodo("span", "", "⏭\uFE0E"));
        tarjeta.append(caratula, datos, barra, controles);
        return tarjeta;
    }

    function pintar() {
        cancelAnimationFrame(cuadro);
        const pantalla = pantallas[actual];
        historia.dataset.fondo = pantalla.fondo;
        [...barras.children].forEach((barra, i) => barra.classList.toggle("vista", i <= actual));

        const piezas = [];
        if (pantalla.arriba) piezas.push(nodo("p", "wrapped-arriba", pantalla.arriba));
        if (pantalla.foto) {
            const foto = nodo("img", "wrapped-foto");
            foto.src = pantalla.foto;
            foto.alt = "";
            piezas.push(foto);
        }
        if (pantalla.numero !== undefined) {
            const numero = nodo("p", "wrapped-numero");
            piezas.push(numero);
            contar(numero, pantalla.numero);
        }
        if (pantalla.grande) piezas.push(nodo("p", "wrapped-grande", pantalla.grande));
        if (pantalla.lista) {
            const lista = nodo("ol", "wrapped-lista");
            // Cada línea es un texto, o { texto, foto, pos, completa } para una minifoto a la derecha.
            pantalla.lista.forEach((dato) => {
                const { texto, foto, pos, completa } = typeof dato === "string" ? { texto: dato } : dato;
                const li = nodo("li", "", texto);
                if (foto) {
                    const mini = nodo("img", completa ? "wrapped-mini completa" : "wrapped-mini");
                    mini.src = foto;
                    mini.alt = "";
                    if (pos) mini.style.objectPosition = pos;
                    li.append(mini);
                }
                lista.append(li);
            });
            piezas.push(lista);
        }
        if (pantalla.cancion) piezas.push(tarjetaCancion(pantalla.cancion));
        if (pantalla.apodos) {
            const apodos = nodo("ul", "wrapped-apodos");
            pantalla.apodos.forEach((apodo) => apodos.append(nodo("li", "", apodo)));
            piezas.push(apodos);
        }
        if (pantalla.abajo) piezas.push(nodo("p", "wrapped-abajo", pantalla.abajo));
        if (pantalla.fotos) {
            // Con "completas" cada marco toma la forma de su foto y quedan de la misma altura.
            const fila = nodo("div", pantalla.completas ? "wrapped-fotos completas" : "wrapped-fotos");
            pantalla.fotos.forEach((dato) => {
                // Cada foto es una ruta, o { src, pos } para elegir qué parte se ve al recortar.
                const { src, pos } = typeof dato === "string" ? { src: dato } : dato;
                const foto = nodo("img");
                if (pantalla.completas) {
                    foto.addEventListener("load", () => {
                        const forma = foto.naturalWidth / foto.naturalHeight;
                        foto.style.flexGrow = forma;
                        // Tope de altura para que las fotos verticales quepan en la pantalla.
                        foto.style.maxWidth = `calc(${forma * 36}dvh + 10px)`;
                    });
                }
                foto.src = src;
                foto.alt = "";
                if (pos) foto.style.objectPosition = pos;
                fila.append(foto);
            });
            piezas.push(fila);
        }
        if (actual === pantallas.length - 1) {
            piezas.push(boton("wrapped-otra", "Ver otra vez", "", () => ir(0)));
        }
        escena.replaceChildren(...piezas);
        // Cada pantalla lleva un par distinto de adornos en las esquinas de abajo.
        esquinas.forEach((esquina, i) => {
            esquina.src = `img/${ADORNOS[(actual * 2 + i) % ADORNOS.length]}.svg`;
        });
    }

    function ir(destino) {
        if (destino < 0 || destino >= pantallas.length) return;
        actual = destino;
        pintar();
    }

    // Decoración: guirnalda de luces arriba, nieve y adornos. No reciben toques.
    const ADORNOS = ["acebo", "campana", "corona", "baston", "galleta", "guante", "regalo", "estrella"];
    const adorno = nodo("div", "wrapped-adorno");
    adorno.setAttribute("aria-hidden", "true");
    const luces = nodo("div", "wrapped-luces");
    const esquinas = [nodo("img", "esquina izquierda"), nodo("img", "esquina derecha")];
    esquinas.forEach((esquina) => { esquina.alt = ""; });
    for (let i = 0; i < 24; i++) {
        const copo = nodo("span", "copo", "❄\uFE0E");
        copo.style.left = `${(i * 41) % 100}%`;
        copo.style.fontSize = `${9 + (i % 4) * 4}px`;
        copo.style.animationDuration = `${7 + (i % 5) * 2}s`;
        copo.style.animationDelay = `-${(i * 13) % 17}s`;
        adorno.append(copo);
    }
    adorno.append(luces, ...esquinas);

    historia.append(
        adorno,
        barras,
        escena,
        boton("wrapped-zona atras", "", "Anterior", () => ir(actual - 1)),
        boton("wrapped-zona adelante", "", "Siguiente", () => ir(actual + 1)),
        boton("wrapped-cerrar", "✕", "Cerrar", () => historia.close())
    );
    historia.addEventListener("keydown", (evento) => {
        if (evento.key === "ArrowRight") ir(actual + 1);
        if (evento.key === "ArrowLeft") ir(actual - 1);
    });
    // El "close" de este diálogo no debe llegar al de la ventana del día.
    historia.addEventListener("close", () => cancelAnimationFrame(cuadro));

    return {
        historia,
        abrir() {
            actual = 0;
            historia.showModal();
            pintar();
        },
    };
}
