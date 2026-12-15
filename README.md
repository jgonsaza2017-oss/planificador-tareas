# Planificador de Tareas Web (Full Stack)

Aplicación web interactiva para la gestión y planificación de tareas desarrollada de forma incremental como Proyecto Individual del Bootcamp Full Stack Java (Cohorte 15 - Generation Colombia)[cite: 20].

## Despliegue en Vivo (GitHub Pages)

* **Aplicación Web:** [https://jgonsaza2017-oss.github.io/planificador-tareas/](https://jgonsaza2017-oss.github.io/planificador-tareas/)
* **Repositorio Frontend:** [https://github.com/jgonsaza2017-oss/planificador-tareas](https://github.com/jgonsaza2017-oss/planificador-tareas)
* **Repositorio Backend (Spring Boot):** [https://github.com/jgonsaza2017-oss/tasks-backend](https://github.com/jgonsaza2017-oss/tasks-backend)

---

## Tecnologías Utilizadas

### Frontend
* **HTML5** y **CSS3** (diseño responsive, temas dinámicos y tarjetas personalizadas).
* **Bootstrap 5** (maquetación, grid responsive, modales y componentes UI).
* **JavaScript (ES6+)** (manipulación del DOM, gestión de estado, validaciones, `localStorage` y consumo de API REST con `fetch`).

### Backend y Persistencia
* **Java 21** y **Spring Boot 3.4.3** (API REST con operaciones CRUD).
* **PostgreSQL** (base de datos relacional para persistencia).

---

## Estructura del Proyecto Frontend

```text
planificador-tareas/
├── css/
│   └── styles.css       # Estilos personalizados y temas visuales
├── js/
│   ├── index.js         # Lógica de interfaz, eventos y renderizado en el DOM
│   └── taskManager.js   # Gestión de tareas y conexión con la API / almacenamiento
├── index.html           # Estructura principal de la aplicación
└── README.md            # Documentación y enlaces de despliegue
