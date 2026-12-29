# CtesHome — front

Next.js (App Router), TypeScript, Tailwind CSS y axios. Consume la API de `cteshome.io`.

## Uso

```bash
npm install
cp .env.example .env.local   # URL de la API
npm run dev                  # http://localhost:3000
```

El backend debe estar levantado (`docker compose up -d`, puerto 5000) con
`ALLOWED_ORIGIN=http://localhost:3000`.

Verificación: `npm run lint`, `npm run typecheck`, `npm run build`.

## Estructura

```
src/app/          Rutas: búsqueda, /login, /registro, /historial
src/components/   UI y contexto de autenticación
src/lib/          Cliente axios, servicios, tipos y hook de consultas
```

## Sesión

El access token se guarda solo en memoria y el refresh token en una cookie HttpOnly. Ante un 401,
axios renueva la sesión una vez y repite la petición. Las renovaciones se serializan (también entre
pestañas) porque el backend cierra todas las sesiones si se reutiliza un refresh token.
