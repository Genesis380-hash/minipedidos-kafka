const API = "/api/admin/kafka";

const formulario = document.getElementById("form-administracion");
const operacion = document.getElementById("operacion");
const topico = document.getElementById("topico");
const particiones = document.getElementById("particiones");
const replicas = document.getElementById("replicas");
const diasRetencion = document.getElementById("dias-retencion");
const boton = document.getElementById("btn-ejecutar");
const resultados = document.getElementById("resultados");

const usuarioActual = document.getElementById("usuario-actual");
const rolActual = document.getElementById("rol-actual");
const botonCerrarSesion = document.getElementById("btn-cerrar-sesion");

let csrf = null;

async function cargarCSRF() {
    const respuesta = await fetch("/admin/csrf", {
        credentials: "same-origin",
        cache: "no-store"
    });

    if (!respuesta.ok) {
        throw new Error("No se pudo obtener el token CSRF.");
    }

    csrf = await respuesta.json();
}

async function cargarUsuario() {
    const respuesta = await fetch("/admin/usuario", {
        credentials: "same-origin"
    });

    if (!respuesta.ok) {
        throw new Error("No se pudo obtener la informaciÃƒÂ³n del usuario.");
    }

    const datos = await respuesta.json();

    usuarioActual.textContent = datos.username;
    rolActual.textContent = datos.roles.join(", ");
}

function actualizarFormulario() {
    const seleccion = operacion.value;

    topico.disabled = seleccion === "listar";
    particiones.disabled = seleccion !== "crear";
    replicas.disabled = seleccion !== "crear";
    diasRetencion.disabled = seleccion !== "retencion";

    boton.disabled = !csrf;
}

function mostrarConfiguracion(datos, nombre) {
    const retencionMs = Number(datos["retention.ms"]);
    const retencionBytes = datos["retention.bytes"];
    const duracionSegmento = Number(datos["segment.ms"]);

    const dias = retencionMs < 0
        ? "Sin limite"
        : (retencionMs / 86400000) + " dias";

    const tamano = retencionBytes === "-1"
        ? "Sin limite"
        : retencionBytes + " bytes";

    const segmento = Number.isFinite(duracionSegmento)
        ? (duracionSegmento / 86400000) + " dias"
        : "No disponible";

    resultados.textContent =
        "CONFIGURACION DEL TOPICO: " + nombre + "\n\n" +
        "Politica de limpieza: " + (datos["cleanup.policy"] ?? "No disponible") + "\n" +
        "Retencion: " + dias + "\n" +
        "Retencion en milisegundos: " + retencionMs + "\n" +
        "Retencion por tamano: " + tamano + "\n" +
        "Replicas minimas sincronizadas: " + (datos["min.insync.replicas"] ?? "No disponible") + "\n" +
        "Duracion del segmento: " + segmento;
}

async function leerRespuesta(respuesta) {
    const texto = await respuesta.text();

    let datos = {};
    try {
        datos = texto ? JSON.parse(texto) : {};
    } catch {
        datos = { mensaje: texto };
    }

    if (!respuesta.ok) {
        throw new Error(
            datos.error || datos.message || datos.mensaje ||
            `Error HTTP: ${respuesta.status}`
        );
    }

    return datos;
}

formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const seleccion = operacion.value;
    const nombre = topico.value.trim();

    if (seleccion !== "listar" && !nombre) {
        resultados.textContent = "Debes ingresar el nombre del topico.";
        return;
    }

    let ruta = "";
    const opciones = {
        method: "GET",
        credentials: "same-origin",
        headers: {}
    };

    if (seleccion === "listar") {
        ruta = "/topicos";
    } else if (seleccion === "consultar") {
        ruta = "/topicos/" + encodeURIComponent(nombre);
    } else if (seleccion === "configuracion") {
        ruta = "/topicos/" + encodeURIComponent(nombre) + "/configuracion";
    } else if (seleccion === "crear") {
        ruta = "/topicos";
        opciones.method = "POST";
        opciones.headers["Content-Type"] = "application/json";
        opciones.headers[csrf.headerName] = csrf.token;
        opciones.body = JSON.stringify({
            nombre: nombre,
            particiones: Number(particiones.value),
            replicas: Number(replicas.value)
        });
    } else if (seleccion === "retencion") {
        const dias = Number(diasRetencion.value);

        if (!Number.isInteger(dias) || dias < 1 || dias > 30) {
            resultados.textContent = "La retencion debe estar entre 1 y 30 dias.";
            return;
        }

        ruta = "/topicos/" + encodeURIComponent(nombre) + "/retencion";
        opciones.method = "PUT";
        opciones.headers["Content-Type"] = "application/json";
        opciones.headers[csrf.headerName] = csrf.token;
        opciones.body = JSON.stringify({ dias: dias });
    }

    boton.disabled = true;
    resultados.textContent = "Procesando operacion...";

    try {
        const respuesta = await fetch(API + ruta, opciones);
        const datos = await leerRespuesta(respuesta);

        if (seleccion === "configuracion") {
            mostrarConfiguracion(datos, nombre);
        } else if (seleccion === "retencion") {
            resultados.textContent =
                "RETENCION MODIFICADA CORRECTAMENTE\n\n" +
                "Topico: " + (datos.nombre || nombre) + "\n" +
                "Retencion aplicada: " + datos.dias + " dias\n" +
                "Retencion en milisegundos: " + datos.retencionMs + "\n" +
                "Politica de limpieza: " + datos["cleanup.policy"] + "\n\n" +
                "Puedes consultar la configuracion para verificar los cambios.";
        } else {
            resultados.textContent = JSON.stringify(datos, null, 2);
        }
    } catch (error) {
        resultados.textContent =
            "No se pudo realizar la operacion: " + error.message;
    } finally {
        formulario.reset();
        topico.value = "";
        particiones.value = "";
        replicas.value = "";
        diasRetencion.value = "";
        operacion.value = "listar";
        actualizarFormulario();
    }
});

botonCerrarSesion.addEventListener("click", async () => {
    try {
        if (!csrf) {
            await cargarCSRF();
        }

        const respuesta = await fetch("/logout", {
            method: "POST",
            credentials: "same-origin",
            headers: {
                [csrf.headerName]: csrf.token
            }
        });

        if (respuesta.redirected) {
            window.location.href = respuesta.url;
        } else if (respuesta.ok) {
            window.location.href = "/login";
        } else {
            resultados.textContent = "No se pudo cerrar la sesiÃƒÂ³n.";
        }
    } catch (error) {
        resultados.textContent =
            `Error al cerrar sesiÃƒÂ³n: ${error.message}`;
    }
});

operacion.addEventListener("change", () => {
    actualizarFormulario();
    if (operacion.value === "retencion") {
        resultados.textContent = "Ingresa el tÃ³pico y la retenciÃ³n deseada entre 1 y 30 dÃ­as.";
    }
});

async function iniciarPanel() {
    try {
        await cargarCSRF();
        await cargarUsuario();
        actualizarFormulario();
    } catch (error) {
        resultados.textContent = error.message;
        boton.disabled = true;
    }
}

iniciarPanel();
