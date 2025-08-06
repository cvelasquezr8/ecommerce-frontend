# Ecommerce Frontend

Cliente web desarrollado en React.

---

## 📋 Descripción

Este repositorio contiene la aplicación frontend de **Ecommerce Frontend**, construida con React. Proporciona la interfaz de usuario para gestionar las operaciones principales y consumirá APIs expuestas por el backend.

---

## 🚀 Requisitos

-   **Node.js** v20.x o superior
-   **npm** v8.x o superior (se instala junto a Node.js)

---

## 🛠️ Instalación

1. **Clonar el repositorio**
    ```bash
    git clone https://github.com/cvelasquezr8/ecommerce-frontend.git
    ```
2. **Acceder al proyecto**
    ```bash
    cd ecommerce-frontend
    ```
3. **Instalar dependencias**
    ```bash
    npm install
    ```

---

## 🔧 Configuración de variables de entorno

1. **Crear el archivo de configuración**
    ```bash
    cp .env.template .env
    ```
2. **Editar** Abre el archivo `.env` y modifica el valor de la variable necesaria:
    ```env
    # Cambia el valor de esta variable por
    REACT_APP_API_URL=https://us-central1-e-commerce-b7f6e.cloudfunctions.net/api
    ```

---

## ▶️ Ejecución en modo desarrollo

Arranca el servidor de desarrollo:

```bash
npm run dev
```

Una vez compilado, abre tu navegador en la URL que aparezca en consola, por ejemplo:

```
http://localhost:3000 ó http://localhost:5173
```

---

## 🐱‍💻 Usuario administrador

Puedes realizar login con el usuario administrador que he preparado para ti. 🙂

```
correo: admin@hiberus.com
password: hiberusAdmin@

```

---

## 🤞 Repositorios principales

-   FrontEnd (React + TS): https://github.com/cvelasquezr8/ecommerce-frontend
-   BackEnd (Node + TS): https://github.com/cvelasquezr8/ecommerce-backend

---

## 📄 Licencia

Este proyecto está bajo la licencia MIT. Consulta el archivo [LICENSE](./LICENSE) para más detalles.
