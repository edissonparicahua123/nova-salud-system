# Nova Salud - Frontend

Interfaz de usuario moderna y responsiva para el sistema Nova Salud, diseñada para facilitar la operación diaria del negocio.

## 🎨 Tecnologías

- **React**: Librería de UI.
- **Vite**: Build tool rápido.
- **Tailwind CSS**: Framework de utilidades CSS para diseño.
- **React Router**: Navegación SPA.
- **Axios**: Cliente HTTP.
- **Recharts**: Gráficos de datos.
- **Lucide React**: Iconografía.

## ⚙️ Configuración e Instalación

1.  **Instalar dependencias:**

    ```bash
    npm install
    ```

2.  **Configurar variables de entorno:**
    Crea un archivo `.env` en la raíz de `frontend`:

    ```env
    VITE_API_URL=http://localhost:3000/api
    ```

3.  **Ejecutar en desarrollo:**

    ```bash
    npm run dev
    ```
    La aplicación estará disponible en `http://localhost:5173`.

## 📦 Estructura del Proyecto

```
frontend/
├── src/
│   ├── components/     # Componentes reutilizables
│   │   ├── Common/     # Modales, Tablas, Inputs
│   │   ├── Dashboard/  # Widgets y Gráficos
│   │   ├── Layout/     # Sidebar, Navbar
│   │   └── Sales/      # Lógica del POS
│   ├── context/        # AuthProvider (Context API)
│   ├── pages/          # Vistas principales (Login, Dashboard, etc.)
│   ├── services/       # Comunicación con la API (Axios)
│   └── utils/          # Funciones auxiliares
└── index.html
```

## 🧩 Módulos Principales

-   **Dashboard**: Resumen visual del estado del negocio.
-   **Punto de Venta**: Interfaz optimizada para cajeros con búsqueda rápida y carrito.
-   **Inventario**: ABM (Alta, Baja, Modificación) de productos con control de stock.
-   **Reportes**: Tablas detalladas de historial de transacciones.
