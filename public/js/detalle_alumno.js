document.addEventListener("DOMContentLoaded", async () => {
    
    const usuarioGuardado = localStorage.getItem('usuarioActual');
    if (!usuarioGuardado) { window.location.href = window.location.origin + "/public/index.html"; return; }
    
    const usuario = JSON.parse(usuarioGuardado);
    document.getElementById("nombre-docente").textContent = usuario.nombre;

    // BOTÓN CERRAR SESIÓN CORREGIDO
    document.getElementById("btn-cerrar-sesion").addEventListener("click", () => {
        localStorage.removeItem('usuarioActual');
        window.location.href = window.location.origin + "/public/index.html";
    });

    const parametrosURL = new URLSearchParams(window.location.search);
    const idAlumno = parametrosURL.get('id');

    if (!idAlumno) {
        window.location.href = window.location.origin + "/app/views/docente/dashboard.html";
        return;
    }

    try {
        const respuesta = await fetch(`http://localhost:3000/api/alumnos/${idAlumno}`);
        const datos = await respuesta.json();

        if (datos.success) {
            pintarDatosAlumno(datos.alumno);
        } else {
            document.getElementById("perfil-nombre").textContent = "Alumno no encontrado";
        }
    } catch (error) { console.error("Error de red:", error); }
});

function pintarDatosAlumno(alumno) {
    document.getElementById("perfil-nombre").textContent = alumno.nombre;
    document.getElementById("perfil-avatar").textContent = alumno.nombre.substring(0, 2).toUpperCase();

    let porcentaje = 0;
    if (alumno.total_respuestas > 0) {
        porcentaje = Math.round((alumno.respuestas_correctas / alumno.total_respuestas) * 100);
    }
    document.getElementById("val-rendimiento").textContent = porcentaje;
    document.getElementById("val-respuestas").textContent = `${alumno.respuestas_correctas} / ${alumno.total_respuestas}`;
    document.getElementById("val-atencion").textContent = (alumno.total_respuestas > 0) ? 45 : 0;

    const tbody = document.getElementById("tabla-body");
    if(alumno.total_respuestas > 0) {
        tbody.innerHTML = `
            <tr>
                <td>Actividades Recientes (Consolidado)</td>
                <td><span class="pill-completado">Completado</span></td>
                <td><strong style="color: ${porcentaje >= 70 ? '#16A34A' : '#DC2626'}">${porcentaje}% de Aciertos</strong></td>
            </tr>
        `;
    } else {
        tbody.innerHTML = `<tr><td colspan="3" style="text-align:center;">El alumno aún no ha realizado actividades.</td></tr>`;
    }
}