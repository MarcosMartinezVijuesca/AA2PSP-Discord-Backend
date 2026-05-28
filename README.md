# 🎮 Discord Backend API - NestJS

## 📌 Descripción del proyecto

Este proyecto consiste en el desarrollo de una API REST utilizando **NestJS** que simula el funcionamiento de una plataforma de comunicación en tiempo real inspirada en Discord.

La aplicación permite gestionar:

- Usuarios
- Servidores (Guilds)
- Canales
- Mensajes

Además, se han implementado membresías para que los usuarios puedan unirse a servidores y canales, replicando el comportamiento real de Discord.

---

## 🎯 Objetivo

El objetivo principal es construir un backend robusto que:

- Siga una arquitectura REST completa
- Gestione correctamente las relaciones entre entidades
- Controle el acceso mediante autenticación JWT
- Garantice la integridad de los datos con validación de entrada
- Sea desplegable mediante Docker con un solo comando

---

## 🛠️ Tecnologías utilizadas

- **NestJS** → Framework backend basado en Node.js
- **TypeScript** → Lenguaje principal
- **Prisma ORM** → Gestión de base de datos
- **PostgreSQL** → Base de datos relacional
- **Docker / Docker Compose** → Contenerización
- **JWT (JSON Web Tokens)** → Autenticación
- **Passport.js** → Estrategia de autenticación
- **class-validator / class-transformer** → Validación y transformación de datos
- **Swagger (@nestjs/swagger)** → Documentación interactiva de la API
- **bcryptjs** → Hash de contraseñas

---

## 🧱 Arquitectura

La aplicación sigue una arquitectura modular propia de NestJS:

```
src/
├── auth/                  # Autenticación y JWT
│   ├── dto/
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   ├── auth.module.ts
│   └── jwt.strategy.ts
├── users/                 # Gestión de usuarios
│   ├── dto/
│   ├── users.controller.ts
│   ├── users.service.ts
│   └── users.module.ts
├── servers/               # Gestión de servidores
│   ├── dto/
│   ├── servers.controller.ts
│   ├── servers.service.ts
│   └── servers.module.ts
├── channels/              # Gestión de canales
│   ├── dto/
│   ├── channels.controller.ts
│   ├── channels.service.ts
│   └── channels.module.ts
├── messages/              # Gestión de mensajes
│   ├── dto/
│   ├── messages.controller.ts
│   ├── messages.service.ts
│   └── messages.module.ts
├── common/
│   ├── guards/            # JwtAuthGuard
│   └── middleware/        # LoggingMiddleware
├── prisma.service.ts
├── prisma.module.ts
├── app.module.ts
└── main.ts
```

---

## 🗂️ Modelo de datos

Se han definido las siguientes entidades principales:

- **User** — Usuarios registrados
- **Server** — Servidores (Guilds)
- **Channel** — Canales dentro de un servidor
- **Message** — Mensajes en un canal

### 🔗 Relaciones

- Un **Server** pertenece a un **User** (owner)
- Un **Channel** pertenece a un **Server**
- Un **Message** pertenece a un **Channel** y a un **User** (author)

### 🧠 Membresías (lógica Discord)

Se han añadido tablas intermedias para gestionar membresías:

- `ServerMember` — Usuarios que pertenecen a un servidor
- `ChannelMember` — Usuarios que pertenecen a un canal

Esto permite:
- Que un usuario pueda unirse/salir de servidores
- Que un usuario pueda unirse/salir de canales
- Que solo los miembros de un canal puedan enviar y leer mensajes

---

## 🔐 Seguridad y autenticación

Se ha implementado autenticación mediante **JWT**:

- Registro de usuario (`POST /auth/register`)
- Login (`POST /auth/login`)
- Protección de rutas mediante **Guards** (`JwtAuthGuard`)
- Hash de contraseñas con **bcryptjs**

Solo los usuarios autenticados (con token Bearer) pueden acceder a la mayoría de endpoints.

---

## ✅ Validación y transformación

Se utiliza `ValidationPipe` de forma global con:

