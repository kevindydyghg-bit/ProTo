document.addEventListener("DOMContentLoaded", () => {
    const usuarioGuardado = localStorage.getItem('usuarioActual');
    if (!usuarioGuardado) { window.location.href = window.location.origin + "/public/index.html"; return; }
    
    document.getElementById("nombre-docente").textContent = JSON.parse(usuarioGuardado).nombre;
    
    // BOTÓN CERRAR SESIÓN CORREGIDO
    document.getElementById("btn-cerrar-sesion").addEventListener("click", () => {
        localStorage.removeItem('usuarioActual');
        window.location.href = window.location.origin + "/public/index.html";
    });

    const formAlumno = document.getElementById("form-alumno");
    const mensajeFeedback = document.getElementById("mensaje-feedback");

    formAlumno.addEventListener("submit", async (e) => {
        e.preventDefault();
        const cargaDatos = {
            nombre: document.getElementById("nombre").value.trim(),
            numero_control: document.getElementById("numero_control").value.trim(),
            cuatrimestre: document.getElementById("cuatrimestre").value,
            grupo: document.getElementById("grupo").value.trim(),
            password: document.getElementById("password").value
        };

        mensajeFeedback.style.display = "block";
        mensajeFeedback.textContent = "Guardando...";
        mensajeFeedback.style.background = "#FEF3C7"; 

        try {
            const respuesta = await fetch('http://localhost:3000/api/alumnos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(cargaDatos)
            });
            const datos = await respuesta.json();

            if (datos.success) {
                mensajeFeedback.textContent = "✅ " + datos.mensaje;
                mensajeFeedback.style.background = "#DCFCE7";
                mensajeFeedback.style.color = "#166534";
                formAlumno.reset();
                setTimeout(() => { mensajeFeedback.style.display = "none"; }, 3000);
            } else {
                mensajeFeedback.textContent = "❌ " + datos.mensaje;
                mensajeFeedback.style.background = "#FEF2F2";
                mensajeFeedback.style.color = "#DC2626";
            }
        } catch (error) {
            mensajeFeedback.textContent = "❌ Error al conectar con el servidor.";
        }
    });
});