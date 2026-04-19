const mysql = require('mysql2');

// Configuración de la conexión a tu Laragon local
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root', // Usuario por defecto en Laragon
    password: '', // Contraseña por defecto (vacía)
    database: 'Edu_Int', // La base de datos de prueba que creamos
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Exportamos la conexión para usarla con promesas (async/await)
module.exports = pool.promise();