
// VERSION NUEVA PANEL KAFKA
const API = "/api/admin/kafka";

const formulario = document.getElementById("form-administracion");
const operacion = document.getElementById("operacion");
const topico = document.getElementById("topico");
const particiones = document.getElementById("particiones");
const replicas = document.getElementById("replicas");
const token = document.getElementById("token-admin");
const boton = document.getElementById("btn-ejecutar");
const resultados = document.getElementById("resultados");

const operacionesDisponibles = [
    "listar",
    "consultar",
    "crear",
    "configuracion"
];

function actualizarFormulario() {
    const seleccion = operacion.value;
    const disponible = operacionesDisponibles.includes(seleccion);

    topico.disabled = seleccion === "listar";
    particiones.disabled = seleccion !== "crear";
    replicas.disabled = seleccion !== "crear";
    token.disabled = seleccion !== "crear";

    boton.disabled =
        !disponible ||
        (seleccion === "crear" && !token.value.trim());

    if (seleccion === "retencion") {
        resultados.textContent =
            "Modificar retención todavía no está implementado.";
    }
}

function mostrarConfiguracion(datos, nombre) {
    const retencionMs = Number(datos["retention.ms"]);
    const retencionBytes = datos["retention.bytes"];
    const duracionSegmento = Number(datos["segment.ms"]);

    const diasRetencion = retencionMs < 0
        ? "Sin límite"
        : `${retencionMs / 86400000} días`;

    const tamanoRetencion = retencionBytes === "-1"
        ? "Sin límite"
        : `${retencionBytes} bytes`;

    const segmento = Number.isFinite(duracionSegmento)
        ? `${duracionSegmento / 86400000} días`
        : "No disponible";

    resultados.textContent =
        `CONFIGURACIÓN DEL TÓPICO: ${nombre}\n\n` +
        `Política de limpieza: ${datos["cleanup.policy"] ?? "No disponible"}\n` +
        `Retención: ${diasRetencion}\n` +
        `Retención en milisegundos: ${retencionMs}\n` +
        `Retención por tamaño: ${tamanoRetencion}\n` +
        `Réplicas mínimas sincronizadas: ${datos["min.insync.replicas"] ?? "No disponible"}\n` +
        `Duración del segmento: ${segmento}`;
}

formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const seleccion = operacion.value;
    const nombre = topico.value.trim();

    if (!operacionesDisponibles.includes(seleccion)) {
        resultados.textContent =
            "Esta operación todavía no está disponible.";
        return;
    }

    if (seleccion !== "listar" && !nombre) {
        resultados.textContent =
            "Debes ingresar el nombre del tópico.";
        return;
    }

    let ruta = "";

    const opciones = {
        method: "GET",
        headers: {}
    };

    if (seleccion === "listar") {
        ruta = "/topicos";
    }

    if (seleccion === "consultar") {
        ruta = `/topicos/${encodeURIComponent(nombre)}`;
    }

    if (seleccion === "configuracion") {
        ruta = `/topicos/${encodeURIComponent(nombre)}/configuracion`;
    }

    if (seleccion === "crear") {
        const tokenAdmin = token.value.trim();

        if (!tokenAdmin) {
            resultados.textContent =
                "Debes ingresar el token administrativo.";
            return;
        }

        ruta = "/topicos";

        opciones.method = "POST";

        opciones.headers = {
            "Content-Type": "application/json",
            "X-Admin-Token": tokenAdmin
        };

        opciones.body = JSON.stringify({
            nombre: nombre,
            particiones: Number(particiones.value),
            replicas: Number(replicas.value)
        });
    }

    boton.disabled = true;
    resultados.textContent = "Procesando operación...";

    try {
        const respuesta = await fetch(`${API}${ruta}`, opciones);
        const datos = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(
                datos.error || `Error HTTP: ${respuesta.status}`
            );
        }

        if (seleccion === "configuracion") {
            mostrarConfiguracion(datos, nombre);
        } else {
            resultados.textContent =
                JSON.stringify(datos, null, 2);
        }

    } catch (error) {
        resultados.textContent =
            `No se pudo realizar la operación: ${error.message}`;
    } finally {
        actualizarFormulario();
    }
});

operacion.addEventListener("change", actualizarFormulario);
token.addEventListener("input", actualizarFormulario);

actualizarFormulario();
