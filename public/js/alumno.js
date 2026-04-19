document.addEventListener("DOMContentLoaded", async () => {
    
    const usuarioGuardado = localStorage.getItem('usuarioActual');
    if (!usuarioGuardado) { window.location.href = window.location.origin + "/public/index.html"; return; }

    const usuario = JSON.parse(usuarioGuardado);
    document.getElementById("avatar-alumno").textContent = usuario.nombre.substring(0, 2).toUpperCase();

    const cuatrimestre = usuario.cuatrimestre ? usuario.cuatrimestre : '?';
    const grupo = usuario.grupo ? usuario.grupo : '?';
    document.getElementById("info-academica").textContent = `Cuatrimestre ${cuatrimestre} - Grupo ${grupo} • UTeM`;

    // BOTÓN CERRAR SESIÓN CORREGIDO
    document.getElementById("btn-cerrar-sesion").addEventListener("click", () => {
        localStorage.removeItem('usuarioActual');
        window.location.href = window.location.origin + "/public/index.html";
    });

    try {
        const respuesta = await fetch('http://localhost:3000/api/actividades');
        const datos = await respuesta.json();

        if (datos.success) {
            const materiasAgrupadas = {};
            datos.actividades.forEach(act => {
                if (!materiasAgrupadas[act.materia]) { materiasAgrupadas[act.materia] = []; }
                materiasAgrupadas[act.materia].push(act);
            });

            const grid = document.getElementById("grid-materias");
            grid.innerHTML = "";

            for (const [nombreMateria, actividades] of Object.entries(materiasAgrupadas)) {
                let listaHTML = "";
                actividades.forEach(act => {
                    let icono = "📄";
                    if(act.tipo === "Quiz") icono = "🧠";
                    if(act.tipo === "Practica") icono = "💻";

                    listaHTML += `
                        <li class="item-actividad">
                            <a href="${window.location.origin}/app/views/alumno/leccion.html?id=${act.id_actividad}" class="link-actividad">
                                <span class="icono-act">${icono}</span>
                                <span>${act.nombre_actividad}</span>
                            </a>
                        </li>
                    `;
                });

                const tarjetaHTML = `
                    <div class="card-materia">
                        <div class="card-header">
                            <h3>${nombreMateria}</h3>
                            <span class="pill-count">${actividades.length} tareas</span>
                        </div>
                        <ul class="lista-actividades">
                            ${listaHTML}
                        </ul>
                    </div>
                `;
                grid.innerHTML += tarjetaHTML;
            }
        }
    } catch (error) { console.error("Error cargando materias:", error); }
});