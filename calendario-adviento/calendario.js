(function () {
    // Con ?prueba en la dirección se pueden abrir todos los días y no se guarda nada.
    const modoPrueba = new URLSearchParams(location.search).has("prueba");
    const CLAVE = `adviento-${CONFIG.anio}-abiertos`;

    const rejilla = document.getElementById("rejilla");
    const aviso = document.getElementById("aviso");
    const ventana = document.getElementById("ventana");
    const contenido = document.getElementById("contenido");

    function leerAbiertos() {
        try {
            return new Set(JSON.parse(localStorage.getItem(CLAVE)) || []);
        } catch {
            return new Set();
        }
    }

    const abiertos = modoPrueba ? new Set() : leerAbiertos();

    function guardarAbiertos() {
        if (modoPrueba) return;
        try {
            localStorage.setItem(CLAVE, JSON.stringify([...abiertos]));
        } catch {
            // Sin almacenamiento disponible: el calendario funciona, pero no recuerda.
        }
    }

    // Usa la fecha local del dispositivo: cada casilla se abre a medianoche.
    function disponible(dia) {
        return modoPrueba || CONFIG.desbloqueados.includes(dia) || new Date() >= new Date(CONFIG.anio, CONFIG.mes - 1, dia);
    }

    function crear(etiqueta, clase, texto) {
        const elemento = document.createElement(etiqueta);
        if (clase) elemento.className = clase;
        if (texto) elemento.textContent = texto;
        return elemento;
    }

    function mostrar(dia) {
        ventana.dataset.pagina = "";
        const info = DIAS[dia] || {
            tipo: "mensaje",
            titulo: "Un momento",
            texto: "Todavía estoy preparando esta sorpresa.",
        };

        contenido.replaceChildren(crear("p", "fecha", `${dia} de diciembre`));

        // Los vales y los retos llevan el título y el texto sobre una imagen (cupón o polaroid).
        if (info.tipo === "vale" || info.tipo === "reto") {
            const tarjeta = crear("div", `tarjeta ${info.tipo}`);
            // Un texto de varias líneas (una lista) necesita un cupón más grande.
            if ((info.texto || "").split("\n").length > 2) tarjeta.classList.add("lista");
            // Una frase larga lleva letra más pequeña para no salirse del margen.
            else if ((info.texto || "").length > 25) tarjeta.classList.add("largo");
            const fondo = crear("img", "tarjeta-fondo");
            fondo.src = info.tipo === "vale" ? "img/cupon.png" : "img/polaroid.png";
            fondo.alt = "";
            const letras = crear("div", "tarjeta-texto");
            letras.append(crear("h2", "", info.titulo));
            if (info.texto) letras.append(crear("p", "texto", info.texto));
            tarjeta.append(fondo, letras);
            contenido.append(tarjeta);
        } else {
            contenido.append(crear("h2", "", info.titulo));
        }

        if (info.tipo === "foto" && info.archivo) {
            // "archivo" puede ser una foto o una lista de fotos que se pasan deslizando.
            const fotos = [].concat(info.archivo).map((ruta) => {
                const foto = crear("img", "media");
                foto.src = ruta;
                foto.alt = info.titulo || "";
                if (info.ilustracion) foto.classList.add("ilustracion");
                // Con "descargar", cada foto lleva debajo su botón para guardarla.
                if (!info.descargar) return foto;
                const figura = crear("figure", "descargable");
                const enlace = crear("a", "pasar", "Descargar ↓");
                enlace.href = ruta;
                enlace.download = ruta.split("/").pop();
                figura.append(foto, enlace);
                return figura;
            });
            let galeria = fotos[0];
            if (fotos.length > 1) {
                galeria = crear("div", "carrusel");
                galeria.append(...fotos);
            }
            // Con "dosPaginas" el texto va primero y las fotos en la segunda página.
            if (info.dosPaginas) paginas(info.texto, galeria, "fotos");
            else contenido.append(galeria);
        }

        if (info.tipo === "video" && info.archivo) {
            const video = crear("video", "media");
            video.src = info.archivo;
            if (info.portada) video.poster = info.portada;
            video.controls = true;
            video.playsInline = true;
            if (info.texto) paginas(info.texto, video, "video");
            else contenido.append(video);
        } else if (info.texto && info.lista) {
            const lista = crear("ul", "puntos");
            info.texto.split("\n").forEach((linea) => lista.append(crear("li", "", linea)));
            contenido.append(lista);
        } else if (info.texto && !info.dosPaginas && info.tipo !== "vale" && info.tipo !== "reto") {
            contenido.append(crear("p", "texto", info.texto));
        }

        if (info.tipo === "audio" && info.archivo) {
            const audio = crear("audio", "nota");
            audio.src = info.archivo;
            audio.controls = true;
            contenido.append(audio);
        }

        if (info.tipo === "trivia") trivia(info);
        if (info.tipo === "wrapped") {
            const { historia, abrir } = crearWrapped(info.pantallas, info.musica);
            const ver = crear("button", "pasar", "Ver nuestro wrapped");
            ver.type = "button";
            ver.addEventListener("click", abrir);
            contenido.append(ver, historia);
        }
        if (info.tipo === "preguntas") preguntas(info.preguntas);

        ventana.dataset.tipo = info.tipo;
        ventana.showModal();
    }

    // Trivia: al tocar una opción se abre encima un recuadro con el resultado.
    function trivia(info) {
        const resultado = crear("dialog", "resultado");
        const mensaje = crear("p", "respuesta");
        const seguir = crear("button", "pasar");
        seguir.type = "button";
        seguir.addEventListener("click", () => resultado.close());
        const foto = crear("img", "media");
        foto.alt = "";
        resultado.append(foto, mensaje, seguir);

        const botones = info.opciones.map((opcion) => {
            const boton = crear("button", "pasar opcion", opcion);
            boton.type = "button";
            boton.addEventListener("click", () => {
                const acerto = opcion === info.correcta;
                boton.classList.add(acerto ? "bien" : "mal");
                boton.disabled = true;
                if (acerto) botones.forEach((otro) => { otro.disabled = true; });
                mensaje.textContent = acerto ? info.acierto : info.fallo;
                const ruta = acerto ? info.imagenAcierto : info.imagenFallo;
                foto.hidden = !ruta;
                if (ruta) foto.src = ruta;
                seguir.textContent = acerto ? "Listo" : "Volver a intentar";
                resultado.showModal();
            });
            return boton;
        });
        contenido.append(...botones, resultado);
    }

    // Preguntas para conversar: una a la vez, sin respuestas, para avanzar o devolverse.
    function preguntas(lista) {
        let actual = 0;
        const numero = crear("p", "fecha");
        const pregunta = crear("p", "pregunta");
        pregunta.setAttribute("aria-live", "polite");
        const atras = crear("button", "pasar", "← Atrás");
        const adelante = crear("button", "pasar", "Siguiente →");
        atras.type = adelante.type = "button";

        function pintarPregunta() {
            numero.textContent = `${actual + 1} de ${lista.length}`;
            pregunta.textContent = lista[actual];
            atras.disabled = actual === 0;
            adelante.disabled = actual === lista.length - 1;
        }
        atras.addEventListener("click", () => { actual--; pintarPregunta(); });
        adelante.addEventListener("click", () => { actual++; pintarPregunta(); });

        const botones = crear("div", "flechas");
        botones.append(atras, adelante);
        contenido.append(numero, pregunta, botones);
        pintarPregunta();
    }

    // Dos páginas: primero el texto y después el video o las fotos en grande.
    function paginas(texto, medio, nombre) {
        const primera = crear("div");
        const segunda = crear("div");
        const ir = crear("button", "pasar", nombre === "video" ? "Ver el video →" : "Ver las fotos →");
        const volver = crear("button", "pasar", "← Volver al mensaje");
        ir.type = volver.type = "button";

        function cambiar(alMedio) {
            primera.hidden = alMedio;
            segunda.hidden = !alMedio;
            ventana.dataset.pagina = alMedio ? "grande" : "";
            if (!alMedio && medio.pause) medio.pause();
            (alMedio ? volver : ir).focus({ preventScroll: true });
        }
        ir.addEventListener("click", () => cambiar(true));
        volver.addEventListener("click", () => cambiar(false));

        primera.append(crear("p", "texto", texto), ir);
        segunda.append(medio, volver);
        segunda.hidden = true;
        contenido.append(primera, segunda);
    }

    // Letrero para los días que todavía no se pueden abrir.
    function letrero(dia) {
        ventana.dataset.pagina = "";
        contenido.replaceChildren(
            crear("h2", "", "Wait, todavía nooo"),
            crear("p", "texto", `Esta se abre el ${dia} de diciembre.`)
        );
        ventana.dataset.tipo = "bloqueada";
        ventana.showModal();
    }

    function pintar(casilla, dia) {
        const estado = abiertos.has(dia) ? "abierta" : disponible(dia) ? "lista" : "bloqueada";
        const nombres = { abierta: "abierta", lista: "por abrir", bloqueada: "bloqueada" };
        casilla.dataset.estado = estado;
        casilla.setAttribute("aria-label", `Día ${dia}, ${nombres[estado]}`);
    }

    function pulsar(casilla, dia) {
        if (!disponible(dia)) {
            letrero(dia);
            return;
        }
        aviso.textContent = "";
        abiertos.add(dia);
        guardarAbiertos();
        pintar(casilla, dia);
        mostrar(dia);
    }

    const { cajon, actualizar: actualizarCajon } = crearCajon({
        ventana,
        contenido,
        visto: () => abiertos.has(CONFIG.totalDias),
        disponible,
    });
    rejilla.after(cajon);

    function construir() {
        const casillas = [];
        for (let dia = 1; dia <= CONFIG.totalDias; dia++) {
            const forma = DISENO[dia];
            const casilla = crear("button", "casilla", String(dia).padStart(2, "0"));
            casilla.type = "button";
            casilla.style.gridColumn = `${forma.col} / span ${forma.ancho || 1}`;
            casilla.style.gridRow = `${forma.fila} / span ${forma.alto || 1}`;
            casilla.style.setProperty("--imagen", `url("img/${forma.imagen}")`);
            if (forma.tono) casilla.dataset.tono = forma.tono;
            if (forma.forma === "estrella") casilla.classList.add("estrella");
            if (forma.cubrir) casilla.classList.add("cubrir");
            if (forma.grande || (forma.alto || 1) > 1) casilla.classList.add("grande");
            casilla.addEventListener("click", () => pulsar(casilla, dia));
            pintar(casilla, dia);
            casillas.push(casilla);
        }
        rejilla.replaceChildren(...casillas);
        actualizarCajon();
    }

    document.getElementById("cerrar").addEventListener("click", () => ventana.close());

    // Al cerrar, vaciar para que un video no siga sonando.
    ventana.addEventListener("close", () => {
        contenido.querySelectorAll("audio, video").forEach((medio) => medio.pause());
        contenido.replaceChildren();
        // La primera vez que aparece el cajón, se anima y se lleva la vista hasta él.
        if (actualizarCajon()) {
            cajon.classList.add("nuevo");
            cajon.addEventListener("animationend", () => cajon.classList.remove("nuevo"), { once: true });
            cajon.scrollIntoView({ behavior: "smooth", block: "center" });
        }
    });

    // Si la página quedó abierta de un día para otro, actualizar los bloqueos.
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) construir();
    });

    if (modoPrueba) aviso.textContent = "Modo de prueba: todos los días están disponibles.";
    construir();
})();
