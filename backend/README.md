# Nova Salud - Backend

API RESTful para el sistema de gestión Nova Salud. Maneja la lógica de negocio, autenticación y comunicación con la base de datos MySQL.

## 🛠️ Tecnologías

- **Node.js**: Entorno de ejecución.
- **Express**: Framework web.
- **MySQL**: Base de datos.
- **Sequelize**: ORM para manejo de base de datos.
- **JWT**: Autenticación segura (JSON Web Tokens).

## ⚙️ Configuración e Instalación

1.  **Instalar dependencias:**

    ```bash
    npm install
    ```

2.  **Configurar variables de entorno:**
    Crea un archivo `.env` en la raíz de `backend` con el siguiente contenido (ajusta según tu entorno):

    ```env
    PORT=3000
    DB_HOST=localhost
    DB_USER=root
    DB_PASSWORD=tu_password
    DB_NAME=nova_salud_db
    JWT_SECRET=tu_secreto_seguro
    JWT_EXPIRES_IN=1d
    Cors_Origin=http://localhost:5173
    ```

3.  **Base de Datos:**
    El sistema sincronizará automáticamente los modelos de Sequelize al iniciar. Asegúrate de tener creada la base de datos especificada en `DB_NAME`.

4.  **Ejecutar el servidor:**

    ```bash
    # Modo desarrollo (con nodemon)
    npm run dev

    # Modo producción
    npm start
    ```

## 📡 Endpoints Principales

-   **Autenticación**:
    -   `POST /api/auth/login`: Iniciar sesión.
    -   `GET /api/auth/me`: Obtener perfil actual.

-   **Dashboard**:
    -   `GET /api/dashboard/stats`: Estadísticas generales.
    -   `GET /api/dashboard/chart`: Datos para gráficos.

-   **Productos**:
    -   `GET /api/products`: Listar productos.
    -   `POST /api/products`: Crear producto.

-   **Ventas**:
    -   `POST /api/sales`: Registrar nueva venta.
    -   `GET /api/sales`: Historial de ventas.

## 📂 Estructura de Carpetas

```
backend/
├── config/         # Configuración de DB
├── controllers/    # Lógica de los endpoints
├── middlewares/    # Validaciones y auth
├── models/         # Modelos de Sequelize
├── routes/         # Definición de rutas
└── server.js       # Punto de entrada
```
