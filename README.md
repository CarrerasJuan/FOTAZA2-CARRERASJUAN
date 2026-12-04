# FOTAZA 2 — Programación Web II

Aplicación web comunitaria para almacenar, ordenar, buscar, vender y compartir fotografías en línea. Desarrollada con arquitectura **MVC**, renderizado 100% server-side con **PUG**, **Node.js + Express**, **PostgreSQL** mediante **Sequelize** y sesiones persistentes en PostgreSQL (`connect-pg-simple`).

---

## Despliegue en Entorno Local (Pasos de Evaluación)

```bash
# 1. Clonar el repositorio
git clone https://github.com/CarrerasJuan/FOTAZA2-CARRERASJUAN.git
cd FOTAZA2-CARRERASJUAN

# 2. Instalar dependencias
npm install

# 3. Inicializar la base de datos y cargar datos semilla
npm run db:init

# 4. Configurar variables de entorno
cp .env.example .env

# 5. Iniciar la aplicación
npm start
```

Servidor local: **`http://localhost:3000`**

> **Nota sobre orden de pasos:** Si PostgreSQL en local usa credenciales distintas a las configuradas en `.env`, copiar `.env.example` a `.env` antes de correr `npm run db:init`.

---

## Variables de Entorno

### Entorno local (`.env`)

```env
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=fotaza_db
DB_USER=postgres
DB_PASSWORD=your_password_here
SESSION_SECRET=your_session_secret_here
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
SUPABASE_STORAGE_BUCKET=fotaza-images
```

### Producción (Vercel + Supabase)

```env
NODE_ENV=production
DATABASE_URL=valor_de_POSTGRES_URL_supabase
SESSION_SECRET=your_session_secret_here
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
SUPABASE_STORAGE_BUCKET=fotaza-images
REGISTRATION_ENABLED=true
```

---

## Base de Datos y Respaldo SQL

- **Respaldo en raíz:** `fotaza_backup.sql` (para restauración directa en PostgreSQL con `psql` o `pg_restore`).
- **Esquema SQL oficial:** `database/fotaza_schema.sql` (normalizado en 3FN, claves primarias/foráneas, índices únicos y restricciones `CHECK`).
- **Inicialización automática (`npm run db:init`):** recrea el esquema `public`, ejecuta `database/fotaza_schema.sql` y carga los datos demo con Sequelize (`src/scripts/seedDemoData.js`).
- **Scripts disponibles:**
  - `npm start`: inicia el servidor Express.
  - `npm run db:init`: reinicializa la base de datos y carga los datos semilla.
  - `npm run db:models`: valida modelos Sequelize y asociaciones.
  - `npm run db:sample-post`: crea una publicación de ejemplo.
  - `npm run db:promote <email>`: promueve una cuenta a rol `validator`.

---

## Usuarios de Prueba

### Datos semilla locales (`npm run db:init`)

| Rol | Usuario | Correo | Contraseña | Uso principal |
| :--- | :--- | :--- | :--- | :--- |
| **regular** | `ana_ledesma` | `ana.fotaza@test.com` | `Fotaza123!` | Publicar imágenes, cerrar/moderar comentarios, recibir intereses |
| **regular** | `bruno_comunidad` | `bruno.fotaza@test.com` | `Fotaza123!` | Seguir autores, valorar, comentar, guardar favoritos y usar "Me interesa" |
| **regular** | `clara_estudio` | `clara.fotaza@test.com` | `Fotaza123!` | Contenido protegido con Copyright y marca de agua |
| **validator** | `tomas_editorial` | `tomas.fotaza@test.com` | `Fotaza123!` | Acceso a `/validator` para moderar publicaciones con > 3 denuncias |

### Cuentas de prueba en producción (Vercel + Supabase)

| Rol | Usuario | Correo | Contraseña |
| :--- | :--- | :--- | :--- |
| **validator** | `Juan` | `johntest@gmail.com` | `test123` |
| **regular** | `Leo` | `leomessi@gmail.com` | `lacuartaesnuestra` |
| **regular** | `Angel` | `angel@gmail.com` | `angeldimaria` |
| **regular** | `Kylian` | `kylian@gmail.com` | `cebollita` |

---

## Requerimientos Funcionales Implementados

1. **Autenticación y Control de Acceso:**
   - Visitantes anónimos solo visualizan contenido público (imágenes sin Copyright). Imágenes con Copyright (`copyright`, `cc-by-nc` o licencias personalizadas) muestran restricción de acceso.
   - Todas las interacciones (publicar, comentar, valorar, denunciar, seguir, colecciones, "me interesa", mensajería) requieren sesión activa.
   - Si una cuenta pasa a `inactive`, se bloquea el login y se invalida cualquier sesión abierta.

