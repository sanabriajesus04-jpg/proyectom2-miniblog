# API MiniBlog

API REST para gestionar autores (authors), publicaciones (posts) y comentarios (comments) de un blog. Proyecto Integrador del módulo 2.

## Tecnologías

- Node.js
- Express 5
- PostgreSQL (librería `pg`)
- dotenv
- Jest y supertest (tests)
- OpenAPI 3.0 / Swagger (documentación)

## Requisitos previos

- Node.js instalado
- PostgreSQL instalado y en ejecución

## Instalación

1. Clonar el repositorio e instalar las dependencias:

```bash
npm install
```

2. Crear el archivo `.env` a partir del ejemplo:

```bash
cp .env.example .env
```

En Windows (PowerShell):

```powershell
Copy-Item .env.example .env
```

3. Editar `.env` con tus datos reales:

```
PORT=3000
DATABASE_URL=postgresql://postgres:tu_password@localhost:5432/miniblog
```

| Variable | Descripción |
|---|---|
| `PORT` | Puerto en el que corre el servidor |
| `DATABASE_URL` | Cadena de conexión a PostgreSQL |

## Base de datos

1. Crear la base de datos `miniblog` en PostgreSQL.
2. Ejecutar el script que crea las tablas (`authors`, `posts` y `comments`):

```bash
psql -U postgres -d miniblog -f sql/setup.sql
```

3. Opcional: cargar datos de ejemplo (authors, posts y comments). El script se puede ejecutar más de una vez sin duplicar datos:

```bash
psql -U postgres -d miniblog -f sql/seed.sql
```

Atención: `sql/setup.sql` borra las tablas si ya existen y las vuelve a crear.

Si ya tenés una base con `authors` y `posts` y solo querés agregar la tabla `comments` **sin borrar datos**, usá este script. También se puede ejecutar más de una vez:

```bash
psql -U postgres -d miniblog -f sql/add_comments.sql
```

## Ejecución

Modo desarrollo (se reinicia al guardar cambios):

```bash
npm run dev
```

Modo normal:

```bash
npm start
```

El servidor queda disponible en `http://localhost:3000`.

## Endpoints

### Authors

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/authors` | Listar todos los authors |
| GET | `/authors/:id` | Obtener un author por id |
| POST | `/authors` | Crear un author |
| PUT | `/authors/:id` | Actualizar un author |
| DELETE | `/authors/:id` | Eliminar un author (y sus posts y comments) |

### Posts

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/posts` | Listar todos los posts |
| GET | `/posts/:id` | Obtener un post por id |
| GET | `/posts/author/:authorId` | Obtener un author con todos sus posts |
| POST | `/posts` | Crear un post |
| PUT | `/posts/:id` | Actualizar un post |
| DELETE | `/posts/:id` | Eliminar un post (y sus comments) |

### Comments

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/posts/:id/comments` | Listar los comments de un post |
| POST | `/posts/:id/comments` | Crear un comment en un post |

### Ejemplos de datos

Crear un author (`name` y `email` son obligatorios):

```json
{
  "name": "Ana García",
  "email": "ana@example.com",
  "bio": "Desarrolladora full-stack"
}
```

Crear un post (`title`, `content` y `author_id` son obligatorios; `published` es opcional y por defecto es `false`):

```json
{
  "title": "Introducción a Node.js",
  "content": "Node.js es un runtime de JavaScript...",
  "author_id": 1,
  "published": true
}
```

Crear un comment en el post `:id` (`content` y `author_id` son obligatorios):

```json
{
  "content": "Muy buena introducción, gracias por compartirla.",
  "author_id": 2
}
```

## Códigos de respuesta

| Código | Significado |
|---|---|
| 200 | Operación correcta |
| 201 | Recurso creado |
| 204 | Recurso eliminado, sin contenido |
| 400 | Datos inválidos (id incorrecto, campo faltante, JSON mal escrito o author_id inexistente) |
| 404 | Recurso o ruta no encontrados |
| 409 | El email ya está registrado |
| 500 | Error interno del servidor |

Todos los errores tienen este formato:

```json
{ "error": "Autor no encontrado" }
```

## Tests

Los tests usan Jest y supertest, y se conectan a la base de datos configurada en `.env`. Usá una base local de pruebas, no la de Railway. Los datos de prueba se crean con un email único por ejecución y se eliminan al final (al borrar el author de prueba se borran también sus posts y comments por `ON DELETE CASCADE`).

```bash
npm test
```

Son 38 tests que cubren:

- **Authors:** crear, listar, obtener, actualizar y eliminar (200, 201 y 204), email repetido (409), id inválido (400), campos obligatorios faltantes (400) e inexistentes (404).
- **Posts:** crear, listar, obtener, actualizar, eliminar y obtener un author con sus posts, más los casos de error (400 y 404).
- **Comments:** crear y listar los comments de un post, contenido o `author_id` faltante o inexistente (400), post inexistente (404) e id inválido (400).
- **Errores generales:** JSON mal formado (400), ruta inexistente (404), texto demasiado largo (400), id fuera del rango de integer (400) y la ruta raíz.

## Documentación de la API (Swagger / OpenAPI)

La documentación completa de authors, posts y comments está en el archivo [`openapi.yaml`](openapi.yaml) (OpenAPI 3.0). Incluye el servidor local y el servidor público de Railway.

- **Ver la documentación en Swagger:** [Abrir en Swagger Editor](https://editor.swagger.io/?url=https://raw.githubusercontent.com/sanabriajesus04-jpg/proyectom2-miniblog/main/openapi.yaml)
- **Archivo de especificación:** [openapi.yaml](openapi.yaml)

## Estructura del proyecto

```
sql/            Scripts de la base de datos (setup.sql, seed.sql y add_comments.sql)
src/
  app.js        Configuración de Express y rutas
  server.js     Arranque del servidor
  db/           Conexión a PostgreSQL
  routes/       Rutas de authors, posts y comments (validaciones)
  services/     Consultas a la base de datos
  middlewares/  Manejo de errores
