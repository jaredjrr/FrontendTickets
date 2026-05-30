import {
  PaginatedResponse,
  Ticket,
  HistorialTicket,
  SLA,
  EstadoTicket,
  CategoriaTicket,
  Prioridad,
  Area,
  Rol,
  CreateUsuarioDTO,
  UsuarioSesion,
} from '@/types';
import { MOCK_TICKETS, MOCK_HISTORIAL, MOCK_ESTADOS, MOCK_SLA } from './mock';

// ─── Configuración ───────────────────────────────────────────────────────────
// MOCK_MODE: cuando es true, la app funciona sin backend (datos simulados).
export const MOCK_MODE = process.env.NEXT_PUBLIC_MOCK_MODE === 'true';

// URL base del backend Spring Boot (incluye el contexto /api).
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));

/** Lee el usuario autenticado almacenado en el navegador (si existe). */
function currentUser(): UsuarioSesion | null {
  if (typeof window === 'undefined') return null;
  try {
    const s = localStorage.getItem('auth_user');
    return s ? (JSON.parse(s) as UsuarioSesion) : null;
  } catch {
    return null;
  }
}

/** Identificador del usuario autenticado, usado para registrar responsables. */
function currentUserId(): number | undefined {
  return currentUser()?.id;
}

/** Token JWT almacenado tras el login. */
function authToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem('auth_token');
  } catch {
    return null;
  }
}

/**
 * Cliente HTTP genérico. Adjunta el token JWT (Authorization: Bearer),
 * serializa/deserializa JSON, propaga el mensaje de error del backend (campo
 * `message`) y redirige al login ante un 401.
 */
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = authToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (res.status === 401) {
    try {
      localStorage.removeItem('auth_user');
      localStorage.removeItem('auth_token');
    } finally {
      if (typeof window !== 'undefined') window.location.href = '/login';
    }
    throw new Error('No autorizado');
  }

  if (!res.ok) {
    const errText = await res.text();
    try {
      const errJson = JSON.parse(errText);
      throw new Error(errJson.message || `Error ${res.status}`);
    } catch {
      throw new Error(errText || `Error desconocido (${res.status})`);
    }
  }

  const text = await res.text();
  return text ? (JSON.parse(text) as T) : ({} as T);
}

// ─── AUTH ─────────────────────────────────────────────────────────────────────
export const authApi = {
  /** Autentica al usuario (POST /api/auth/login). */
  login: (credentials: { identifier: string; password: string }) =>
    request<UsuarioSesion>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),
  /** Cierra sesión y registra el evento de auditoría en el backend. */
  logout: () => request<void>('/auth/logout', { method: 'POST' }).catch(() => undefined),
};

// ─── ADMIN (catálogos de usuario) ──────────────────────────────────────────────
export const adminApi = {
  getRoles: () => request<Rol[]>('/roles'),
  getAreas: () => request<Area[]>('/areas'),
  createUser: (data: CreateUsuarioDTO) =>
    request<UsuarioSesion>('/usuarios', { method: 'POST', body: JSON.stringify(data) }),
};

// ─── TICKETS ──────────────────────────────────────────────────────────────────
export const ticketsApi = {
  getAssigned: (params?: { estado?: string; idTecnico?: number; page?: number; per_page?: number }) => {
    if (MOCK_MODE) {
      return delay().then(() => {
        let data = [...MOCK_TICKETS];
        if (params?.estado) data = data.filter((t) => t.estado?.codigo === params.estado);
        return { data, total: data.length, page: 1, per_page: data.length } as PaginatedResponse<Ticket>;
      });
    }
    const qs = new URLSearchParams(
      Object.entries(params || {})
        .filter(([, v]) => v !== undefined && v !== null && v !== '')
        .map(([k, v]) => [k, String(v)])
    ).toString();
    return request<PaginatedResponse<Ticket>>(`/tickets/assigned${qs ? `?${qs}` : ''}`);
  },

  getById: (id: number) => {
    if (MOCK_MODE) {
      return delay().then(() => {
        const t = MOCK_TICKETS.find((x) => x.id_ticket === id);
        if (!t) throw new Error('Ticket no encontrado');
        return t;
      });
    }
    return request<Ticket>(`/tickets/${id}`);
  },

  create: (payload: {
    id_usuario_solicitante: number;
    id_categoria: number;
    id_area?: number;
    id_prioridad?: number;
    titulo: string;
    descripcion: string;
  }) => request<Ticket>('/tickets', { method: 'POST', body: JSON.stringify(payload) }),

  atender: (id: number) => {
    const idTecnico = currentUserId();
    const qs = idTecnico ? `?idTecnico=${idTecnico}` : '';
    return request<Ticket>(`/tickets/${id}/atender${qs}`, { method: 'POST' });
  },

  cerrar: (id: number, body: { comentario: string }) =>
    request<Ticket>(`/tickets/${id}/cerrar`, {
      method: 'POST',
      body: JSON.stringify({ comentario: body.comentario, id_usuario: currentUserId() }),
    }),

  addComment: (id: number, body: { comentario: string; tipo_evento?: string }) =>
    request<HistorialTicket>(`/tickets/${id}/comentarios`, {
      method: 'POST',
      body: JSON.stringify({ ...body, id_usuario: currentUserId() }),
    }),

  getHistorial: (id: number) => {
    if (MOCK_MODE) return delay().then(() => MOCK_HISTORIAL[id] || []);
    return request<HistorialTicket[]>(`/tickets/${id}/historial`);
  },

  getEstados: () => {
    if (MOCK_MODE) return delay().then(() => MOCK_ESTADOS);
    return request<EstadoTicket[]>('/estados');
  },
};

