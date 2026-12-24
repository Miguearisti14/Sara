// Wrapped a pantalla completa, al estilo de las historias: tocar a la derecha avanza
// y en el tercio izquierdo se devuelve. El contenido de las pantallas está en dias.js.
function crearWrapped(pantallas, musica) {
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

    // Mapa con un pin por lugar; al tocarlo se abren sus fotos.
    function dibujarMapa(lugares) {
        const svgEl = (etiqueta, atributos) => {
            const elemento = document.createElementNS("http://www.w3.org/2000/svg", etiqueta);
            Object.entries(atributos).forEach(([nombre, valor]) => elemento.setAttribute(nombre, valor));
            return elemento;
        };
        const mapa = svgEl("svg", { viewBox: "0 0 300 420", class: "wrapped-mapa" });
        mapa.append(svgEl("image", { href: "img/mapa-medellin.svg", width: 300, height: 420 }));
        lugares.forEach((lugar) => {
            const x = lugar.x + lugar.dx;
            const y = lugar.y + lugar.dy;
            const pin = svgEl("g", { class: "pin", role: "button", tabindex: 0, "aria-label": lugar.nombre });
            const nombre = svgEl("text", { x, y: y + 24, "text-anchor": "middle" });
            nombre.textContent = lugar.nombre;
            pin.append(
                svgEl("line", { x1: lugar.x, y1: lugar.y, x2: x, y2: y }),
                svgEl("circle", { class: "sitio", cx: lugar.x, cy: lugar.y, r: 3 }),
                svgEl("circle", { class: "boton", cx: x, cy: y, r: 13 }),
                svgEl("path", { class: "corazon", d: `M${x} ${y + 6}c-12-8-6-15 0-9c6-6 12 1 0 9z` }),
                nombre
            );
            pin.addEventListener("click", () => abrirLugar(lugar));
            pin.addEventListener("keydown", (evento) => {
                if (evento.key === "Enter" || evento.key === " ") abrirLugar(lugar);
            });
            mapa.append(pin);
        });
        return mapa;
    }

    function abrirLugar({ nombre, fotos }) {
        const imagenes = fotos.map((src) => {
            const foto = nodo("img");
            foto.src = src;
            foto.alt = "";
            return foto;
        });
        if (!imagenes.length) imagenes.push(nodo("span", "vacio", "Pronto habrá fotos aquí"));
        fichaContenido.replaceChildren(nodo("strong", "", nombre), ...imagenes);
        ficha.hidden = false;
        ficha.scrollTop = 0;
    }

    function pintar() {
        cancelAnimationFrame(cuadro);
        visor.hidden = true;
        ficha.hidden = true;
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
            // Con "arbol" los apodos (seis: 1, 2 y 3 por fila) forman un arbolito con estrella.
            if (pantalla.arbol) {
                apodos.classList.add("arbol");
                const arbol = nodo("div", "wrapped-arbol");
                arbol.innerHTML = '<svg class="estrella" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.600l-6.4 3.500 1.4-7.100-5.3-5 7.2-.9z"/></svg>';
                arbol.append(apodos, nodo("span", "tronco"));
                piezas.push(arbol);
            } else {
                piezas.push(apodos);
            }
        }
        if (pantalla.video) {
            const video = nodo("video", "wrapped-video");
            video.src = pantalla.video;
            video.controls = true;
            video.playsInline = true;
            video.preload = "metadata";
            if (pantalla.portada) video.poster = pantalla.portada;
            // La canción se calla mientras suena el video y vuelve al pausarlo o salir.
            video.addEventListener("play", () => { if (audio) audio.pause(); });
            video.addEventListener("pause", () => {
                if (audio && historia.open && !silenciada && !document.hidden) reproducir();
            });
            piezas.push(video);
        }
        if (pantalla.album) {
            // Mosaico de miniaturas; al tocar una se ve completa.
            const album = nodo("div", "wrapped-album");
            pantalla.album.forEach(({ src, pos }, i) => {
                const miniatura = boton("", "", `Ver foto ${i + 1}`, () => {
                    visorFoto.src = src;
                    visor.hidden = false;
                });
                const foto = nodo("img");
                foto.src = src;
                foto.alt = "";
                if (pos) foto.style.objectPosition = pos;
                miniatura.append(foto);
                album.append(miniatura);
            });
            piezas.push(album);
        }
        if (pantalla.mapa) piezas.push(dibujarMapa(pantalla.mapa));
        if (pantalla.abajo) piezas.push(nodo("p", "wrapped-abajo", pantalla.abajo));
        if (pantalla.fotos) {
            // Con "completas" cada marco toma la forma de su foto y quedan de la misma altura.
            const fila = nodo("div", pantalla.collage ? "wrapped-fotos collage" : pantalla.completas ? "wrapped-fotos completas" : "wrapped-fotos");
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

    // Canción de fondo (opcional). Arranca al abrir, que es un toque de ella, y para al cerrar.
    let audio = null;
    let sonido = null;
    let silenciada = false;
    if (musica) {
        audio = new Audio(musica);
        audio.loop = true;
        audio.preload = "none";
        sonido = boton("wrapped-sonido", "♫", "Silenciar la música", () => {
            silenciada = !audio.paused;
            if (silenciada) audio.pause();
            else reproducir();
        });
        // El botón refleja si de verdad está sonando (el teléfono puede bloquear el inicio).
        const reflejar = () => {
            sonido.classList.toggle("apagada", audio.paused);
            sonido.setAttribute("aria-label", audio.paused ? "Activar la música" : "Silenciar la música");
        };
        audio.addEventListener("play", reflejar);
        audio.addEventListener("pause", reflejar);
        reflejar();
        document.addEventListener("visibilitychange", () => {
            if (document.hidden) audio.pause();
            else if (historia.open && !silenciada && !escena.querySelector("video:not(:paused)")) reproducir();
        });
    }
    function reproducir() {
        audio.play().catch(() => {});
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

    // Visor de una foto del mosaico: se cierra al tocarlo.
    const visor = boton("wrapped-visor", "", "Cerrar foto", () => { visor.hidden = true; });
    const visorFoto = nodo("img");
    visorFoto.alt = "";
    visor.append(visorFoto);
    visor.hidden = true;

    // Fotos de un lugar del mapa: se cierra al tocar.
    const ficha = boton("wrapped-ficha", "", "Cerrar lugar", () => { ficha.hidden = true; });
    const fichaContenido = nodo("span", "contenido");
    ficha.append(fichaContenido);
    ficha.hidden = true;
    // La X va fuera de la ficha para que no se mueva al bajar por las fotos.
    const salir = boton("wrapped-salir", "✕", "Salir de las fotos", () => { ficha.hidden = true; });

    historia.append(
        ficha,
        salir,
        visor,
        adorno,
        barras,
        escena,
        boton("wrapped-zona atras", "", "Anterior", () => ir(actual - 1)),
        boton("wrapped-zona adelante", "", "Siguiente", () => ir(actual + 1)),
        boton("wrapped-cerrar", "✕", "Cerrar", () => historia.close())
    );
    if (sonido) historia.append(sonido);
    historia.addEventListener("keydown", (evento) => {
        if (evento.key === "ArrowRight") ir(actual + 1);
        if (evento.key === "ArrowLeft") ir(actual - 1);
    });
    // El "close" de este diálogo no debe llegar al de la ventana del día.
    historia.addEventListener("close", () => {
        cancelAnimationFrame(cuadro);
        escena.querySelectorAll("video").forEach((video) => video.pause());
        if (audio) audio.pause();
    });

    return {
        historia,
        abrir() {
            actual = 0;
            historia.showModal();
            pintar();
            if (audio) {
                audio.currentTime = 0;
                silenciada = false;
                reproducir();
            }
        },
    };
}
