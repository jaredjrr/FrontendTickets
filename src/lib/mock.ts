import { Ticket, HistorialTicket, SLA, EstadoTicket } from '@/types';

// Roles disponibles en el sistema
export const ROLES = [
  { id_rol: 1, nombre: 'Administrador', descripcion: 'Acceso completo al sistema' },
  { id_rol: 2, nombre: 'Tecnico', descripcion: 'Usuario con permisos de atención y gestión de tickets' },
  { id_rol: 3, nombre: 'Usuario', descripcion: 'Usuario final que crea y consulta tickets' },
];

// Usuarios mock para autenticación en modo MOCK
export const MOCK_USERS = [
  {
    id: 1,
    nombre: 'Admin',
    apellido: 'Sistema',
    email: 'admin@serpost.pe',
    identifier: 'admin',
    password: 'adminpass',
    idRol: 1,
    nombreRol: 'Administrador',
    idArea: 0,
    activo: true,
  },
  {
    id: 2,
    nombre: 'Johan',
    apellido: 'Cuenca',
    email: 'Johan@empresa.com',
    identifier: 'johan',
    password: '12345678',
    idRol: 2,
    nombreRol: 'Tecnico',
    idArea: 1,
    activo: true,
  },
  {
    id: 3,
    nombre: 'Usuario',
    apellido: 'Final',
    email: 'user@serpost.pe',
    identifier: 'usuario',
    password: 'userpass',
    idRol: 3,
    nombreRol: 'Usuario',
    idArea: 99,
    activo: true,
  },
];

// Mantener compatibilidad con el nombre anterior exportando el usuario técnico por defecto
export const MOCK_USER = MOCK_USERS[1];

const now = new Date();
const h = (hours: number) => new Date(now.getTime() + hours * 3600000).toISOString();
const hAgo = (hours: number) => new Date(now.getTime() - hours * 3600000).toISOString();

