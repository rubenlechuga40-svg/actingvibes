document.addEventListener("DOMContentLoaded", () => {
    obtenerUbicacionDispositivo();
});

function obtenerUbicacionDispositivo() {
    if (!navigator.geolocation) {
        console.error("El navegador no soporta geolocalización.");
        return;
    }

    const opciones = {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
    };

    navigator.geolocation.getCurrentPosition(
        (posicion) => {
            const latitud = posicion.coords.latitude;
            const longitud = posicion.coords.longitude;
            const precision = posicion.coords.accuracy;

            console.log("Permiso de ubicación concedido.");
            console.log(`Latitud: ${latitud}`);
            console.log(`Longitud: ${longitud}`);
            console.log(`Precisión: ${precision.toFixed(2)} metros`);
        },
        (error) => {
            switch (error.code) {
                case error.PERMISSION_DENIED:
                    console.warn("Permiso denegado.");
                    break;
                case error.POSITION_UNAVAILABLE:
                    console.error("Ubicación no disponible.");
                    break;
                case error.TIMEOUT:
                    console.error("Tiempo agotado.");
                    break;
                default:
                    console.error("Error desconocido.");
            }
        },
        opciones
    );
}
