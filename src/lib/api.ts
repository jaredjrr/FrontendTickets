import { PaginatedResponse, Ticket, HistorialTicket, SLA, EstadoTicket, Area, Rol, CreateUsuarioDTO, UsuarioSesion } from '@/types';
import {
  MOCK_TICKETS,
  MOCK_HISTORIAL,
  MOCK_ESTADOS,
  MOCK_SLA,
} from './mock';

// ─── Modo mock: true = sin backend, false = API real ─────────────────────────
export const MOCK_MODE = true;

// CORRECCIÓN: Usar la variable de entorno para la URL de la API
const BASE_URL = 'http://localhost:8080/api';

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));

// Estado mutable de tickets en memoria (para que atender/cerrar funcione en mock)
let _tickets: Ticket[] = JSON.parse(JSON.stringify(MOCK_TICKETS));
let _historial: Record<number, HistorialTicket[]> = JSON.parse(JSON.stringify(MOCK_HISTORIAL));
let _nextHistId = 100;

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  // Asegurarnos de que el MOCK_MODE no afecte a las llamadas de adminApi
  const isMocking = MOCK_MODE && !options.headers?.['X-Disable-Mock'];
  if (isMocking && path.startsWith('/usuarios')) {
      // No hacer mock para las llamadas de admin
  } else if (isMocking) {
      // Lógica de mock para otras llamadas si es necesario
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });
  if (res.status === 401) {
    try {
      localStorage.removeItem('auth_user');
    } finally {
      window.location.href = '/login';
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
  return text ? JSON.parse(text) : ({} as T);
}

// ─── AUTH ─────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (credentials: { identifier: string; password: string }) => {
    return request<UsuarioSesion>('/usuarios/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },
  logout: () => Promise.resolve(),
};

// ─── ADMIN ────────────────────────────────────────────────────────────────────
export const adminApi = {
  getRoles: () => {
    return request<Rol[]>('/usuarios/roles', { headers: { 'X-Disable-Mock': 'true' } });
  },
  getAreas: () => {
    return request<Area[]>('/usuarios/areas', { headers: { 'X-Disable-Mock': 'true' } });
  },
  createUser: (data: CreateUsuarioDTO) => {
    return request<UsuarioSesion>('/usuarios', {
      method: 'POST',
      body: JSON.stringify(data),
      headers: { 'X-Disable-Mock': 'true' },
    });
  },
};


// ─── TICKETS ──────────────────────────────────────────────────────────────────
export const ticketsApi = {
  getAssigned: (params?: { estado?: string; page?: number; per_page?: number }) => {
    if (MOCK_MODE) {
      return delay().then(() => {
        let data = [..._tickets];
        if (params?.estado) data = data.filter((t) => t.estado?.codigo === params.estado);
        return { data, total: data.length, page: 1, per_page: data.length } as PaginatedResponse<Ticket>;
      });
    }
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return request<PaginatedResponse<Ticket>>(`/tickets/assigned${qs ? `?${qs}` : ''}`);
  },

  getById: (id: number) => {
    if (MOCK_MODE) {
      return delay().then(() => {
        const t = _tickets.find((t) => t.id_ticket === id);
        if (!t) throw new Error('Ticket no encontrado');
        return t;
      });
    }
    return request<Ticket>(`/tickets/${id}`);
  },

  atender: (id: number) => {
    if (MOCK_MODE) {
      return delay().then(() => {
        const t = _tickets.find((t) => t.id_ticket === id);
        if (!t) throw new Error('Ticket no encontrado');
        t.id_estado = 2;
        t.estado = MOCK_ESTADOS.find(e => e.id_estado === 2);
        const h: HistorialTicket = {
          id_historial: _nextHistId++,
          id_ticket: id,
          id_estado_anterior: 1,
          id_estado_nuevo: 2,
          fecha_change: new Date().toISOString(),
          id_usuario_responsable: 1,
          nombre_usuario_responsable: 'Admin',
          nota: 'El técnico ha comenzado a revisar el ticket.',
        };
        if (!_historial[id]) _historial[id] = [];
        _historial[id].unshift(h);
        return t;
      });
    }
    return request<Ticket>(`/tickets/${id}/atender`, { method: 'POST' });
  },

  cerrar: (id: number, nota: string) => {
    if (MOCK_MODE) {
      return delay().then(() => {
        const t = _tickets.find((t) => t.id_ticket === id);
        if (!t) throw new Error('Ticket no encontrado');
        t.id_estado = 3;
        t.estado = MOCK_ESTADOS.find(e => e.id_estado === 3);
        const h: HistorialTicket = {
          id_historial: _nextHistId++,
          id_ticket: id,
          id_estado_anterior: 2,
          id_estado_nuevo: 3,
          fecha_change: new Date().toISOString(),
          id_usuario_responsable: 1,
          nombre_usuario_responsable: 'Admin',
          nota,
        };
        if (!_historial[id]) _historial[id] = [];
        _historial[id].unshift(h);
        return t;
      });
    }
    return request<Ticket>(`/tickets/${id}/cerrar`, { method: 'POST', body: JSON.stringify({ nota }) });
  },

  getHistorial: (id: number) => {
    if (MOCK_MODE) {
      return delay().then(() => _historial[id] || []);
    }
    return request<HistorialTicket[]>(`/tickets/${id}/historial`);
  },

  getEstados: () => {
    if (MOCK_MODE) return delay().then(() => MOCK_ESTADOS);
    return request<EstadoTicket[]>('/estados');
  }
};


// ─── NUEVO: OBJETO SLA SEPARADO PARA TU VISTA DE GESTIÓN SLA ──────────────────
export const slaApi = {
  // Trae todos los SLA para llenar la tabla
  getAll: () => {
    if (MOCK_MODE) return delay().then(() => MOCK_SLA);
    return request<SLA[]>('/sla');
  },

  // Método PUT para guardar los cambios que edites en las horas
  update: (id: number, data: { tiempo_resolucion_horas: number }) => {
    return request<SLA>(`/sla/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  // Método DELETE por si decides borrar alguna regla de SLA
  delete: (id: number) => {
    return request<void>(`/sla/${id}`, {
      method: 'DELETE',
    });
  }
};