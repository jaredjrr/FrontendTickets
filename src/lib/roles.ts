import { UsuarioSesion } from '@/types';

export const ROLE_IDS = {
  ADMINISTRADOR: 1,
  TECNICO: 2,
  CLIENTE: 3,
} as const;

export type RoleId = (typeof ROLE_IDS)[keyof typeof ROLE_IDS];

const normalizeRole = (role?: string | null) =>
  (role ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toUpperCase();

export function isAdminUser(user?: UsuarioSesion | null): boolean {
  return !!user && (user.idRol === ROLE_IDS.ADMINISTRADOR || normalizeRole(user.nombreRol).includes('ADMIN'));
}

export function isTecnicoUser(user?: UsuarioSesion | null): boolean {
  return !!user && (user.idRol === ROLE_IDS.TECNICO || normalizeRole(user.nombreRol).includes('TECNICO'));
}

export function isClienteUser(user?: UsuarioSesion | null): boolean {
  const role = normalizeRole(user?.nombreRol);
  return !!user && (user.idRol === ROLE_IDS.CLIENTE || role.includes('CLIENTE') || role.includes('USUARIO'));
}

export function hasAnyRole(user: UsuarioSesion | null | undefined, roles: RoleId[]): boolean {
  return roles.some((role) => {
    if (role === ROLE_IDS.ADMINISTRADOR) return isAdminUser(user);
    if (role === ROLE_IDS.TECNICO) return isTecnicoUser(user);
    if (role === ROLE_IDS.CLIENTE) return isClienteUser(user);
    return false;
  });
}

export function getDefaultRouteByRole(user?: UsuarioSesion | null): string {
  if (isAdminUser(user)) return '/admin/dashboard';
  if (isTecnicoUser(user)) return '/dashboard';
  if (isClienteUser(user)) return '/tickets';
  return '/login';
}

const ROUTE_RULES: Array<{ prefix: string; roles: RoleId[] }> = [
  { prefix: '/admin', roles: [ROLE_IDS.ADMINISTRADOR] },
  { prefix: '/sla', roles: [ROLE_IDS.ADMINISTRADOR] },
  { prefix: '/dashboard', roles: [ROLE_IDS.TECNICO] },
  { prefix: '/tickets/new', roles: [ROLE_IDS.ADMINISTRADOR, ROLE_IDS.CLIENTE] },
  { prefix: '/tickets', roles: [ROLE_IDS.ADMINISTRADOR, ROLE_IDS.TECNICO, ROLE_IDS.CLIENTE] },
];

export function canAccessPath(pathname: string, user?: UsuarioSesion | null): boolean {
  if (!user) return false;

  const cleanPath = pathname.split('?')[0];
  const rule = ROUTE_RULES
    .slice()
    .sort((a, b) => b.prefix.length - a.prefix.length)
    .find(({ prefix }) => cleanPath === prefix || cleanPath.startsWith(`${prefix}/`));

  return rule ? hasAnyRole(user, rule.roles) : true;
}