2. **Gestor de Contenidos e Interacciones:**
   - **Publicación:** título, descripción opcional, 1 o más imágenes (hasta 5 archivos o URL), 1 o más etiquetas, selección de licencia y marca de agua personalizada.
   - **Denuncias de publicaciones:** motivo seleccionable y descripción obligatoria. Al recibir una denuncia activa, la publicación queda bloqueada para edición y eliminación por el autor.
   - **Panel del Validador (`/validator`):** recibe publicaciones con **más de 3 denunciantes distintos** (`> 3` en denuncias de publicación). Permite desestimar denuncias o dar de baja la publicación; al acumular 3 bajas, el autor pasa a estado `inactive`.
   - **Comentarios y moderación:** los autores pueden cerrar o reabrir comentarios en cualquier momento conservando los comentarios previos. Comentarios ajenos (no del autor) pueden denunciarse; el autor visualiza las denuncias organizadas por comentario y puede eliminarlos.
   - **Valoraciones:** 1 voto por usuario (entre 1 y 5 en pasos de 0.5), prohibido para el autor, mostrando promedio y total de votos.
   - **Balance en Portada (`/`):** 50% de publicaciones destacadas bien valoradas (promedio ≥ 3.5 y al menos 2 votos) y 50% de publicaciones recientes para dar visibilidad equilibrada a nuevos aportes.
   - **Botón "Me interesa" y Mensajería Privada (`/interests/:interestId/chat`):** comparte el perfil del interesado, genera notificación y habilita un chat privado directo vinculado al interés.

3. **Motor de Búsqueda (`/search`):**
   - Filtros combinables por texto (título/descripción), etiqueta, tipo de licencia, autor y ordenamiento (recientes, antiguas, mejor valoradas), respetando la restricción de Copyright para anónimos.

4. **Seguimiento de Usuarios (`/users/:id`, `/posts/following`):**
   - Seguir / dejar de seguir, contadores en perfil, bloqueo de auto-seguimiento y duplicados, y feed dedicado de usuarios seguidos.

5. **Gestor de Notificaciones (`/notifications`):**
   - Registra tipo de evento (comentario, valoración, seguimiento, interés, mensaje, denuncia), usuario actor, fecha, badge de no leídas en la barra superior y acción para marcar como leída.

6. **Colecciones y Favoritos (`/collections`):**
   - Guardado rápido en `⭐ Favoritos` con un clic y creación de colecciones privadas personalizadas sin publicaciones duplicadas.

---

## Documentación de Rutas / Endpoints

### Acceso público

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/` | Portada con selección balanceada (50% destacadas / 50% recientes) |
| `GET` | `/health` | Estado de la aplicación y conexión a PostgreSQL |
| `GET` | `/posts` | Listado general de publicaciones activas |
| `GET` | `/posts/:id` | Detalle de publicación (oculta media protegida a anónimos) |
| `GET` | `/posts/tags/:tagId` | Publicaciones filtradas por etiqueta |
| `GET` | `/search` | Buscador combinable (`q`, `tag`, `license`, `author`, `sort`) |
| `GET` / `POST` | `/auth/login`, `/auth/register` | Inicio de sesión y registro de usuarios |

### Con sesión activa (`requireSession`)

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `POST` | `/auth/logout` | Cierre de sesión y limpieza de cookie |
| `GET` | `/posts/following` | Feed de publicaciones de usuarios seguidos |
| `GET` / `POST` | `/posts/create`, `/posts` | Formulario y creación de publicación (1+ imágenes y 1+ tags) |
| `GET` / `POST` | `/posts/:id/edit` | Edición de publicación (bloqueada si tiene denuncias activas) |
| `POST` | `/posts/:id/delete` | Eliminación de publicación (bloqueada si tiene denuncias activas) |
| `POST` | `/posts/:id/toggle-comments` | Cierre o reapertura dinámica de comentarios por el autor |
| `POST` | `/posts/:id/comments` | Publicar comentario (si están habilitados) |
| `POST` | `/posts/:id/comments/:commentId/delete` | Eliminar comentario (autor del comentario, autor del post o validador) |
| `POST` | `/posts/:id/comments/:commentId/reports` | Denunciar comentario ajeno |
| `POST` | `/posts/:id/ratings` | Valorar publicación (1 a 5 en pasos de 0.5, una vez por usuario) |
| `POST` | `/posts/:id/reports` | Denunciar publicación (motivo y descripción obligatorios) |
| `POST` | `/posts/:id/favorite` | Guardado rápido en colección personal `⭐ Favoritos` |
| `GET` / `POST` | `/users/:id`, `/users/:id/edit` | Perfil de usuario y edición de datos / avatar |
| `POST` | `/users/:id/follow`, `/users/:id/unfollow` | Seguir o dejar de seguir a un usuario |
| `GET` / `POST` | `/collections`, `/collections/create`, `/collections/:id`, `/collections/:id/items` | Gestión de colecciones privadas personales |
| `GET` / `POST` | `/interests`, `/interests/:postId/delete` | Marcar o quitar "Me interesa" en una publicación |
| `GET` / `POST` | `/interests/:interestId/chat` | Mensajería privada directa entre interesado y autor |
| `GET` / `POST` | `/notifications`, `/notifications/:id/read` | Listado de notificaciones y marcado como leída |

### Panel de moderación (`requireRole("validator")`)

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/validator` | Bandeja de publicaciones con > 3 denunciantes distintos |
| `POST` | `/validator/posts/:postId/dismiss-reports` | Desestimar denuncias activas de la publicación |
| `POST` | `/validator/posts/:postId/deactivate` | Dar de baja la publicación (e inactivar cuenta al acumular 3 bajas) |