tests/          Tests de la API
openapi.yaml    Documentación OpenAPI
```

## Deploy

La API está desplegada en [Railway](https://railway.com) junto con una base de datos PostgreSQL.

**URL pública:** https://proyectom2-miniblog-production-5de5b10d.up.railway.app

**URL interna (dentro de la red de Railway):** `proyectom2-miniblog.railway.internal`

Ejemplo: `GET https://proyectom2-miniblog-production-5de5b10d.up.railway.app/authors`

### Pasos

1. Subir el proyecto a GitHub (el archivo `.env` no se sube, solo `.env.example`).
2. En Railway, crear un proyecto nuevo desde el repositorio de GitHub.
3. Agregar un servicio de base de datos PostgreSQL al mismo proyecto.
4. En el servicio de la API, entrar a **Variables** y crear `DATABASE_URL` con el valor `${{Postgres.DATABASE_URL}}`. Es una referencia al servicio Postgres, así la contraseña no queda escrita en ningún archivo.
5. Crear las tablas `authors`, `posts` y `comments` en la base de datos de Railway a partir de `sql/setup.sql`. Si la base ya tiene datos y solo falta la tabla `comments`, ejecutar `sql/add_comments.sql`: no borra nada y se puede correr más de una vez.
6. En el servicio de la API, entrar a **Ajustes → Redes públicas → Generar dominio** (puerto 8080).
7. Cada `git push` a la rama `main` dispara un nuevo despliegue automático.

### Variables de entorno

| Variable | Valor |
|---|---|
| `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` |


## Uso de inteligencia artificial

Durante el desarrollo de este proyecto usé un asistente de IA (Claude, de Anthropic) como apoyo para aprender y avanzar paso a paso.

### En qué me ayudó

- **Guía del desarrollo:** me indicó los pasos para construir la API (base de datos, conexión, endpoints, validaciones, manejo de errores, tests, documentación OpenAPI y README), explicando qué hace cada paso.
- **Solución de errores:** cuando un comando o un archivo fallaba, le pegué el mensaje de error y me ayudó a entender la causa y a corregirla. Por ejemplo, problemas de PowerShell al pegar bloques de código y errores de sangría en el archivo `openapi.yaml`.
- **Evaluación del proyecto:** le pedí que revisara el avance según lo solicitado en la consigna, para detectar qué faltaba.
- **Borradores de código y documentación:** propuso el código de los tests, el archivo `openapi.yaml` y este README, a partir de los archivos reales de mi proyecto que le mostré.

### Qué hice yo

- Ejecuté cada comando en mi equipo y pegué los resultados para confirmar que todo funcionaba.
- Probé los endpoints y los casos de error (por ejemplo, el JSON mal escrito).
- Corrí los tests (`npm test`) y validé la documentación con el validador de OpenAPI (Redocly) hasta que no quedaron errores.
- Detecté y corregí los problemas que aparecieron en el proceso.
- Guardé el avance con commits de Git en cada etapa.


### Prompts utilizados

Ejemplos de mensajes reales que le envié al asistente, copiados tal cual:

**Prompt 1** (para qué lo usé: Para darle el contexto de las tareas que vamos a realizar, y sabe que sera mi apoyo en todo el proceso. y sobre todo que lo hagamos de forma ordenada, prolija y que ambos entendamos que hacemos.)

```text
Seras mi asistente en el desarrollo de mi proyecto,(le damos el contexto del trabajo). Para entendernos y llevar buena comunicacion tendremos reglas:
1- Ir paso a paso
2- Ir Ordenados y Prolijos
3- Codigo lejible en el tiempo
4- Buenas practicas de codigo y de commit.
```

**Prompt 2** (para qué lo usé: Para evaluar mi proyecto e ir avanzando paso a paso hasta que la tarea quede bien formada para pasar a la siguiente)

```text
Vas a evaluar mi proyecto de forma educativa, te comparto el contexto de todas las tareas que tengo que realizar dentro del mismo y me diras que falta
```

Además, los prompts que usé compartían estas indicaciones, que mantuve durante todo el proyecto:

- **Proyecto ordenado y guiado:** pedí llevar el proyecto de forma ordenada y guiada, con explicaciones claras y fáciles de leer.
- **Trabajo prolijo:** pedí trabajar de forma prolija y ordenada, con una estructura de archivos y carpetas clara.
- **Un paso a la vez:** pedí avanzar paso a paso, sin pasar al siguiente hasta ver la ejecución del código.
- **Verificar los resultados:** antes de avanzar comprobaba que lo programado hiciera realmente lo solicitado, probando los endpoints, corriendo `npm test` y revisando los logs del deploy.

### Cómo influyeron en el desarrollo

Trabajar paso a paso y verificar cada resultado me permitió detectar y corregir los problemas en el momento, en lugar de acumularlos. Esto dejó un historial de commits pequeños y un proyecto que entiendo de principio a fin.

<!-- FIN DEL ARCHIVO -->
