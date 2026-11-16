# FOTAZA 2 — Programación Web II

Aplicación web comunitaria para compartir, clasificar, buscar, adquirir y moderar contenido fotográfico y visual en línea. Desarrollada siguiendo arquitectura Modelo-Vista-Controlador (MVC), renderizado server-side estricto con **PUG**, persistencia relacional en **PostgreSQL** mediante **Sequelize**, y autenticación basada en sesiones seguras.

---

## 🚀 Despliegue en Entorno Local (Pasos de Evaluación Oficial)

Tal como lo especifica la cátedra, la aplicación se instala y ejecuta siguiendo **únicamente estos 5 pasos**:

```bash
# 1. Clonar el repositorio
git clone https://github.com/CarrerasJuan/FOTAZA2-CARRERASJUAN.git
cd FOTAZA2-CARRERASJUAN

# 2. Instalar dependencias
npm install

# 3. Inicializar la base de datos y cargar datos semilla
npm run db:init

# 4. Configurar variables de entorno
# Copiar .env.example a .env y ajustar credenciales de PostgreSQL si difieren de las por defecto
cp .env.example .env

# 5. Iniciar la aplicación
npm start
```

Una vez iniciado el servidor, acceder en el navegador a:
👉 **`http://localhost:3000`**

---

## ⚙️ Variables de Entorno (`.env`)

El archivo `.env.example` en la raíz contiene las variables requeridas:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=fotaza_db
DB_USER=postgres
DB_PASSWORD=postgres
SESSION_SECRET=fotaza2_secret_session_key_2026_carrerasjuan