- **class-validator** → Decoradores de validación en los DTOs (`@IsString`, `@IsEmail`, `@MinLength`, etc.)
- **class-transformer** → Transformación automática de tipos
- `whitelist: true` → Elimina propiedades no definidas en el DTO
- `forbidNonWhitelisted: true` → Rechaza peticiones con propiedades extra

---

## 📡 Endpoints principales

### 👤 Auth
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/auth/register` | Registro de nuevo usuario |
| POST | `/auth/login` | Login, devuelve JWT |

### 👥 Usuarios
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/users` | Listar todos los usuarios |
| GET | `/users/me` | Perfil del usuario autenticado |
| GET | `/users/:id` | Obtener usuario por ID |
| PATCH | `/users/:id` | Actualizar perfil (propio) |
| DELETE | `/users/:id` | Eliminar cuenta (propia) |

### 🏠 Servidores
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/servers` | Crear servidor |
| GET | `/servers` | Listar todos los servidores |
| GET | `/servers/me` | Servidores del usuario actual |
| GET | `/servers/:id` | Obtener servidor por ID |
| GET | `/servers/:id/members` | Miembros del servidor |
| PATCH | `/servers/:id` | Actualizar servidor (owner) |
| DELETE | `/servers/:id` | Eliminar servidor (owner) |
| POST | `/servers/:id/join` | Unirse a un servidor |
| DELETE | `/servers/:id/leave` | Salir de un servidor |

### 💬 Canales
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/servers/:serverId/channels` | Crear canal en servidor (owner) |
| GET | `/servers/:serverId/channels` | Canales de un servidor |
| GET | `/channels/:id` | Obtener canal por ID |
| PATCH | `/channels/:id` | Actualizar canal (server owner) |
| DELETE | `/channels/:id` | Eliminar canal (server owner) |
| POST | `/channels/:id/join` | Unirse a un canal |
| DELETE | `/channels/:id/leave` | Salir de un canal |
| GET | `/channels/:id/members` | Miembros del canal |

### 📨 Mensajes
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/channels/:channelId/messages` | Enviar mensaje (miembro del canal) |
| GET | `/channels/:channelId/messages` | Obtener mensajes del canal |
| PATCH | `/messages/:id` | Editar mensaje (autor) |
| DELETE | `/messages/:id` | Eliminar mensaje (autor o server owner) |

---

## 📊 Logs y monitorización

Se ha implementado un **middleware personalizado** (`LoggingMiddleware`) que registra cada petición HTTP con:

- Método HTTP
- URL
- Código de estado
- Tiempo de respuesta

Los logs se almacenan en:
- **Consola** (Logger de NestJS)
- **Archivo** `logs.txt` en la raíz del proyecto

---

## 🐳 Despliegue con Docker

### ▶️ Ejecutar el proyecto

```bash
docker-compose up --build
```

Esto levanta automáticamente:
- Base de datos **PostgreSQL** (puerto 5432)
- Backend **NestJS** (puerto 3000)
- Ejecuta las **migraciones de Prisma** al arrancar

### Variables de entorno

| Variable | Valor por defecto |
|----------|-------------------|
| `DATABASE_URL` | `postgresql://postgres:postgres@postgres:5432/discord_db` |
| `JWT_SECRET` | `super_secret_jwt_key_discord_2025` |
| `JWT_EXPIRES_IN` | `7d` |

---

## 🧪 Documentación API (Swagger)

Swagger está disponible en:

```
http://localhost:3000/api/docs
```

Desde ahí se pueden probar todos los endpoints directamente en el navegador.

Para los endpoints protegidos, usa el botón **"Authorize"** e introduce tu token JWT con el formato:

```
Bearer <tu_token>
```

---

## 🚀 Posibles mejoras futuras

- WebSockets para mensajería en tiempo real
- Sistema de roles (admin, moderador, miembro)
- Subida de archivos e imágenes con Multer
- Tests automatizados con Jest
- Cifrado de mensajes

---

## 👨‍💻 Autor
Marcos Martínez
Proyecto realizado para la asignatura de **Programación de Servicios y Procesos (PSP)**  
Grado Superior en **Desarrollo de Aplicaciones Multiplataforma (DAM)**  
Centro San Valero — SEAS, Centro de Formación Abierta — Zaragoza

---

## 📄 Licencia

Uso académico
