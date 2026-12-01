
/*
    ACTINGVIBES - UNIDAD 4
    API de Geolocalización y clima
*/

// Coordenadas aproximadas de referencia.
// No representan la ubicación real del visitante.
const UBICACION_RESPALDO = {
    latitud: 31.739,
    longitud: -106.483,
    nombre: "Ciudad Juárez (referencia)"
};

let ubicacionActual = null;

// Ejecutar al cargar la página

document.addEventListener("DOMContentLoaded", () => {

    const boton = document.getElementById("btnClima");

    if (boton) {
        boton.disabled = true;
        boton.addEventListener("click", consultarClima);
    }

    // Intentar obtener la ubicación real
    obtenerUbicacionDispositivo();

    // Respaldo si la ubicación tarda demasiado
    setTimeout(() => {

        if (ubicacionActual === null) {

            console.warn(
                "La ubicación está tardando. Activando respaldo."
            );

            usarUbicacionRespaldo(
                "Tiempo de espera adicional agotado."
            );
        }

    }, 15000);

});


// Mostrar mensajes dentro de ActingVibes
function mostrarEstado(mensaje) {
    const estado = document.getElementById("estadoUbicacion");

    if (estado) {
        estado.textContent = mensaje;
    }
}

// API DE GEOLOCALIZACIÓN
function obtenerUbicacionDispositivo() {

    if (!navigator.geolocation) {
        usarUbicacionRespaldo(
            "El navegador no soporta geolocalización."
        );
        return;
    }

    const opciones = {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
    };

    navigator.geolocation.getCurrentPosition(

        // Permiso concedido
        (posicion) => {

            const latitud = posicion.coords.latitude;
            const longitud = posicion.coords.longitude;
            const precision = posicion.coords.accuracy;

            ubicacionActual = {
                latitud: latitud,
                longitud: longitud,
                nombre: "Ubicación del dispositivo"
            };

            console.log("Permiso de ubicación concedido.");
            console.log(`Latitud: ${latitud}`);
            console.log(`Longitud: ${longitud}`);
            console.log(`Precisión: ${precision.toFixed(2)} metros`);

            mostrarEstado("Ubicación obtenida correctamente.");
            activarBotonClima();
        },

        // Error de geolocalización
        (error) => {

            let mensaje = "";

            switch (error.code) {

                case error.PERMISSION_DENIED:
                    mensaje = "Permiso denegado.";
                    break;

                case error.POSITION_UNAVAILABLE:
                    mensaje = "Ubicación no disponible.";
                    break;

                case error.TIMEOUT:
                    mensaje = "Tiempo agotado.";
                    break;

                default:
                    mensaje = "Error desconocido.";
            }

            usarUbicacionRespaldo(mensaje);
        },

        opciones
    );
}

// COORDENADAS DE RESPALDO
function usarUbicacionRespaldo(motivo) {

    console.warn(motivo);

    ubicacionActual = { ...UBICACION_RESPALDO };

    console.log("Utilizando coordenadas de respaldo.");
    console.log(`Latitud: ${ubicacionActual.latitud}`);
    console.log(`Longitud: ${ubicacionActual.longitud}`);

    mostrarEstado(
        "Se utilizará el clima de referencia de Ciudad Juárez."
    );

    activarBotonClima();
}

function activarBotonClima() {
    const boton = document.getElementById("btnClima");

    if (boton) {
        boton.disabled = false;
    }
}

// API DEL CLIMA - OPENWEATHERMAP
async function consultarClima() {

    const resultado = document.getElementById("resultadoClima");
    const boton = document.getElementById("btnClima");

    if (!resultado || !ubicacionActual) {
        return;
    }

    // La clave se solicita para la demostración.
    // No se guarda en el repositorio.
    const apiKey = prompt(
        "Introduce tu API Key de OpenWeatherMap:"
    );

    if (!apiKey || !apiKey.trim()) {
        resultado.textContent = "Consulta de clima cancelada.";
        return;
    }

    const parametros = new URLSearchParams({
        lat: ubicacionActual.latitud,
        lon: ubicacionActual.longitud,
        appid: apiKey.trim(),
        units: "metric",
        lang: "es"
    });

    const url =
        "https://api.openweathermap.org/data/2.5/weather?" +
        parametros.toString();

    boton.disabled = true;
    resultado.textContent = "Consultando clima...";

    try {

        const respuesta = await fetch(url);

        if (!respuesta.ok) {
            throw new Error(
                `Error HTTP ${respuesta.status}`
            );
        }

        const datos = await respuesta.json();

        const temperatura = datos.main.temp;
        const humedad = datos.main.humidity;
        const descripcion = datos.weather[0].description;

        const lugar = datos.name || ubicacionActual.nombre;

        resultado.textContent =
            `Lugar: ${lugar} | ` +
            `Temperatura: ${temperatura} °C | ` +
            `Clima: ${descripcion} | ` +
            `Humedad: ${humedad}%`;

        console.log("Consulta de clima exitosa.");
        console.log(`Lugar: ${lugar}`);
        console.log(`Temperatura: ${temperatura} °C`);
        console.log(`Clima: ${descripcion}`);
        console.log(`Humedad: ${humedad}%`);

    } catch (error) {

        console.error(
            "Error al consultar el clima:",
            error.message
        );

        resultado.textContent =
            "No se pudo consultar el clima. " +
            "Verifica tu API Key y conexión.";

    } finally {
        boton.disabled = false;
    }
}
