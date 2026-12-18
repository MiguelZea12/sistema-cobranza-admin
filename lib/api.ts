/**
 * Cliente del backend (CodeIgniter 4 + MariaDB). Reemplaza a las rutas /api/* de Next.js y a Firebase.
 * El token JWT se guarda en localStorage junto con el perfil; un 401 cierra la sesión y vuelve al login.
 */
import type { Cobro, Usuario, Cobrador, EncajeCaja } from '@/lib/types';

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080/api/v1').replace(/\/+$/, '');
const TOKEN_KEY = 'token';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const getToken = (): string | null => (typeof window === 'undefined' ? null : localStorage.getItem(TOKEN_KEY));

export function cerrarSesionLocal() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem('user');
}

export async function api<T = any>(
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  path: string,
  opts: { body?: unknown; form?: FormData; auth?: boolean } = {}
): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  const usaAuth = opts.auth !== false;
  const token = getToken();
  if (usaAuth && token) headers.Authorization = `Bearer ${token}`;
  let body: BodyInit | undefined;
  if (opts.form) {
    body = opts.form;
  } else if (opts.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(opts.body);
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { method, headers, body, cache: 'no-store' });
  } catch {
    throw new ApiError(0, 'No se pudo conectar con el servidor');
  }
  const texto = await res.text();
  let data: any = null;
  try {
    data = texto ? JSON.parse(texto) : null;
  } catch {
    data = null;
  }
  if (!res.ok) {
    if (res.status === 401 && usaAuth && typeof window !== 'undefined') {
      cerrarSesionLocal();
      window.location.href = '/login';
    }
    throw new ApiError(res.status, data?.error || `Error ${res.status}`);
  }
  return data as T;
}

// ───────────────────────── sesión ─────────────────────────

/** Inicia sesión con usuario y clave (los mismos de la app móvil). Guarda token y perfil. */
export async function iniciarSesion(usuario: string, clave: string) {
  const r = await api<{ token: string; user: any }>('POST', '/auth/login', { body: { usuario, clave }, auth: false });
  localStorage.setItem(TOKEN_KEY, r.token);
  localStorage.setItem('user', JSON.stringify({ ...r.user, displayName: r.user.usuario }));
  return r.user;
}

// ───────────────────────── usuarios y cobradores ─────────────────────────

const aUsuario = (u: any): Usuario => ({ ...u, id: String(u.id) });

export async function listarUsuarios(incluirInactivos = false): Promise<Usuario[]> {
  const r = await api<{ items: any[] }>('GET', '/admin/usuarios');
  return r.items.filter((u) => incluirInactivos || u.activo !== false).map(aUsuario);
}

export const actualizarUsuario = (id: string, patch: Record<string, unknown>) => api('PATCH', `/admin/usuarios/${id}`, { body: patch });
/** El backend no borra usuarios (tienen cobros asociados): los desactiva. */
export const desactivarUsuario = (id: string) => actualizarUsuario(id, { activo: false });

export async function listarCobradores(periodo?: string): Promise<Cobrador[]> {
  const r = await api<{ items: any[] }>('GET', `/admin/cobradores${periodo ? `?periodo=${encodeURIComponent(periodo)}` : ''}`);
  return r.items.map((c) => ({ ...c, estado: c.activo ? '1' : '0' }));
}

export async function guardarCobrador(d: { id?: string; codigo: string; cobrador: string; estado: string; periodo: string }) {
  const body = { codigo: d.codigo, cobrador: d.cobrador, periodo: d.periodo, activo: d.estado === '1' || d.estado === 'A' };
  return d.id ? api('PATCH', `/admin/cobradores/${d.id}`, { body }) : api('POST', '/admin/cobradores', { body });
}

export const eliminarCobrador = (id: string) => api('DELETE', `/admin/cobradores/${id}`);

// ───────────────────────── cobros ─────────────────────────

const aCobro = (c: any): Cobro => ({
  ...c,
  fecha: new Date(c.fecha),
  datosCheque: c.datosCheque ? { banco: c.datosCheque.banco, numeroCheque: c.datosCheque.numero, valor: c.datosCheque.valor } : undefined,
});

/** Todos los cobros de la empresa (el panel filtra en pantalla). Se pide por páginas de 200. */
export async function listarCobros(): Promise<Cobro[]> {
  const out: Cobro[] = [];
  for (let page = 1; page <= 50; page++) {
    const r = await api<{ items: any[]; total: number }>('GET', `/panel/cobros?perPage=200&page=${page}`);
    out.push(...r.items.map(aCobro));
    if (out.length >= r.total || r.items.length === 0) break;
  }
  return out;
}

export const editarCobro = (id: string, patch: Record<string, unknown>) => api('PATCH', `/panel/cobros/${id}`, { body: patch });

/** 'anulado' = revertido ahora; 'solicitada' = ya estaba en el ERP: queda pendiente de que el operador lo anule allá. */
export const anularCobro = (id: string) => api<{ estado: 'anulado' | 'solicitada' }>('POST', `/panel/cobros/${id}/anular`);

export async function registrarCobro(payload: Record<string, unknown>): Promise<Cobro> {
  return aCobro(await api('POST', '/cobros', { body: payload }));
}

export async function subirImagenCobro(file: File): Promise<string> {
  const form = new FormData();
  form.append('file', file);
  return (await api<{ url: string }>('POST', '/uploads/cobros', { form })).url;
}

// ───────────────────────── clientes ─────────────────────────

export async function listarClientes(): Promise<any[]> {
  return (await api<{ items: any[] }>('GET', '/clientes/all')).items;
}
export const obtenerCliente = (id: string) => api<any>('GET', `/clientes/${encodeURIComponent(id)}`);

// ───────────────────────── arqueos ─────────────────────────

export async function listarEncajes(): Promise<EncajeCaja[]> {
  const r = await api<{ items: any[] }>('GET', '/admin/encajes');
  return r.items.map((e) => ({ ...e, fecha: new Date(e.fecha) }));
}
export const actualizarEncaje = async (id: string, body: Record<string, unknown>) => {
  const e = await api<any>('PUT', `/admin/encajes/${id}`, { body });
  return { ...e, fecha: new Date(e.fecha) } as EncajeCaja;
};
export const eliminarEncaje = (id: string) => api('DELETE', `/admin/encajes/${id}`);

// ───────────────────────── tracking y dashboard ─────────────────────────

export async function sesionesTracking(userId: string, fecha: string): Promise<any[]> {
  const r = await api<{ items: any[] }>('GET', `/tracking/sessions?fecha=${encodeURIComponent(fecha)}&userId=${encodeURIComponent(userId)}&detalle=1`);
  return r.items.map((s) => ({ ...s, id: s.sessionId }));
}

export const estadisticasDashboard = () => api<any>('GET', '/admin/dashboard/stats');
export async function actividadesDashboard(limit = 50): Promise<any[]> {
  return (await api<{ items: any[] }>('GET', `/admin/dashboard/actividades?limit=${limit}`)).items;
}
