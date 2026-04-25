# Qodic Task API

Node.js + Express + MongoDB API with JWT auth, multi-file upload (CSV/PDF), task parsing, non-overwrite merge logic, upload history, and task CRUD.

## Features

- JWT Authentication
  - `POST /auth/register`
  - `POST /auth/login`
- Protected upload route with multer
  - `POST /upload` (multiple files as `files`)
- Parsing
  - CSV via `csv-parser`
  - PDF via `pdf-parse` (line pattern: `Title | Description | YYYY-MM-DD`)
- Merge logic
  - Avoids overwriting existing tasks
  - Deduplicates by `title + dueDate`
- Upload history
  - Tracks file metadata, parsed tasks, inserted/skipped counts
- Task APIs
  - `GET /tasks`
  - `POST /tasks`
  - `PATCH /tasks/:id`
  - `DELETE /tasks/:id`
- Summary endpoint
  - `GET /upload/summary`

## Project Structure

```
src/
  config/
  controllers/
  middleware/
  models/
  routes/
  services/
  utils/
```

## Setup

1. Copy env file:

   ```bash
   cp .env.example .env
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Run in development:

   ```bash
   npm run dev
   ```


## API Documentation (Swagger)

Interactive API documentation is available via Swagger UI:

http://localhost:4000/api-docs

You can test all endpoints directly from the browser, including:
- Authentication
- File uploads (CSV/PDF)
- Task CRUD
- Summary endpoints



## Notes

- Empty/invalid files return `400` with a descriptive message.
- All non-auth routes are protected.
- Upload results include inserted vs skipped counts.
