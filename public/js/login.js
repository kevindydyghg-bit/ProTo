document.addEventListener("DOMContentLoaded", () => {
    const pantallaBienvenida = document.getElementById("pantalla-bienvenida");
    const pantallaLogin = document.getElementById("pantalla-login");
    const btnComenzar = document.getElementById("btn-comenzar");
    const btnVolver = document.getElementById("btn-volver");
    const formularioLogin = document.getElementById("formulario-login");
    const mensajeError = document.getElementById("mensaje-error");

    btnComenzar.addEventListener("click", () => {
        pantallaBienvenida.classList.replace("seccion-activa", "seccion-oculta");
        pantallaLogin.classList.replace("seccion-oculta", "seccion-activa");
    });

    btnVolver.addEventListener("click", () => {
        pantallaLogin.classList.replace("seccion-activa", "seccion-oculta");
        pantallaBienvenida.classList.replace("seccion-oculta", "seccion-activa");
        formularioLogin.reset();
        mensajeError.classList.add("oculto");
    });

    formularioLogin.addEventListener("submit", async (evento) => {
        evento.preventDefault(); 

        const nombreUsuario = document.getElementById("nombre-usuario").value.trim();
        const password = document.getElementById("password").value;

        try {
            const respuesta = await fetch('http://localhost:3000/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nombreUsuario, password })
            });

            const datos = await respuesta.json();

            if (datos.success) {
                localStorage.setItem('usuarioActual', JSON.stringify(datos.usuario));

                // RUTAS ABSOLUTAS CORREGIDAS
                if (datos.usuario.rol === 'docente') {
                    window.location.href = "/app/views/docente/dashboard.html"; 
                } else if (datos.usuario.rol === 'estudiante') {
                    window.location.href = "/app/views/alumno/app_alumno.html";
                }
            } else {
                mensajeError.textContent = datos.mensaje;
                mensajeError.classList.remove("oculto");
            }
        } catch (error) {
            console.error("Error de conexión:", error);
            mensajeError.textContent = "Error al conectar con el servidor.";
            mensajeError.classList.remove("oculto");
        }
    });
});