export const MOCK_TICKETS: Ticket[] = [
  {
    id_ticket: 1001,
    id_usuario_solicitante: 5,
    id_usuario_tecnico: 2,
    id_categoria: 1,
    id_prioridad: 1,
    id_estado: 1,
    titulo: 'Impresora de red no responde en Piso 3',
    descripcion: 'La impresora HP LaserJet del área de Operaciones no imprime desde esta mañana. Varios usuarios afectados.',
    fecha_creacion: hAgo(5),
    fecha_atencion: null,
    fecha_resolucion: null,
    sla_vencimiento: h(1),
    usuario_solicitante: { id_usuario: 5, nombre: 'María', apellido: 'Torres', email: 'maria@serpost.pe', id_area: 1, id_rol: 3, activo: true, creado_en: hAgo(200), ultimo_acceso: null },
    categoria: { id_categoria: 1, nombre: 'Hardware', tipo: 'SOPORTE', activo: true },
    prioridad: { id_prioridad: 1, nivel: 'CRÍTICA', color_hex: 'ef4444' },
    estado: { id_estado: 1, codigo: 'ABIERTO', nombre: 'Abierto', es_terminal: false },
  },
  {
    id_ticket: 1002,
    id_usuario_solicitante: 6,
    id_usuario_tecnico: 2,
    id_categoria: 2,
    id_prioridad: 2,
    id_estado: 2,
    titulo: 'Correo corporativo no sincroniza en Outlook',
    descripcion: 'El correo del área de Recursos Humanos no sincroniza desde el día de ayer. Se requiere revisión urgente.',
    fecha_creacion: hAgo(10),
    fecha_atencion: hAgo(3),
    fecha_resolucion: null,
    sla_vencimiento: h(3),
    usuario_solicitante: { id_usuario: 6, nombre: 'Carlos', apellido: 'Ríos', email: 'carlos@serpost.pe', id_area: 2, id_rol: 3, activo: true, creado_en: hAgo(300), ultimo_acceso: null },
    categoria: { id_categoria: 2, nombre: 'Software', tipo: 'SOPORTE', activo: true },
    prioridad: { id_prioridad: 2, nivel: 'ALTA', color_hex: 'f97316' },
    estado: { id_estado: 2, codigo: 'EN_ATENCION', nombre: 'En atención', es_terminal: false },
  },
  {
    id_ticket: 1003,
    id_usuario_solicitante: 7,
    id_usuario_tecnico: 2,
    id_categoria: 3,
    id_prioridad: 3,
    id_estado: 1,
    titulo: 'Solicitud de nueva cuenta VPN para teletrabajo',
    descripcion: 'El colaborador necesita acceso VPN para trabajar desde casa durante la siguiente semana.',
    fecha_creacion: hAgo(2),
    fecha_atencion: null,
    fecha_resolucion: null,
    sla_vencimiento: h(22),
    usuario_solicitante: { id_usuario: 7, nombre: 'Ana', apellido: 'Vega', email: 'ana@serpost.pe', id_area: 3, id_rol: 3, activo: true, creado_en: hAgo(100), ultimo_acceso: null },
    categoria: { id_categoria: 3, nombre: 'Accesos', tipo: 'SOLICITUD', activo: true },
    prioridad: { id_prioridad: 3, nivel: 'MEDIA', color_hex: 'eab308' },
    estado: { id_estado: 1, codigo: 'ABIERTO', nombre: 'Abierto', es_terminal: false },
  },
  {
    id_ticket: 1004,
    id_usuario_solicitante: 8,
    id_usuario_tecnico: 2,
    id_categoria: 1,
    id_prioridad: 4,
    id_estado: 3,
    titulo: 'Teclado inalámbrico sin batería — reposición',
    descripcion: 'El teclado del equipo de Jefatura necesita cambio de pilas o reemplazo.',
    fecha_creacion: hAgo(48),
    fecha_atencion: hAgo(24),
    fecha_resolucion: hAgo(2),
    sla_vencimiento: hAgo(1),
    usuario_solicitante: { id_usuario: 8, nombre: 'Luis', apellido: 'Mamani', email: 'luis@serpost.pe', id_area: 1, id_rol: 3, activo: true, creado_en: hAgo(500), ultimo_acceso: null },
    categoria: { id_categoria: 1, nombre: 'Hardware', tipo: 'SOPORTE', activo: true },
    prioridad: { id_prioridad: 4, nivel: 'BAJA', color_hex: '22c55e' },
    estado: { id_estado: 3, codigo: 'CERRADO', nombre: 'Cerrado', es_terminal: true },
  },
  {
    id_ticket: 1005,
    id_usuario_solicitante: 9,
    id_usuario_tecnico: 2,
    id_categoria: 2,
    id_prioridad: 1,
    id_estado: 1,
    titulo: 'Sistema de tracking de paquetes caído en sucursal Miraflores',
    descripcion: 'El sistema de rastreo no responde desde las 8am. Los operadores no pueden registrar entregas.',
    fecha_creacion: hAgo(1),
    fecha_atencion: null,
    fecha_resolucion: null,
    sla_vencimiento: h(-2),
    usuario_solicitante: { id_usuario: 9, nombre: 'Rosa', apellido: 'Chávez', email: 'rosa@serpost.pe', id_area: 4, id_rol: 3, activo: true, creado_en: hAgo(400), ultimo_acceso: null },
    categoria: { id_categoria: 2, nombre: 'Software', tipo: 'SOPORTE', activo: true },
    prioridad: { id_prioridad: 1, nivel: 'CRÍTICA', color_hex: 'ef4444' },
    estado: { id_estado: 1, codigo: 'ABIERTO', nombre: 'Abierto', es_terminal: false },
  },
  {
    id_ticket: 1006,
    id_usuario_solicitante: 10,
    id_usuario_tecnico: 2,
    id_categoria: 4,
    id_prioridad: 3,
    id_estado: 4,
    titulo: 'Instalación de software de facturación SUNAT',
    descripcion: 'Se requiere instalar el módulo de facturación electrónica en el equipo del área contable.',
    fecha_creacion: hAgo(72),
    fecha_atencion: hAgo(60),
    fecha_resolucion: hAgo(10),
    sla_vencimiento: hAgo(30),
    usuario_solicitante: { id_usuario: 10, nombre: 'Pedro', apellido: 'Salas', email: 'pedro@serpost.pe', id_area: 5, id_rol: 3, activo: true, creado_en: hAgo(600), ultimo_acceso: null },
    categoria: { id_categoria: 4, nombre: 'Instalación', tipo: 'SOLICITUD', activo: true },
    prioridad: { id_prioridad: 3, nivel: 'MEDIA', color_hex: 'eab308' },
    estado: { id_estado: 4, codigo: 'RESUELTO', nombre: 'Resuelto', es_terminal: true },
  },
];