---

## Estructura del Proyecto

```text
FOTAZA2-CARRERASJUAN/
├── fotaza_backup.sql               # Copia de seguridad PostgreSQL en raíz
├── package.json
├── .env.example
├── README.md
├── database/
│   ├── fotaza_schema.sql           # Esquema DDL relacional 3FN + CHECK
│   └── fotaza_seed.sql             # Semilla SQL alternativa
├── public/
│   ├── css/main.css
│   ├── images/demo/
│   └── js/main.js
└── src/
    ├── app.js                      # Express, sesiones PostgreSQL, middlewares y Home balanceada
    ├── server.js                   # Punto de entrada HTTP
    ├── config/database.js          # Conexión dual PostgreSQL (local / DATABASE_URL SSL)
    ├── controllers/                # Lógica MVC por módulo
    ├── middlewares/                # Sesión, roles, uploads Multer, manejo de errores HTML/JSON
    ├── models/                     # Modelos Sequelize y asociaciones
    ├── routes/                     # Enrutamiento modular
    ├── scripts/                    # dbInit, seedDemoData, checkModels, promoteUser
    ├── services/mediaStorageService.js
    ├── utils/mediaVisibility.js
    └── views/                      # Plantillas PUG server-side
```

---

## Informe de Problemas Encontrados y Soluciones

1. **Sesiones e imágenes en entorno serverless (Vercel + Supabase):**
   - *Problema:* Las sesiones en memoria (`MemoryStore`) y el guardado en disco local no persisten en funciones serverless de Vercel, y las cookies `secure` detrás de proxy inverso requieren confiar en los headers `X-Forwarded-*`.
   - *Solución:* Se integró `connect-pg-simple` sobre PostgreSQL (`session`), `app.set("trust proxy", 1)` en `src/app.js`, conexión dual por `DATABASE_URL` con SSL / variables locales en `src/config/database.js` y subida directa a Supabase Storage.

2. **Validación de nombres de usuario frente a datos semilla y nombres completos:**
   - *Problema:* La expresión regular inicial impedía guiones bajos usados en cuentas semilla (`ana_ledesma`) y bloqueaba espacios.
   - *Solución:* Se ajustó el patrón en `src/models/User.js` a `/^[a-zA-Z_áéíóúüñÁÉÍÓÚÜÑ ]+$/`, manteniendo la restricción contra números.

3. **Integridad referencial al eliminar comentarios denunciados o intereses con chat:**
   - *Problema:* Las claves foráneas en `reports.comment_id` y `messages.interest_id` impedían borrar comentarios denunciados o intereses con mensajes previos.
   - *Solución:* Se implementó limpieza ordenada de dependencias (`NotificationReport`, `Report`, `NotificationComment` en `commentController.remove`; `Message`, `NotificationInterest` en `interestController.remove` y `postController.deletePostDependencies`).

4. **Separación entre denuncias a publicaciones y denuncias a comentarios:**
   - *Problema:* Las denuncias sobre comentarios compartían `post_id` con las denuncias de la publicación, pudiendo bloquear erróneamente la edición del post o enviarlo al validador.
   - *Solución:* Se filtró por `comment_id: null` en todas las consultas de estado/umbral de publicaciones y en el panel `/validator`.
