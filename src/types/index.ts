/**
 * Vista reducida de un usuario tal como la anida el backend dentro de un ticket
 * o un evento de historial (coincide con UsuarioMiniDTO, en snake_case).
 */
export interface Usuario {
  id_usuario: number;
  nombre: string;
  apellido: string;
  email: string;
  id_area?: number | null;
  id_rol?: number | null;
  activo: boolean;
  creado_en?: string | null;
  ultimo_acceso?: string | null;
}

export interface Rol {
  idRol: number;
  nombre: string;
}

export interface Area {
  idArea: number;
  nombre: string;
}

export interface CreateUsuarioDTO {
  nombre: string;
  apellido: string;
  email: string;
  password: string;
  idArea: number;
  idRol: number;
}

export interface UsuarioSesion {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
  idRol: number;
  nombreRol: string;
  idArea: number;
  activo: boolean;
  /** Token JWT devuelto por el backend al iniciar sesión. */
  token?: string;
}

export interface Prioridad {
  id_prioridad: number;
  nivel: string;
  color_hex: string;
}

export interface CategoriaTicket {
  id_categoria: number;
  nombre: string;
  tipo: string;
  activo: boolean;
}

export interface EstadoTicket {
  id_estado: number;
  codigo: string;
  nombre: string;
  es_terminal: boolean;
}

export interface Ticket {
  id_ticket: number;
  id_usuario_solicitante: number;
  id_usuario_tecnico: number | null;
  id_categoria: number;
  id_prioridad: number;
  id_estado: number;
  titulo: string;
  descripcion: string;
  fecha_creacion: string;
  fecha_atencion: string | null;
  fecha_resolucion: string | null;
  sla_vencimiento: string | null;
  usuario_solicitante?: Usuario;
  usuario_tecnico?: Usuario;
  categoria?: CategoriaTicket;
  prioridad?: Prioridad;
  estado?: EstadoTicket;
}

export interface HistorialTicket {
  id_historial: number;
  id_ticket: number;
  id_usuario: number;
  tipo_evento: string;
  comentario: string | null;
  fecha_cambio: string;
  usuario?: Usuario;
}

export interface SLA {
  id_sla: number;
  id_categoria: number;
  id_prioridad: number;
  tiempo_resolucion_horas: number;
  categoria?: CategoriaTicket;
  prioridad?: Prioridad;
}

export interface LoginCredentials {
  identifier: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  usuario: Usuario;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
}