export const MOCK_HISTORIAL: Record<number, HistorialTicket[]> = {
  1001: [
    { id_historial: 1, id_ticket: 1001, id_usuario: 5, tipo_evento: 'CREACION', comentario: 'Ticket creado por el usuario.', fecha_cambio: hAgo(5), usuario: { id_usuario: 5, nombre: 'María', apellido: 'Torres', email: 'maria@serpost.pe', id_area: 1, id_rol: 3, activo: true, creado_en: hAgo(200), ultimo_acceso: null } },
    { id_historial: 2, id_ticket: 1001, id_usuario: 2, tipo_evento: 'ASIGNACION', comentario: 'Ticket asignado al técnico Johan Cuenca.', fecha_cambio: hAgo(4), usuario: { id_usuario: 2, nombre: 'Johan', apellido: 'Cuenca', email: 'Johan@empresa.com', id_area: 1, id_rol: 2, activo: true, creado_en: hAgo(700), ultimo_acceso: null } },
  ],
  1002: [
    { id_historial: 3, id_ticket: 1002, id_usuario: 6, tipo_evento: 'CREACION', comentario: 'El problema persiste desde ayer.', fecha_cambio: hAgo(10), usuario: { id_usuario: 6, nombre: 'Carlos', apellido: 'Ríos', email: 'carlos@serpost.pe', id_area: 2, id_rol: 3, activo: true, creado_en: hAgo(300), ultimo_acceso: null } },
    { id_historial: 4, id_ticket: 1002, id_usuario: 2, tipo_evento: 'ATENCION', comentario: 'Revisando configuración de servidor Exchange.', fecha_cambio: hAgo(3), usuario: { id_usuario: 2, nombre: 'Johan', apellido: 'Cuenca', email: 'Johan@empresa.com', id_area: 1, id_rol: 2, activo: true, creado_en: hAgo(700), ultimo_acceso: null } },
  ],
  1003: [
    { id_historial: 5, id_ticket: 1003, id_usuario: 7, tipo_evento: 'CREACION', comentario: 'Teletrabajo aprobado por RRHH.', fecha_cambio: hAgo(2), usuario: { id_usuario: 7, nombre: 'Ana', apellido: 'Vega', email: 'ana@serpost.pe', id_area: 3, id_rol: 3, activo: true, creado_en: hAgo(100), ultimo_acceso: null } },
  ],
  1004: [
    { id_historial: 6, id_ticket: 1004, id_usuario: 8, tipo_evento: 'CREACION', comentario: 'Teclado sin respuesta.', fecha_cambio: hAgo(48), usuario: { id_usuario: 8, nombre: 'Luis', apellido: 'Mamani', email: 'luis@serpost.pe', id_area: 1, id_rol: 3, activo: true, creado_en: hAgo(500), ultimo_acceso: null } },
    { id_historial: 7, id_ticket: 1004, id_usuario: 2, tipo_evento: 'CIERRE', comentario: 'Se reemplazaron las pilas. Teclado funcionando correctamente.', fecha_cambio: hAgo(2), usuario: { id_usuario: 2, nombre: 'Johan', apellido: 'Cuenca', email: 'Johan@empresa.com', id_area: 1, id_rol: 2, activo: true, creado_en: hAgo(700), ultimo_acceso: null } },
  ],
  1005: [
    { id_historial: 8, id_ticket: 1005, id_usuario: 9, tipo_evento: 'CREACION', comentario: 'Urgente, operaciones detenidas.', fecha_cambio: hAgo(1), usuario: { id_usuario: 9, nombre: 'Rosa', apellido: 'Chávez', email: 'rosa@serpost.pe', id_area: 4, id_rol: 3, activo: true, creado_en: hAgo(400), ultimo_acceso: null } },
  ],
  1006: [
    { id_historial: 9, id_ticket: 1006, id_usuario: 10, tipo_evento: 'CREACION', comentario: 'Necesario para cierre contable.', fecha_cambio: hAgo(72), usuario: { id_usuario: 10, nombre: 'Pedro', apellido: 'Salas', email: 'pedro@serpost.pe', id_area: 5, id_rol: 3, activo: true, creado_en: hAgo(600), ultimo_acceso: null } },
    { id_historial: 10, id_ticket: 1006, id_usuario: 2, tipo_evento: 'RESOLUCION', comentario: 'Software instalado y configurado. Usuario capacitado.', fecha_cambio: hAgo(10), usuario: { id_usuario: 2, nombre: 'Johan', apellido: 'Cuenca', email: 'Johan@empresa.com', id_area: 1, id_rol: 2, activo: true, creado_en: hAgo(700), ultimo_acceso: null } },
  ],
};

