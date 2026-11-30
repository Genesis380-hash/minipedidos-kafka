
const API = "/api/admin/kafka";

const formulario = document.getElementById("form-administracion");
const operacion = document.getElementById("operacion");
const topico = document.getElementById("topico");
const particiones = document.getElementById("particiones");
const replicas = document.getElementById("replicas");
const retencion = document.getElementById("retencion");
const boton = document.getElementById("btn-ejecutar");
const resultados = document.getElementById("resultados");

const operacionesDisponibles = ["listar", "consultar", "configuracion"];

function actualizarFormulario() {
    const seleccion = operacion.value;
    const disponible = operacionesDisponibles.includes(seleccion);

    topico.disabled = seleccion === "listar";
    particiones.disabled = true;
    replicas.disabled = true;
    retencion.disabled = true;

    boton.disabled = !disponible;
}

async function consultarAPI(ruta) {
    const respuesta = await fetch(`${API}${ruta}`);

    if (!respuesta.ok) {
        throw new Error(`Error HTTP: ${respuesta.status}`);
    }

    return await respuesta.json();
}

formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const seleccion = operacion.value;
    const nombre = topico.value.trim();

    if (!operacionesDisponibles.includes(seleccion)) {
        resultados.textContent = "Esta operación todavía no está disponible.";
        return;
    }

    if (seleccion !== "listar" && !nombre) {
        resultados.textContent = "Debes ingresar el nombre del tópico.";
        return;
    }

    let ruta = "";

    if (seleccion === "listar") {
        ruta = "/topicos";
    } else if (seleccion === "consultar") {
        ruta = `/topicos/${encodeURIComponent(nombre)}`;
    } else if (seleccion === "configuracion") {
        ruta = `/topicos/${encodeURIComponent(nombre)}/configuracion`;
    }

    boton.disabled = true;
    resultados.textContent = "Consultando Kafka...";

    try {
        const datos = await consultarAPI(ruta);
        resultados.textContent = JSON.stringify(datos, null, 2);
    } catch (error) {
        resultados.textContent = `No se pudo realizar la consulta: ${error.message}`;
    } finally {
        boton.disabled = !operacionesDisponibles.includes(operacion.value);
    }
});

operacion.addEventListener("change", actualizarFormulario);

actualizarFormulario();
