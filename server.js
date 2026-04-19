const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');

const app = express();
const puerto = 3000;

app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
    host: 'localhost', user: 'root', password: '', database: 'Edu_Int'
}).promise();

// LOGIN
app.post('/api/login', async (req, res) => {
    const { nombreUsuario, password } = req.body;
    try {
        const [filas] = await pool.query(`SELECT u.*, r.nombre AS rol FROM USUARIO u JOIN ROL r ON u.id_rol = r.id_rol WHERE u.nombre = ? AND u.password = ?`, [nombreUsuario, password]);
        if (filas.length > 0) res.status(200).json({ success: true, usuario: filas[0] });
        else res.status(401).json({ success: false, mensaje: 'Credenciales incorrectas' });
    } catch (error) { res.status(500).json({ success: false, mensaje: 'Error en el servidor' }); }
});

// ALUMNOS GET/POST/GET_ID
app.get('/api/alumnos', async (req, res) => {
    try {
        const [alumnos] = await pool.query(`SELECT u.id_usuario, u.numero_control, u.nombre, u.cuatrimestre, u.grupo, IFNULL(e.total_respuestas, 0) as total_respuestas, IFNULL(e.respuestas_correctas, 0) as respuestas_correctas, IFNULL(e.promedio_tiempo, 0) as promedio_tiempo FROM USUARIO u LEFT JOIN ESTADISTICAS e ON u.id_usuario = e.id_usuario WHERE u.id_rol = 1`);
        res.status(200).json({ success: true, alumnos: alumnos });
    } catch (error) { res.status(500).json({ success: false, mensaje: 'Error interno' }); }
});
app.post('/api/alumnos', async (req, res) => {
    const { numero_control, nombre, cuatrimestre, grupo, password } = req.body;
    try {
        await pool.query(`INSERT INTO USUARIO (numero_control, nombre, password, id_rol, cuatrimestre, grupo) VALUES (?, ?, ?, 1, ?, ?)`, [numero_control, nombre, password, cuatrimestre, grupo]);
        res.status(201).json({ success: true, mensaje: 'Alumno registrado' });
    } catch (error) { res.status(500).json({ success: false, mensaje: 'Error al registrar' }); }
});
app.get('/api/alumnos/:id', async (req, res) => {
    try {
        const [alumnoInfo] = await pool.query(`SELECT u.*, IFNULL(e.total_respuestas, 0) as total_respuestas, IFNULL(e.respuestas_correctas, 0) as respuestas_correctas, IFNULL(e.promedio_tiempo, 0) as promedio_tiempo FROM USUARIO u LEFT JOIN ESTADISTICAS e ON u.id_usuario = e.id_usuario WHERE u.id_usuario = ? AND u.id_rol = 1`, [req.params.id]);
        if (alumnoInfo.length > 0) res.status(200).json({ success: true, alumno: alumnoInfo[0] });
        else res.status(404).json({ success: false, mensaje: 'No encontrado' });
    } catch (error) { res.status(500).json({ success: false, mensaje: 'Error interno' }); }
});

// ==========================================
// CRUD COMPLETO DE ACTIVIDADES
// ==========================================
// CREATE
app.post('/api/actividades', async (req, res) => {
    const { materia, unidad, tipo, dia, nombre_actividad, fecha_limite, descripcion, detalles } = req.body;
    try {
        await pool.query(`INSERT INTO ACTIVIDAD (materia, unidad, tipo, dia, nombre_actividad, fecha_limite, descripcion, detalles) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, 
        [materia, unidad, tipo, dia, nombre_actividad, fecha_limite, descripcion, JSON.stringify(detalles)]);
        res.status(201).json({ success: true, mensaje: 'Actividad guardada' });
    } catch (error) { res.status(500).json({ success: false, mensaje: 'Error interno' }); }
});

// READ ALL
app.get('/api/actividades', async (req, res) => {
    try {
        const [actividades] = await pool.query('SELECT * FROM ACTIVIDAD ORDER BY id_actividad DESC'); // Ordenadas por la más reciente
        res.status(200).json({ success: true, actividades: actividades });
    } catch (error) { res.status(500).json({ success: false, mensaje: 'Error interno' }); }
});

// READ ONE
app.get('/api/actividades/:id', async (req, res) => {
    try {
        const [actividad] = await pool.query('SELECT * FROM ACTIVIDAD WHERE id_actividad = ?', [req.params.id]);
        if (actividad.length > 0) res.status(200).json({ success: true, actividad: actividad[0] });
        else res.status(404).json({ success: false, mensaje: 'No encontrada' });
    } catch (error) { res.status(500).json({ success: false, mensaje: 'Error interno' }); }
});

// UPDATE (NUEVO)
app.put('/api/actividades/:id', async (req, res) => {
    const { materia, unidad, tipo, dia, nombre_actividad, fecha_limite, descripcion, detalles } = req.body;
    try {
        await pool.query(`
            UPDATE ACTIVIDAD 
            SET materia=?, unidad=?, tipo=?, dia=?, nombre_actividad=?, fecha_limite=?, descripcion=?, detalles=? 
            WHERE id_actividad=?`, 
        [materia, unidad, tipo, dia, nombre_actividad, fecha_limite, descripcion, JSON.stringify(detalles), req.params.id]);
        res.status(200).json({ success: true, mensaje: 'Actividad actualizada' });
    } catch (error) { res.status(500).json({ success: false, mensaje: 'Error al actualizar' }); }
});

// DELETE (NUEVO - Borra detalles primero para evitar error de FK)
app.delete('/api/actividades/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM EVALUACION_DETALLE WHERE id_actividad = ?', [req.params.id]);
        await pool.query('DELETE FROM ACTIVIDAD WHERE id_actividad = ?', [req.params.id]);
        res.status(200).json({ success: true, mensaje: 'Actividad eliminada' });
    } catch (error) { res.status(500).json({ success: false, mensaje: 'Error al eliminar' }); }
});

// GUARDAR RESULTADOS
app.post('/api/guardar-resultado', async (req, res) => {
    const { id_usuario, id_actividad, aciertos, total_preguntas, detalles_respuestas } = req.body;
    try {
        const [stats] = await pool.query('SELECT * FROM ESTADISTICAS WHERE id_usuario = ?', [id_usuario]);
        if(stats.length > 0) {
            await pool.query('UPDATE ESTADISTICAS SET total_respuestas = total_respuestas + ?, respuestas_correctas = respuestas_correctas + ? WHERE id_usuario = ?', [total_preguntas, aciertos, id_usuario]);
        } else {
            await pool.query('INSERT INTO ESTADISTICAS (id_usuario, total_respuestas, respuestas_correctas, promedio_tiempo) VALUES (?, ?, ?, 0)', [id_usuario, total_preguntas, aciertos]);
        }
        if (detalles_respuestas && detalles_respuestas.length > 0) {
            const valores = detalles_respuestas.map(d => [id_usuario, id_actividad, d.pregunta, d.seleccionada, d.es_correcta]);
            await pool.query('INSERT INTO EVALUACION_DETALLE (id_usuario, id_actividad, pregunta, respuesta_seleccionada, es_correcta) VALUES ?', [valores]);
        }
        res.status(200).json({ success: true, mensaje: 'Calificación guardada' });
    } catch (error) { res.status(500).json({ success: false, mensaje: 'Error' }); }
});

app.listen(puerto, () => { console.log(`Servidor de ProTo corriendo en http://localhost:${puerto}`); });