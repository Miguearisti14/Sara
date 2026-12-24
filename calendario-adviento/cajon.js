// Cajón sorpresa del día 25: aparece bajo el calendario después de abrir el día 24.
// El regalo escondido se descubre raspando con el dedo una capa dorada.
function crearCajon({ ventana, contenido, visto, disponible }) {
    const cajon = document.createElement("button");
    cajon.type = "button";
    cajon.className = "cajon";
    cajon.hidden = true;
    cajon.innerHTML = '<span class="cajon-mono" aria-hidden="true">🎀</span>' +
        '<span class="cajon-titulo">Un regalito extra</span><span class="cajon-nota"></span>' +
        '<span class="cajon-tirador" aria-hidden="true"></span>';

    function elemento(etiqueta, clase, texto) {
        const nuevo = document.createElement(etiqueta);
        nuevo.className = clase;
        nuevo.textContent = texto;
        return nuevo;
    }

    // El premio va sobre el mismo cupón de los vales: la primera línea como título y el resto debajo.
    function cupon() {
        const [titulo, ...resto] = CAJON.premio.split("\n");
        const premio = elemento("div", "rasca-premio", "");
        const tarjeta = elemento("div", "tarjeta vale largo", "");
        const fondo = elemento("img", "tarjeta-fondo", "");
        fondo.src = "img/cupon.png";
        fondo.alt = "";
        const letras = elemento("div", "tarjeta-texto", "");
        letras.append(elemento("h2", "", titulo), elemento("p", "texto", resto.join("\n")));
        tarjeta.append(fondo, letras);
        premio.append(tarjeta);
        return premio;
    }

    function rasca() {
        const zona = elemento("div", "rasca", "");
        const premio = cupon();
        const capa = elemento("canvas", "rasca-capa", "");
        capa.tabIndex = 0;
        capa.setAttribute("role", "button");
        capa.setAttribute("aria-label", "Rasca para descubrir la sorpresa");
        // El premio queda oculto al lector de pantalla hasta que se descubre.
        premio.setAttribute("aria-hidden", "true");
        zona.append(premio, capa);
        return { zona, premio, capa };
    }

    // Papel de regalo navideño: fondo rojo con arbolitos y copos, cinta verde.
    function envolver(lapiz, ancho, alto) {
        lapiz.fillStyle = "#a81f32";
        lapiz.fillRect(0, 0, ancho, alto);

        function arbol(x, y) {
            lapiz.fillStyle = "#1f7a4d";
            [[0, 10], [7, 13]].forEach(([baja, mitad]) => {
                lapiz.beginPath();
                lapiz.moveTo(x, y - 14 + baja);
                lapiz.lineTo(x + mitad, y + 4 + baja);
                lapiz.lineTo(x - mitad, y + 4 + baja);
                lapiz.fill();
            });
            lapiz.fillStyle = "#6e3d26";
            lapiz.fillRect(x - 2.5, y + 11, 5, 6);
            lapiz.fillStyle = "#ffd65a";
            lapiz.beginPath();
            lapiz.arc(x, y - 15, 3, 0, 2 * Math.PI);
            lapiz.fill();
        }

        function copo(x, y) {
            lapiz.strokeStyle = "#fff";
            lapiz.lineWidth = 2;
            lapiz.beginPath();
            for (let i = 0; i < 3; i++) {
                const angulo = (i * Math.PI) / 3;
                const dx = 11 * Math.cos(angulo);
                const dy = 11 * Math.sin(angulo);
                lapiz.moveTo(x - dx, y - dy);
                lapiz.lineTo(x + dx, y + dy);
            }
            lapiz.stroke();
        }

        for (let fila = 0; fila * 46 < alto + 46; fila++) {
            for (let col = 0; col * 56 < ancho + 56; col++) {
                const x = col * 56 + (fila % 2) * 28;
                const y = fila * 46 + 16;
                ((col + fila) % 2 ? copo : arbol)(x, y);
            }
        }

        // Cinta cruzada.
        lapiz.fillStyle = "#14583a";
        lapiz.fillRect(ancho / 2 - 15, 0, 30, alto);
        lapiz.fillRect(0, alto / 2 - 15, ancho, 30);
        lapiz.fillStyle = "#ffd65a";
        lapiz.fillRect(ancho / 2 - 3, 0, 6, alto);
        lapiz.fillRect(0, alto / 2 - 3, ancho, 6);
    }

    // Se prepara con la ventana ya abierta, cuando el lienzo tiene tamaño.
    function prepararCapa({ premio, capa }) {
        const ancho = capa.clientWidth;
        const alto = capa.clientHeight;
        const escala = window.devicePixelRatio || 1;
        capa.width = ancho * escala;
        capa.height = alto * escala;
        const lapiz = capa.getContext("2d", { willReadFrequently: true });
        lapiz.scale(escala, escala);

        envolver(lapiz, ancho, alto);

        lapiz.globalCompositeOperation = "destination-out";
        lapiz.lineWidth = 44;
        lapiz.lineCap = lapiz.lineJoin = "round";

        let anterior = null;

        function punto(evento) {
            const caja = capa.getBoundingClientRect();
            return { x: evento.clientX - caja.left, y: evento.clientY - caja.top };
        }

        function raspar(desde, hasta) {
            lapiz.beginPath();
            lapiz.moveTo(desde.x, desde.y);
            lapiz.lineTo(hasta.x + 0.1, hasta.y);
            lapiz.stroke();
        }

        function revelar() {
            capa.classList.add("lista");
            capa.tabIndex = -1;
            premio.removeAttribute("aria-hidden");
            premio.setAttribute("role", "status");
        }

        // Cuando ya se raspó la mitad, se quita el resto de la capa.
        function revisar() {
            const puntos = lapiz.getImageData(0, 0, capa.width, capa.height).data;
            let libres = 0;
            let total = 0;
            for (let i = 3; i < puntos.length; i += 4 * 16) {
                total++;
                if (puntos[i] === 0) libres++;
            }
            if (libres / total > 0.5) revelar();
        }

        capa.addEventListener("pointerdown", (evento) => {
            capa.setPointerCapture(evento.pointerId);
            anterior = punto(evento);
            raspar(anterior, anterior);
        });
        capa.addEventListener("pointermove", (evento) => {
            if (!anterior) return;
            const actual = punto(evento);
            raspar(anterior, actual);
            anterior = actual;
        });
        ["pointerup", "pointercancel"].forEach((tipo) => capa.addEventListener(tipo, () => {
            if (!anterior) return;
            anterior = null;
            revisar();
        }));
        capa.addEventListener("keydown", (evento) => {
            if (evento.key !== "Enter" && evento.key !== " ") return;
            evento.preventDefault();
            revelar();
        });
    }

    function abrir() {
        ventana.dataset.pagina = "";
        if (!disponible(CAJON.dia)) {
            contenido.replaceChildren(
                elemento("h2", "", "Wait, todavía nooo"),
                elemento("p", "texto", `Este cajón se abre el ${CAJON.dia} de diciembre.`)
            );
            ventana.dataset.tipo = "bloqueada";
            ventana.showModal();
            return;
        }
        const tarjeta = rasca();
        contenido.replaceChildren(
            elemento("p", "fecha", `${CAJON.dia} de diciembre`),
            elemento("h2", "", CAJON.titulo),
            elemento("p", "texto", CAJON.texto),
            tarjeta.zona
        );
        ventana.dataset.tipo = "cajon";
        ventana.showModal();
        prepararCapa(tarjeta);
    }

    cajon.addEventListener("click", abrir);

    // Cuenta regresiva hasta la medianoche del día en que se abre.
    function contar() {
        const faltan = Math.ceil((new Date(CONFIG.anio, CONFIG.mes - 1, CAJON.dia) - new Date()) / 1000);
        const dos = (numero) => String(numero).padStart(2, "0");
        const nota = cajon.querySelector(".cajon-nota");
        if (faltan <= 0) {
            nota.textContent = "Ábreme";
            cajon.dataset.estado = "lista";
            return;
        }
        const dias = Math.floor(faltan / 86400);
        const reloj = [Math.floor(faltan / 3600) % 24, Math.floor(faltan / 60) % 60, faltan % 60].map(dos).join(":");
        nota.textContent = `Se abre en ${dias ? `${dias} d ` : ""}${reloj}`;
    }

    setInterval(() => {
        if (!cajon.hidden) contar();
    }, 1000);

    function actualizar() {
        const estabaOculto = cajon.hidden;
        const listo = disponible(CAJON.dia);
        cajon.hidden = !visto();
        cajon.dataset.estado = listo ? "lista" : "bloqueada";
        contar();
        return estabaOculto && !cajon.hidden;
    }

    return { cajon, actualizar };
}
