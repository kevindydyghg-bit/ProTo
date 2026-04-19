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

    try {
        const respuesta = await fetch('http://localhost:3000/api/alumnos');
        const datos = await respuesta.json();

        if (datos.success) {
            renderizarAlumnos(datos.alumnos);
        } else {
            console.error("Error del servidor:", datos.mensaje);
        }
    } catch (error) {
        console.error("Error al conectar con la API:", error);
    }
});

function renderizarAlumnos(alumnos) {
    const grid = document.getElementById("grid-alumnos");
    grid.innerHTML = ""; 

    if (alumnos.length === 0) {
        grid.innerHTML = "<p>No hay alumnos registrados en el sistema.</p>";
        return;
    }

    alumnos.forEach(alumno => {
        const iniciales = alumno.nombre.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
        const estaConectado = alumno.total_respuestas > 0;
        const estadoHTML = estaConectado 
            ? '<span class="status-on">Encendido</span>' 
            : '<span class="status-off">Apagado</span>';

        const mostrarAlerta = (alumno.promedio_tiempo > 2000) ? 'flex' : 'none';

        const tarjetaHTML = `
            <a href="${window.location.origin}/app/views/docente/detalle_alumno.html?id=${alumno.id_usuario}" style="text-decoration: none; color: inherit; display: block;">
                <div class="alumno-card">
                    <div class="card-header">
                        <div class="avatar">${iniciales}</div>
                        <div class="info">
                            <h3>${alumno.nombre}</h3>
                            <p>Módulo ESP32: ${estadoHTML}</p>
                        </div>
                    </div>
                    <div class="card-body">
                        <div class="progress-section">
                            <div class="progress-text">
                                <span>Actividades Hoy</span>
                                <span>1/3</span>
                            </div>
                            <div class="progress-bar-bg">
                                <div class="progress-bar-fill" style="width: 33%;"></div>
                            </div>
                        </div>
                        <div class="alert-box" style="display: ${mostrarAlerta};">
                            <span class="alert-icon">⚠️</span>
                            <div class="alert-text">
                                <strong>Atención sugerida</strong>
                                <p>Tiempo de respuesta elevado en última sesión.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </a>
        `;
        grid.innerHTML += tarjetaHTML;
    });
}