document.addEventListener("DOMContentLoaded", async () => {
    const usuarioGuardado = localStorage.getItem('usuarioActual');
    if (!usuarioGuardado) { window.location.href = window.location.origin + "/public/index.html"; return; }
    const usuario = JSON.parse(usuarioGuardado);

    const params = new URLSearchParams(window.location.search);
    const idActividad = params.get('id');

    if (!idActividad) { window.location.href = window.location.origin + "/app/views/alumno/app_alumno.html"; return; }

    let datosActividad = null;
    let preguntasQuiz = [];
    let respuestasDetalladas = []; 
    let indicePreguntaActual = 0;
    let aciertos = 0;

    try {
        const respuesta = await fetch(`http://localhost:3000/api/actividades/${idActividad}`);
        const datos = await respuesta.json();

        if (datos.success) {
            datosActividad = datos.actividad;
            document.getElementById('materia-titulo').textContent = datosActividad.materia;
            document.getElementById('actividad-titulo').textContent = datosActividad.nombre_actividad;
            document.getElementById('actividad-descripcion').textContent = datosActividad.descripcion;

            if(datosActividad.tipo === 'Lectura') {
                const btn = document.getElementById('btn-iniciar-actividad');
                btn.textContent = "Marcar como Leído";
                btn.addEventListener('click', () => { window.location.href = window.location.origin + "/app/views/alumno/app_alumno.html"; });
            } else {
                document.getElementById('btn-iniciar-actividad').addEventListener('click', iniciarActividad);
            }
        }
    } catch (error) { console.error("Error:", error); }

    function iniciarActividad() {
        document.getElementById('seccion-teoria').classList.add('oculto');
        document.getElementById('seccion-actividad').classList.remove('oculto');

        if (datosActividad.tipo === 'Quiz') {
            const detalles = JSON.parse(datosActividad.detalles);
            preguntasQuiz = detalles.preguntas || [];
            document.getElementById('titulo-tipo-actividad').textContent = "Resuelve el Quiz";
            document.getElementById('icono-actividad').textContent = "🧠";
            renderizarPregunta();
        } 
        else if (datosActividad.tipo === 'Practica') {
            const detalles = JSON.parse(datosActividad.detalles);
            document.getElementById('titulo-tipo-actividad').textContent = "Entrega tu Proyecto";
            document.getElementById('icono-actividad').textContent = "💻";
            document.getElementById('titulo-tipo-actividad').style.color = "#3B82F6";
            
            const contenedor = document.getElementById('contenedor-interactivo');
            contenedor.innerHTML = `
                <p style="margin-bottom:1rem; color:#64748B;">${detalles.entregable}</p>
                <label style="font-weight:bold; display:block; margin-bottom:5px;">Links o Repositorios:</label>
                <input type="url" id="link-entrega" class="input-practica" placeholder="https://github.com/..." required>
                <label style="font-weight:bold; display:block; margin-bottom:5px;">Descripción de tu entrega:</label>
                <textarea id="desc-entrega" class="input-practica" style="min-height:100px;" placeholder="Explica brevemente tu trabajo..."></textarea>
                <button class="btn-gigante" style="width:100%; margin:0;" onclick="enviarPractica()">Enviar Proyecto</button>
            `;
        }
    }

    function renderizarPregunta() {
        const contenedor = document.getElementById('contenedor-interactivo');
        if (indicePreguntaActual < preguntasQuiz.length) {
            const preg = preguntasQuiz[indicePreguntaActual];
            contenedor.innerHTML = `
                <p style="text-align:right; color:#94A3B8; font-weight:bold; margin-bottom:10px;">Pregunta ${indicePreguntaActual + 1} de ${preguntasQuiz.length}</p>
                <p class="pregunta-titulo">${preg.pregunta}</p>
                <button class="btn-opcion" onclick="evaluarQuiz('A', '${preg.correcta}', '${preg.pregunta}', '${preg.opciones.A}')">A) ${preg.opciones.A}</button>
                <button class="btn-opcion" onclick="evaluarQuiz('B', '${preg.correcta}', '${preg.pregunta}', '${preg.opciones.B}')">B) ${preg.opciones.B}</button>
                <button class="btn-opcion" onclick="evaluarQuiz('C', '${preg.correcta}', '${preg.pregunta}', '${preg.opciones.C}')">C) ${preg.opciones.C}</button>
                <button class="btn-opcion" onclick="evaluarQuiz('D', '${preg.correcta}', '${preg.pregunta}', '${preg.opciones.D}')">D) ${preg.opciones.D}</button>
            `;
        } else {
            finalizarEvaluacion(aciertos, preguntasQuiz.length);
        }
    }

    window.evaluarQuiz = function(letraSeleccionada, letraCorrecta, textoPregunta, textoRespuesta) {
        const esCorrecta = letraSeleccionada === letraCorrecta;
        if (esCorrecta) aciertos++;
        
        respuestasDetalladas.push({ pregunta: textoPregunta, seleccionada: textoRespuesta, es_correcta: esCorrecta });
        indicePreguntaActual++;
        renderizarPregunta();
    }

    window.enviarPractica = function() {
        const link = document.getElementById('link-entrega').value;
        const desc = document.getElementById('desc-entrega').value;
        if(link === "") { alert("Por favor ingresa un link válido."); return; }
        
        respuestasDetalladas.push({ pregunta: "Entrega de Práctica", seleccionada: link + " | " + desc, es_correcta: true });
        finalizarEvaluacion(1, 1);
    }

    async function finalizarEvaluacion(puntos, total) {
        const contenedor = document.getElementById('contenedor-interactivo');
        try {
            await fetch('http://localhost:3000/api/guardar-resultado', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id_usuario: usuario.id_usuario, id_actividad: idActividad, aciertos: puntos, total_preguntas: total, detalles_respuestas: respuestasDetalladas })
            });
        } catch (error) { console.error("Error guardando", error); }

        contenedor.innerHTML = `
            <div style="text-align:center;">
                <div style="font-size: 60px; margin-bottom: 20px;">🎉</div>
                <h2 style="color: #22C55E;">¡Actividad Finalizada!</h2>
                <p style="font-size:1.2rem; margin-bottom:20px;">Obtuviste <strong>${puntos} de ${total}</strong> aciertos.</p>
                <button class="btn-gigante" style="background-color: #0F172A; margin: 0 auto; width:100%;" onclick="window.location.href='${window.location.origin}/app/views/alumno/app_alumno.html'">Volver a Mis Materias</button>
            </div>
        `;
    }
});