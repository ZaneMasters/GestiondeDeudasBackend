# Gestión de Deudas (Backend)

Este proyecto es una API RESTful para la gestión de deudas y usuarios, construida con Node.js y Express.

## 🚀 Despliegue Local

### Requisitos
- Node.js (v16 o superior)
- Docker y Docker Compose

### Pasos para iniciar

1.  **Clonar el repositorio y entrar al directorio:**
    ```bash
    cd gestiondedeudasback
    ```

2.  **Instalar dependencias:**
    ```bash
    npm install
    ```

3.  **Configurar variables de entorno:**
    El archivo `.env` ya cuenta con una configuración por defecto para desarrollo local.
    ```env
    PORT=3000
    DB_HOST=localhost
    ...
    JWT_SECRET=tu_secreto_seguro
    ```

4.  **Iniciar bases de datos (PostgreSQL y DynamoDB):**
    ```bash
    docker-compose up -d
    ```

5.  **Inicializar las tablas de la base de datos:**
    Este comando crea las tablas en PostgreSQL y DynamoDB.
    ```bash
    npm run init-db
    ```

6.  **Iniciar el servidor:**
    ```bash
    npm start
    ```
    El servidor correrá en `http://localhost:3000`.

### 🧪 Ejecutar Tests
Para correr las pruebas unitarias:
```bash
npm test
```

## � Endpoints de la API

### Autenticación `(Auth)`

#### Registro
**POST** `/api/auth/register`
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123"}'
```

#### Login
**POST** `/api/auth/login`
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123"}'
# Retorna: { "token": "..." }
```

### Deudas `(Debts)`
> **Nota:** Todos los endpoints requieren el header `Authorization: Bearer <TOKEN>`.

#### Validaciones
- No se puede editar una deuda pagada.
- No se pueden montos negativos.

#### Listar Deudas
**GET** `/api/debts`
```bash
curl -X GET http://localhost:3000/api/debts \
  -H "Authorization: Bearer <TOKEN>"
```

#### Crear Deuda
**POST** `/api/debts`
```bash
curl -X POST http://localhost:3000/api/debts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"amount": 100, "description": "Cena"}'
```

#### Editar Deuda
**PUT** `/api/debts/:id`
```bash
curl -X PUT http://localhost:3000/api/debts/<ID> \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"amount": 150, "description": "Cena Actualizada"}'
```

#### Pagar Deuda
**POST** `/api/debts/:id/pay`
```bash
curl -X POST http://localhost:3000/api/debts/<ID>/pay \
  -H "Authorization: Bearer <TOKEN>"
```

#### Eliminar Deuda
**DELETE** `/api/debts/:id`
```bash
curl -X DELETE http://localhost:3000/api/debts/<ID> \
  -H "Authorization: Bearer <TOKEN>"
```

#### Exportar (JSON / CSV)
**GET** `/api/debts/export?format=csv`
```bash
curl -X GET "http://localhost:3000/api/debts/export?format=csv" \
  -H "Authorization: Bearer <TOKEN>"
```

#### Estadísticas
**GET** `/api/debts/stats`
```bash
curl -X GET http://localhost:3000/api/debts/stats \
  -H "Authorization: Bearer <TOKEN>"
```

## �🛠️ Decisiones Técnicas

### Arquitectura por Capas
Se implementó una arquitectura **Controller-Service-Repository** para separar responsabilidades:
-   **Routes/Controllers**: Manejan la entrada HTTP, validaciones básicas y respuestas.
-   **Services**: Contienen la lógica de negocio (validaciones de dominio, control de acceso).
-   **Repositories**: Abstraen el acceso a datos (SQL para Postgres, SDK para DynamoDB).

### Bases de Datos Híbridas
-   **PostgreSQL**: Se utiliza como fuente de verdad principal para datos relacionales (Usuarios y Deudas), garantizando integridad y ACID.
-   **DynamoDB Local**: Se utiliza como capa de **Caché** para las deudas de los usuarios. Al leer (`GET /debts`), se consulta primero DynamoDB; si no existe, se busca en Postgres y se actualiza el caché. Al escribir (Crear/Editar/Borrar), se invalida el caché.

### Seguridad
-   **JWT (JSON Web Tokens)**: Para autenticación stateless.
-   **Bcrypt**: Para hasheo de contraseñas.
-   **Validaciones**: Se valida que un usuario solo pueda manipular sus propias deudas.
-   **Robustez**: Manejo centralizado de errores para evitar fugas de información o caídas del servidor.

### Funcionalidades Extra
-   **Exportación**: Endpoints dedicados para descargar reportes en JSON o CSV.
-   **Estadísticas**: Agregaciones en SQL para obtener balances rápidamente.
