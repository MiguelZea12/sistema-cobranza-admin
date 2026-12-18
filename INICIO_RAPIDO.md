# Inicio rápido (panel web)

1. Backend en marcha y migrado (`../backend/README.md`).
2. `cp .env.local.example .env.local` y ajustar `NEXT_PUBLIC_API_URL`.
3. `npm install && npm run dev` → http://localhost:3000
4. Ingresar con un usuario `admin` o `cajero`.

Si el navegador muestra errores de CORS, añade `http://localhost:3000` (o el dominio del panel) a `cors.allowedOrigins` en el `.env` del backend.