# Configuración opcional para almacenamiento en la nube (si no se configuran, el sistema almacena imágenes localmente en /public/uploads/ automáticamente):
SUPABASE_URL=https://dummy.supabase.co
SUPABASE_SERVICE_ROLE_KEY=dummy_service_role_key
SUPABASE_STORAGE_BUCKET=fotaza-images
```

---

## 💾 Base de Datos y Respaldo SQL

La base de datos cumple con la **3FN (Tercera Forma Normal)**, claves foráneas, restricciones de integridad referencial, índices y cascadas adecuadas.

- **Copia de seguridad en la raíz:** `fotaza_backup.sql` (disponible directamente en la raíz del proyecto para restauración nativa con `psql` o `pg_restore`).
- **Mecanismo de inicialización automático:** `npm run db:init`
  1. Conecta al motor PostgreSQL.
  2. Limpia y regenera el esquema `public`.
  3. Ejecuta la estructura de tablas oficial (`database/fotaza_schema.sql`).
  4. Carga datos demostrativos completos con Sequelize (`src/scripts/seedDemoData.js`).
- **Verificación de modelos y asociaciones:** `npm run db:models`

---

## 👥 Usuarios de Prueba y Roles del Sistema

El sistema implementa dos roles activos (**regular** y **validator**). Se proporcionan múltiples usuarios de prueba precargados para testear cada rol y escenario:

| Rol | Usuario | Correo | Contraseña | Propósito de prueba |
| :--- | :--- | :--- | :--- | :--- |
| **regular** | `ana_fotaza` | `ana.fotaza@example.com` | `fotaza123` | Publicar fotos, editar, cerrar comentarios, recibir intereses |
| **regular** | `ana_ledesma` | `ana.fotaza@test.com` | `Fotaza123!` | Autora de paisajes y publicaciones destacadas en portada |
| **regular** | `bruno_comunidad` | `bruno.fotaza@test.com` | `Fotaza123!` | Interacciones sociales, valoraciones, seguir autores, me interesa |
| **regular** | `clara_estudio` | `clara.fotaza@test.com` | `Fotaza123!` | Contenido protegido con Copyright y marcas de agua personalizadas |
| **validator** | `validador_fotaza` | `validador.fotaza@example.com` | `validator123` | Acceso al panel `/validator` para desestimar denuncias o dar de baja |
| **validator** | `tomas_editorial` | `tomas.fotaza@test.com` | `Fotaza123!` | Validador activo con rol administrativo para moderación |

> **Nota para evaluación rápida:** Todas las contraseñas son seguras y están hasheadas con `bcrypt`.

---

## 📋 Cumplimiento de Requerimientos Funcionales (Cátedra)

### 1. Sistema de Autenticación y Autorización
- **Restricción de visitantes anónimos:** Usuarios sin sesión solo pueden visualizar publicaciones públicas y sin Copyright. Las imágenes protegidas con Copyright muestran una advertencia y requieren iniciar sesión.
- **Interacciones exclusivas para registrados:** Subir contenido, comentar, valorar (1-5 estrellas), denunciar, marcar "me interesa" y seguir usuarios requieren sesión activa (`requireSession` middleware).

### 2. Gestor de Contenidos (Imágenes)
- **Publicación:** Título, descripción opcional, etiquetas múltiples, selección de licencia y texto de marca de agua personalizado.
- **Licencias y Marca de Agua:** Licencias públicas (`standard`, `public-domain`, `cc-by`) y protegidas (`copyright`, `cc-by-nc`). Las imágenes con Copyright se protegen con marca de agua configurable por el autor.
- **Bloqueo por Denuncia:** Una vez que una publicación recibe una denuncia activa, queda bloqueada para edición por parte del autor.
- **Mesa de Trabajo del Validador:** Si una publicación acumula denuncias de más de 3 usuarios distintos, ingresa a la bandeja `/validator`. El validador puede **desestimar** o **dar de baja** la publicación.
- **Inactivación de Cuenta:** Si un autor acumula 3 publicaciones dadas de baja por el validador, su cuenta pasa automáticamente a estado `inactive`.
- **Cierre de Comentarios en cualquier momento:** El autor dispone de una acción rápida en el detalle del post para abrir o cerrar comentarios en cualquier instante, preservando los comentarios emitidos hasta el cierre.
- **Moderación de Comentarios denunciados:** Usuarios ajenos pueden denunciar comentarios. El autor visualiza las denuncias organizadas por motivo y puede eliminar comentarios indebidos.
- **Valoraciones (Ratings):** Escala de 1 a 5 estrellas. Un voto por usuario; el autor no puede votar su propio contenido. Se visualiza promedio en estrellas y total de votos.
- **Criterio de Balance en Portada (Home):**
  - **50% Contenido Destacado:** Prioridad a publicaciones con valoración promedio ≥ 3.5 y cantidad considerable de votos (≥ 2 votos).
  - **50% Contenido Reciente / Balance:** Publicaciones nuevas y de autores emergentes para asegurar visibilidad equitativa y dinamismo en la comunidad.
- **Botón "Me interesa" y Mensajería Privada (`/messages`):** Cuando un comprador presiona *"Me interesa"* en una fotografía, el sistema:
  1. Comparte el perfil del interesado con el autor.
  2. Genera una notificación en tiempo real.
  3. Abre automáticamente un canal de **mensajería privada interna** entre ambos usuarios (con referencia a la foto) para acordar el precio, licenciamiento y entrega.

### 3. Motor de Búsqueda Flexible y Combinable (`/search`)
Permite combinar simultáneamente:
1. Término de texto libre (título o descripción).
2. Filtro por Etiqueta (selector de tags disponibles).
3. Filtro por Tipo de Licencia (Todas, Solo con Copyright, Sin Copyright / Públicas).
4. Filtro por Nombre de Usuario / Autor.
5. Criterio de ordenamiento (Más recientes, Más antiguas, Mejor valoradas por estrellas).

### 4. Seguimiento de Usuarios (Followers)
- Seguir y dejar de seguir con un clic.
- Contador de seguidores y seguidos en el perfil.
- Restricción de auto-seguimiento y duplicados.
- Sección dedicada de feed: `/posts/following` ("Publicaciones de usuarios que sigo").

### 5. Gestor de Notificaciones (`/notifications`)
- Alertas en tiempo real para: nuevos comentarios, valoraciones de estrellas, botón "me interesa", nuevos seguidores y denuncias.
- Indicador de estado (leída / no leída) y botón "Marcar como leída".

### 6. Gestión de Colecciones y Favoritos (`/collections`)
- **Guardar como Favorita con 1 clic:** Botón *"Guardar en Favoritos ⭐"* directo en el detalle de la foto, gestionando automáticamente la colección personal de favoritos del usuario sin duplicados.
- **Creación de colecciones personalizadas:** El usuario puede crear colecciones ilimitadas (ej. *Paisajes*, *Ideas*, *Inspiración*).
- **Privacidad estricta:** Las colecciones solo pueden ser vistas por su propietario.
- **Prevención de duplicados:** Una misma publicación no puede agregarse dos veces a la misma colección.

---

## 🛠️ Informe de Problemas Encontrados y Soluciones Aplicadas

En cumplimiento con las pautas de presentación de la cátedra (*"un breve informe que cuente con qué problemas se encontró y cómo los solucionó durante el desarrollo del proyecto"*):

1. **Problema con validación de expresiones regulares en nombres de usuario:**
   - *Situación:* La validación inicial en el modelo Sequelize `User` usaba `/^[a-zA-ZáéíóúüñÁÉÍÓÚÜÑ]+$/` para evitar números, pero accidentalmente bloqueaba guiones bajos (`_`), impidiendo la inserción de usuarios legítimos como `ana_fotaza` o `validador_fotaza`.
   - *Solución:* Se ajustó la expresión regular a `/^[a-zA-Z_áéíóúüñÁÉÍÓÚÜÑ]+$/`, manteniendo la prohibición de dígitos numéricos y permitiendo nombres de usuario convencionales con guion bajo.

2. **Dependencia estricta de servicios externos de almacenamiento en la nube (Supabase Storage):**
   - *Situación:* En un entorno de corrección o evaluación local sin conexión o sin claves activas de Supabase, la subida de fotos fallaba con un error de configuración.
   - *Solución:* Se rediseñó `mediaStorageService.js` con una estrategia dual: intenta almacenar en Supabase Storage cuando hay credenciales válidas en producción, y realiza un fallback automático e instantáneo al almacenamiento en disco local (`public/uploads/`) cuando corre en entorno local.

3. **Criterio de balance en Portada no documentado ni tipificado:**
   - *Situación:* La página principal realizaba una ordenación simple por fecha, sin ponderar la preferencia por imágenes con buenas calificaciones ni balancear con imágenes nuevas.
   - *Solución:* Se programó un algoritmo de partición que extrae publicaciones con promedio ≥ 3.5 y votos considerables, y las combina en un ratio 50/50 con publicaciones recientes de nuevos creadores, explicitando la regla tanto en la interfaz como en el código fuente.

4. **Moderación de comentarios por parte del autor:**
   - *Situación:* El modelo de datos contemplaba la denuncia de comentarios (`comment_id`), pero la vista de detalle no permitía a otros usuarios denunciar comentarios ni al autor ver las denuncias agrupadas para tomar la decisión de borrarlos.
   - *Solución:* Se creó el endpoint `POST /posts/:id/comments/:commentId/reports`, se vinculó a las notificaciones del autor, y se agregó en `posts/show.pug` una sección organizada donde el autor ve los motivos de denuncia sobre comentarios antes de eliminarlos.

5. **Cierre de comentarios dinámico:**
   - *Situación:* Para cerrar comentarios era necesario editar la publicación completa, lo cual quedaba imposibilitado si la publicación tenía una denuncia activa.
   - *Solución:* Se implementó el endpoint `POST /posts/:id/toggle-comments`, permitiendo al autor abrir o cerrar comentarios con un solo clic directamente desde el detalle de la imagen, respetando la consigna de poder cerrarlos en cualquier momento.

---

## 📁 Estructura del Proyecto

```text
FOTAZA2-CARRERASJUAN/
├── fotaza_backup.sql          # Copia de seguridad oficial de PostgreSQL en la raíz
├── package.json
├── .env.example
├── README.md
├── database/
│   ├── fotaza_schema.sql      # DDL con esquema relacional 3FN
│   └── fotaza_seed.sql        # Semilla SQL alternativa
├── public/
│   ├── css/main.css           # Estilos responsivos
│   ├── images/demo/           # Galería de imágenes demo
│   ├── uploads/               # Almacenamiento local de posts y avatares
│   └── js/main.js
└── src/
    ├── app.js                 # Configuración Express, sesiones, middlewares y Home balanceado
    ├── server.js              # Arranque del servidor HTTP
    ├── config/                # Conexión Sequelize / PostgreSQL
    ├── controllers/           # auth, post, search, comment, report, validator, etc.
    ├── middlewares/           # autenticación, subida multer, manejo de errores
    ├── models/                # Modelos Sequelize y asociaciones relacionales
    ├── routes/                # Rutas modulares
    ├── services/              # mediaStorageService (dual Supabase / Local)
    ├── utils/                 # mediaVisibility y cálculo de licencias
    └── views/                 # Plantillas PUG (renderizado del lado del servidor)
```

---

## 🎓 Autor

- **Alumno:** Juan Esteban Carreras
- **Materia:** Programación Web II (WEB2)
- **Carrera:** Desarrollador de Software
- **Año:** 2026
