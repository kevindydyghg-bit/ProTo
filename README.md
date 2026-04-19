# ⚡ Edu Integral (ProTo) - Aula Virtual Adaptativa

Edu Integral es una plataforma educativa inclusiva que combina interacción física (IoT) y digital (Web). Diseñada específicamente para reducir las barreras de aprendizaje en estudiantes que requieren apoyos cognitivos (como discapacidad intelectual o espectro autista), transformando las actividades académicas en secuencias guiadas, medibles y multisensoriales.

## 🎯 Características Principales

### 👨‍🏫 Panel Docente
* **Dashboard de Monitoreo:** Visualización de alumnos y su estado de conexión con el módulo ESP32.
* **Gestor de Actividades (CRUD):** Creación de contenido dinámico dividido en:
  * 📖 *Lecturas:* Teoría pura.
  * 🧠 *Quizzes:* Creador de cuestionarios de opción múltiple (Soporta múltiples preguntas gracias a campos JSON).
  * 💻 *Prácticas:* Asignación de tareas con entregables (Links/Repositorios).
* **Gestor de Alumnos:** Registro de nuevos estudiantes con Matrícula, Cuatrimestre y Grupo.
* **Evaluación Detallada:** Métricas de tiempo de atención, promedio de respuesta y registro exacto de aciertos/errores por cada pregunta.

### 👨‍🎓 Panel Alumno
* **Interfaz Cognitiva Accesible:** Diseño limpio inspirado en plataformas modernas (estilo DEV.F), con alta legibilidad y rutinas predecibles.
* **Tarjetas de Materias:** Organización automática de las actividades publicadas por el maestro.
* **Evaluación Interactiva:** Resolución de quizzes con retroalimentación inmediata e integración futura con hardware físico.

## 🛠️ Arquitectura y Tecnologías (Full-Stack)

El proyecto está construido bajo el patrón **Modelo-Vista-Controlador (MVC)**.

* **Frontend:** HTML5, CSS3 Puro, Vanilla JavaScript.
* **Backend:** Node.js, Express.js, CORS.
* **Base de Datos:** MySQL (Alojada en Laragon). Uso de consultas relacionales y campos `JSON` para almacenamiento dinámico.
* **Hardware (IoT):** Microcontrolador ESP32 programado en C++ (Sensores capacitivos, ultrasónicos, botones físicos y actuadores RGB/Buzzer).

## 📂 Estructura del Directorio

```plaintext
/ProTo
│
├── /app                  # Lógica interna y Vistas
│   └── /views            # Capa de Presentación (HTML)
│       ├── /alumno       # Vistas del estudiante (Dashboard, Lección)
│       └── /docente      # Vistas del maestro (Dashboard, CRUDs, Métricas)
│
├── /public               # Archivos estáticos servidos al navegador
│   ├── /css              # Hojas de estilo modulares
│   ├── /js               # Scripts Vanilla JS (Lógica Frontend y Fetch API)
│   └── index.html        # Pantalla de Login Principal
│
├── server.js             # API REST en Node.js (Backend)
├── package.json          # Dependencias (Express, MySQL2, Cors)
└── db_edu_integral.sql   # Script maestro de la base de datos

🚀 Guía de Instalación y Ejecución
Sigue estos pasos para levantar el proyecto en un entorno local:

1. Configurar la Base de Datos
Instala y abre Laragon (o XAMPP/MySQL Workbench).

Inicia los servicios de MySQL.

Abre tu gestor de base de datos (ej. HeidiSQL) y ejecuta el script completo que se encuentra en el archivo db_edu_integral.sql. Esto creará la base de datos Edu_Int con tablas y datos de prueba.

2. Configurar el Servidor (Backend)
Abre la carpeta raíz del proyecto en Visual Studio Code.

Abre una nueva terminal (Ctrl + ñ) y ejecuta el siguiente comando para instalar las dependencias:

Bash
npm install
Levanta el servidor ejecutando:

Bash
node server.js
Deberías ver el mensaje: "Servidor de ProTo corriendo en http://localhost:3000"

3. Levantar el Frontend
En Visual Studio Code, asegúrate de estar en la carpeta raíz del proyecto.

Haz clic derecho sobre el archivo /public/index.html y selecciona "Open with Live Server".

¡Listo! La plataforma se abrirá en tu navegador.

🔐 Cuentas de Prueba por Defecto
Una vez levantado el sistema, puedes ingresar con los siguientes datos simulados:

Acceso Docente:

Usuario: Juan Manuel Alvarez

Contraseña: 123

Acceso Alumno:

Usuario: Kevin Junior

Contraseña: 123

👥 Equipo de Desarrollo (UTeM)
Kevin Junior Moreno Guerrero - Frontend, UI/UX, Base de Datos y Backend API.

Brandon Amauri Cruz Flores - Apoyo Frontend / Integración.

José Ernesto Martínez Mendoza - Hardware IoT y Firmware ESP32.

Desarrollado como Proyecto Integrador para la Universidad Tecnológica de Manzanillo.