export const MOCK_ESTADOS: EstadoTicket[] = [
  { id_estado: 1, codigo: 'ABIERTO', nombre: 'Abierto', es_terminal: false },
  { id_estado: 2, codigo: 'EN_ATENCION', nombre: 'En atención', es_terminal: false },
  { id_estado: 3, codigo: 'CERRADO', nombre: 'Cerrado', es_terminal: true },
  { id_estado: 4, codigo: 'RESUELTO', nombre: 'Resuelto', es_terminal: true },
];

export const MOCK_SLA: SLA[] = [
  { id_sla: 1, id_categoria: 1, id_prioridad: 1, tiempo_resolucion_horas: 4, categoria: { id_categoria: 1, nombre: 'Hardware', tipo: 'SOPORTE', activo: true }, prioridad: { id_prioridad: 1, nivel: 'CRÍTICA', color_hex: 'ef4444' } },
  { id_sla: 2, id_categoria: 1, id_prioridad: 2, tiempo_resolucion_horas: 8, categoria: { id_categoria: 1, nombre: 'Hardware', tipo: 'SOPORTE', activo: true }, prioridad: { id_prioridad: 2, nivel: 'ALTA', color_hex: 'f97316' } },
  { id_sla: 3, id_categoria: 2, id_prioridad: 1, tiempo_resolucion_horas: 2, categoria: { id_categoria: 2, nombre: 'Software', tipo: 'SOPORTE', activo: true }, prioridad: { id_prioridad: 1, nivel: 'CRÍTICA', color_hex: 'ef4444' } },
  { id_sla: 4, id_categoria: 2, id_prioridad: 3, tiempo_resolucion_horas: 24, categoria: { id_categoria: 2, nombre: 'Software', tipo: 'SOPORTE', activo: true }, prioridad: { id_prioridad: 3, nivel: 'MEDIA', color_hex: 'eab308' } },
  { id_sla: 5, id_categoria: 3, id_prioridad: 3, tiempo_resolucion_horas: 48, categoria: { id_categoria: 3, nombre: 'Accesos', tipo: 'SOLICITUD', activo: true }, prioridad: { id_prioridad: 3, nivel: 'MEDIA', color_hex: 'eab308' } },
  { id_sla: 6, id_categoria: 4, id_prioridad: 4, tiempo_resolucion_horas: 72, categoria: { id_categoria: 4, nombre: 'Instalación', tipo: 'SOLICITUD', activo: true }, prioridad: { id_prioridad: 4, nivel: 'BAJA', color_hex: '22c55e' } },
];
