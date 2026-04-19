document.addEventListener("DOMContentLoaded", () => {
    
    const usuarioGuardado = localStorage.getItem('usuarioActual');
    if (!usuarioGuardado) { window.location.href = window.location.origin + "/public/index.html"; return; }
    
    document.getElementById("nombre-docente").textContent = JSON.parse(usuarioGuardado).nombre;

    // BOTÓN CERRAR SESIÓN CORREGIDO
    document.getElementById("btn-cerrar-sesion").addEventListener("click", () => {
        localStorage.removeItem('usuarioActual');
        window.location.href = window.location.origin + "/public/index.html";
    });

    let editandoId = null; 
    let actividadesGlobales = []; 
    const selectTipo = document.getElementById("tipo");
    const contenedorDinamico = document.getElementById("contenedor-dinamico");
    let contadorPreguntas = 1; 

    cargarActividades();

    selectTipo.addEventListener("change", (e) => { generarCamposDinamicos(e.target.value); });

    function generarCamposDinamicos(tipo, datosPrevios = null) {
        contadorPreguntas = 1; 
        if (tipo === "Quiz") {
            contenedorDinamico.style.display = "block";
            let bloquesHTML = "";
            if (datosPrevios && datosPrevios.preguntas) {
                datosPrevios.preguntas.forEach((p, idx) => { bloquesHTML += generarBloquePregunta(idx + 1, p); });
                contadorPreguntas = datosPrevios.preguntas.length;
            } else {
                bloquesHTML = generarBloquePregunta(1);
            }

            contenedorDinamico.innerHTML = `
                <h3 style="margin-bottom: 1rem; color: #3B82F6;">🧠 Configuración del Quiz</h3>
                <div id="lista-preguntas">${bloquesHTML}</div>
                <button type="button" id="btn-add-pregunta" style="margin-top: 1rem; background: #E2E8F0; border: none; padding: 10px 15px; border-radius: 8px; cursor: pointer; font-weight: bold; color: #3B82F6;">+ Añadir otra pregunta</button>
            `;
            document.getElementById("btn-add-pregunta").addEventListener("click", () => {
                contadorPreguntas++;
                document.getElementById("lista-preguntas").insertAdjacentHTML('beforeend', generarBloquePregunta(contadorPreguntas));
            });
        } 
        else if (tipo === "Practica") {
            contenedorDinamico.style.display = "block";
            const textoPrevio = (datosPrevios && datosPrevios.entregable) ? datosPrevios.entregable : "";
            contenedorDinamico.innerHTML = `
                <h3 style="margin-bottom: 1rem; color: #10B981;">💻 Configuración de la Práctica</h3>
                <label>Instrucciones de entrega:</label>
                <textarea id="practica_entregable" class="form-control" style="min-height: 80px;" required>${textoPrevio}</textarea>
            `;
        } else {
            contenedorDinamico.style.display = "none";
            contenedorDinamico.innerHTML = "";
        }
    }

    function generarBloquePregunta(num, pregData = null) {
        const pre = pregData ? pregData.pregunta : "";
        const oA = pregData ? pregData.opciones.A : "";
        const oB = pregData ? pregData.opciones.B : "";
        const oC = pregData ? pregData.opciones.C : "";
        const oD = pregData ? pregData.opciones.D : "";
        const corr = pregData ? pregData.correcta : "A";

        return `
        <div class="bloque-pregunta" style="background: white; padding: 1.5rem; border-radius: 8px; border: 1px solid #CBD5E1; margin-bottom: 1rem;">
            <label><strong>Pregunta ${num}:</strong></label>
            <input type="text" class="form-control q-pregunta" value="${pre}" style="margin-bottom: 1rem;" required>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1rem;">
                <div><label>Opción A</label><input type="text" class="form-control q-opA" value="${oA}" required></div>
                <div><label>Opción B</label><input type="text" class="form-control q-opB" value="${oB}" required></div>
                <div><label>Opción C</label><input type="text" class="form-control q-opC" value="${oC}" required></div>
                <div><label>Opción D</label><input type="text" class="form-control q-opD" value="${oD}" required></div>
            </div>
            <label><strong>Respuesta Correcta:</strong></label>
            <select class="form-control q-correcta" style="width: 50%;" required>
                <option value="A" ${corr === 'A' ? 'selected' : ''}>Opción A</option>
                <option value="B" ${corr === 'B' ? 'selected' : ''}>Opción B</option>
                <option value="C" ${corr === 'C' ? 'selected' : ''}>Opción C</option>
                <option value="D" ${corr === 'D' ? 'selected' : ''}>Opción D</option>
            </select>
        </div>`;
    }

    const formActividad = document.getElementById("form-actividad");
    const mensajeFeedback = document.getElementById("mensaje-feedback");
    const btnCancelar = document.getElementById("btn-cancelar");
    const btnGuardar = document.getElementById("btn-guardar");

    formActividad.addEventListener("submit", async (evento) => {
        evento.preventDefault();
        const cargaDatos = {
            materia: document.getElementById("materia").value.trim(),
            unidad: document.getElementById("unidad").value,
            tipo: selectTipo.value,
            dia: document.getElementById("dia").value,
            nombre_actividad: document.getElementById("nombre_actividad").value.trim(),
            fecha_limite: document.getElementById("fecha_limite").value,
            descripcion: document.getElementById("descripcion").value.trim(),
            detalles: {} 
        };

        if (cargaDatos.tipo === "Quiz") {
            const arregloPreguntas = [];
            document.querySelectorAll(".bloque-pregunta").forEach(bloque => {
                arregloPreguntas.push({
                    pregunta: bloque.querySelector(".q-pregunta").value.trim(),
                    opciones: {
                        A: bloque.querySelector(".q-opA").value.trim(),
                        B: bloque.querySelector(".q-opB").value.trim(),
                        C: bloque.querySelector(".q-opC").value.trim(),
                        D: bloque.querySelector(".q-opD").value.trim()
                    },
                    correcta: bloque.querySelector(".q-correcta").value
                });
            });
            cargaDatos.detalles = { preguntas: arregloPreguntas };
        } else if (cargaDatos.tipo === "Practica") {
            cargaDatos.detalles = { entregable: document.getElementById("practica_entregable").value.trim() };
        }

        mensajeFeedback.className = "mensaje-feedback";
        mensajeFeedback.style.display = "block";

        const url = editandoId ? `http://localhost:3000/api/actividades/${editandoId}` : 'http://localhost:3000/api/actividades';
        const metodo = editandoId ? 'PUT' : 'POST';

        try {
            const respuesta = await fetch(url, { method: metodo, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cargaDatos) });
            const datos = await respuesta.json();
            if (datos.success) {
                mensajeFeedback.textContent = "✅ " + datos.mensaje;
                mensajeFeedback.classList.add("exito");
                resetearFormulario();
                cargarActividades();
                setTimeout(() => { mensajeFeedback.style.display = "none"; }, 3000);
            } else {
                mensajeFeedback.textContent = "❌ " + datos.mensaje;
                mensajeFeedback.classList.add("error");
            }
        } catch (error) {
            mensajeFeedback.textContent = "❌ Error con el servidor.";
            mensajeFeedback.classList.add("error");
        }
    });

    if(btnCancelar) btnCancelar.addEventListener("click", resetearFormulario);

    function resetearFormulario() {
        formActividad.reset();
        editandoId = null;
        contenedorDinamico.style.display = "none";
        contenedorDinamico.innerHTML = "";
        document.getElementById("titulo-form").textContent = "Nueva actividad";
        btnGuardar.textContent = "Guardar actividad";
        if(btnCancelar) btnCancelar.style.display = "none";
        window.scrollTo(0, 0);
    }

    async function cargarActividades() {
        try {
            const res = await fetch('http://localhost:3000/api/actividades');
            const data = await res.json();
            const tbody = document.getElementById("lista-actividades-tbody");
            tbody.innerHTML = "";

            if (data.success) {
                actividadesGlobales = data.actividades; 
                data.actividades.forEach(act => {
                    tbody.innerHTML += `
                        <tr>
                            <td><strong>#${act.id_actividad}</strong></td>
                            <td>${act.materia}</td>
                            <td>${act.nombre_actividad}</td>
                            <td>${act.unidad}</td>
                            <td><span style="background:#E2E8F0; padding:3px 8px; border-radius:10px; font-size:0.8rem;">${act.tipo}</span></td>
                            <td>${act.dia}</td>
                            <td>
                                <button class="btn-edit" onclick="editarActividad(${act.id_actividad})">✏️ Editar</button>
                                <button class="btn-delete" onclick="eliminarActividad(${act.id_actividad})">🗑️ Borrar</button>
                            </td>
                        </tr>
                    `;
                });
            }
        } catch (error) { console.error("Error al cargar la tabla"); }
    }

    window.eliminarActividad = async function(id) {
        if(confirm("¿Estás seguro de eliminar esta actividad?")) {
            try {
                const res = await fetch(`http://localhost:3000/api/actividades/${id}`, { method: 'DELETE' });
                const data = await res.json();
                if(data.success) { cargarActividades(); }
            } catch(e) { alert("Error al eliminar"); }
        }
    }

    window.editarActividad = function(id) {
        const act = actividadesGlobales.find(a => a.id_actividad === id);
        if(!act) return;

        editandoId = id;
        document.getElementById("titulo-form").textContent = `Editando Actividad #${id}`;
        btnGuardar.textContent = "Actualizar actividad";
        if(btnCancelar) btnCancelar.style.display = "inline-block";

        document.getElementById("materia").value = act.materia;
        document.getElementById("unidad").value = act.unidad;
        document.getElementById("tipo").value = act.tipo;
        document.getElementById("dia").value = act.dia;
        document.getElementById("nombre_actividad").value = act.nombre_actividad;
        
        if(act.fecha_limite) {
            let fecha = new Date(act.fecha_limite);
            fecha.setMinutes(fecha.getMinutes() - fecha.getTimezoneOffset());
            document.getElementById("fecha_limite").value = fecha.toISOString().slice(0,16);
        }
        
        document.getElementById("descripcion").value = act.descripcion;

        let detallesPrevios = null;
        if(act.detalles) { detallesPrevios = JSON.parse(act.detalles); }
        generarCamposDinamicos(act.tipo, detallesPrevios);
        window.scrollTo(0, 0); 
    }
});