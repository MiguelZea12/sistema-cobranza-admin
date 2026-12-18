# Panel web de cobranza

Next.js 14 + TypeScript. Habla solo con el backend (`NEXT_PUBLIC_API_URL`); ya no usa Firebase ni rutas API propias.

## Módulos
Dashboard · Usuarios · Cobradores · Cobrar · Cobros (editar/anular) · Arqueos (encajes) · Seguimiento (rutas GPS).
Los cobros ya enviados al ERP no se anulan al instante: queda una **solicitud** que el operador ejecuta en el ERP y el conector confirma.
Roles: `admin` (todo) y `cajero` (cobrar y gestionar sus propios cobros).

## Puesta en marcha
```
cp .env.local.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1
npm install
npm run dev                        # http://localhost:3000
```
El origen del panel debe estar en `cors.allowedOrigins` del `.env` del backend.

`npm run build` genera la versión de producción. La sincronización con el ERP la hace el conector (`../sistema-cobranza-backend`), no este panel.
