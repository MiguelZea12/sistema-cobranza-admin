# Sincronización con el sistema de escritorio (ERP)

Este panel ya **no** sincroniza nada por sí mismo ni usa Firebase. Todo pasa por el backend (CodeIgniter 4 + MariaDB):

- El panel habla solo con la API del backend (`NEXT_PUBLIC_API_URL`).
- El servicio Windows `sistema-cobranza-backend` lleva las deudas del ERP (SQL Anywhere) al backend y los cobros del backend al ERP.
  Ver `backend/docs/REQUISITOS_BACKEND.md` §17.
- El botón "Sincronizar SQL → Firebase" y las rutas `/api/sync/*` de versiones anteriores ya no existen.