// ─── CATÁLOGOS ──────────────────────────────────────────────────────────────────
export const catalogApi = {
  getCategorias: () => request<CategoriaTicket[]>('/categorias'),
  getPrioridades: () => request<Prioridad[]>('/prioridades'),
};

// ─── SLA ───────────────────────────────────────────────────────────────────────
export const slaApi = {
  getAll: () => {
    if (MOCK_MODE) return delay().then(() => MOCK_SLA);
    return request<SLA[]>('/sla');
  },
  update: (id: number, data: { tiempo_resolucion_horas: number }) =>
    request<SLA>(`/sla/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<void>(`/sla/${id}`, { method: 'DELETE' }),
  create: (data: {
    id_categoria: number;
    id_prioridad: number;
    tiempo_resolucion_horas: number;
    tiempo_atencion_horas?: number;
  }) => request<SLA>('/sla', { method: 'POST', body: JSON.stringify(data) }),
  cambiarEstado: (id: number, activo: boolean) =>
    request<SLA>(`/sla/${id}/estado?activo=${activo}`, { method: 'PATCH' }),
};

// ─── DASHBOARD ──────────────────────────────────────────────────────────────────
export interface DashboardResumen {
  total: number;
  abiertos: number;
  asignados: number;
  en_proceso: number;
  pendientes: number;
  resueltos: number;
  cerrados: number;
  vencidos: number;
  cumplimiento_sla_porcentaje: number;
  tasa_resolucion_porcentaje: number;
  tiempo_promedio_atencion_horas: number;
  tiempo_promedio_resolucion_horas: number;
  por_estado: { codigo: string; nombre: string; cantidad: number }[];
  por_prioridad: { nivel: string; color_hex: string; cantidad: number }[];
  carga_tecnicos: { id_tecnico: number; nombre: string; tickets_activos: number }[];
  top_tecnicos: { id_usuario: number; nombre: string; cantidad: number }[];
  top_clientes: { id_usuario: number; nombre: string; cantidad: number }[];
}

export const dashboardApi = {
  get: () => request<DashboardResumen>('/dashboard'),
};

// ─── EXPORTACIÓN (Excel / PDF) ───────────────────────────────────────────────
/** Descarga un archivo binario protegido por token y dispara la descarga. */
async function downloadFile(path: string, filename: string, params?: Record<string, unknown>) {
  const token = authToken();
  const qs = new URLSearchParams(
    Object.entries(params || {})
      .filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== 'todos')
      .map(([k, v]) => [k, String(v)])
  ).toString();
  const res = await fetch(`${BASE_URL}${path}${qs ? `?${qs}` : ''}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new Error('No se pudo exportar el reporte');
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export const exportApi = {
  ticketsExcel: (params?: Record<string, unknown>) =>
    downloadFile('/tickets/export/excel', 'tickets.xlsx', params),
  ticketsPdf: (params?: Record<string, unknown>) =>
    downloadFile('/tickets/export/pdf', 'tickets.pdf', params),
};

// ─── ADJUNTOS (evidencias) ───────────────────────────────────────────────────
export interface Adjunto {
  id_adjunto: number;
  id_ticket: number;
  nombre_archivo: string;
  tipo_contenido: string;
  tamanio_bytes: number;
  id_usuario_subida: number | null;
  fecha_subida: string;
}

export const adjuntosApi = {
  list: (idTicket: number) => request<Adjunto[]>(`/tickets/${idTicket}/adjuntos`),

  upload: async (idTicket: number, file: File): Promise<Adjunto> => {
    const token = authToken();
    const uid = currentUserId();
    const fd = new FormData();
    fd.append('archivo', file);
    const url = `${BASE_URL}/tickets/${idTicket}/adjuntos${uid ? `?idUsuario=${uid}` : ''}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: fd,
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(txt ? (JSON.parse(txt).message ?? 'Error al subir') : 'Error al subir');
    }
    return res.json();
  },

  download: (idAdjunto: number, filename: string) =>
    downloadFile(`/adjuntos/${idAdjunto}/descargar`, filename),
};

// ─── AUDITORÍA (solo Administrador) ──────────────────────────────────────────
export interface Auditoria {
  id_auditoria: number;
  id_usuario: number | null;
  usuario: string;
  accion: string;
  entidad: string;
  detalle: string;
  ip: string;
  fecha: string;
}

export const auditApi = {
  list: (params?: { accion?: string; idUsuario?: number }) => {
    const qs = new URLSearchParams(
      Object.entries(params || {})
        .filter(([, v]) => v !== undefined && v !== null && v !== '')
        .map(([k, v]) => [k, String(v)])
    ).toString();
    return request<Auditoria[]>(`/auditoria${qs ? `?${qs}` : ''}`);
  },
};
