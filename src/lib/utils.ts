import { Ticket } from '@/types';

export function getPrioridadColor(nivel: string): string {
  const map: Record<string, string> = {
    crítica: 'bg-red-100 text-red-800 border-red-200',
    alta: 'bg-orange-100 text-orange-800 border-orange-200',
    media: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    baja: 'bg-blue-100 text-blue-800 border-blue-200',
  };
  return map[nivel?.toLowerCase()] ?? 'bg-slate-100 text-slate-700 border-slate-200';
}

export function getEstadoColor(codigo: string): string {
  const map: Record<string, string> = {
    ABIERTO: 'bg-blue-100 text-blue-800',
    ASIGNADO: 'bg-cyan-100 text-cyan-800',
    EN_PROCESO: 'bg-amber-100 text-amber-800',
    PENDIENTE: 'bg-purple-100 text-purple-800',
    RESUELTO: 'bg-emerald-100 text-emerald-800',
    CERRADO: 'bg-slate-100 text-slate-600',
  };
  return map[codigo?.toUpperCase()] ?? 'bg-slate-100 text-slate-600';
}

export function getSLAStatus(ticket: Ticket): {
  label: string;
  color: string;
  percent: number;
} {
  if (!ticket.sla_vencimiento) return { label: 'Sin SLA', color: 'bg-slate-300', percent: 0 };

  const now = Date.now();
  const created = new Date(ticket.fecha_creacion).getTime();
  const due = new Date(ticket.sla_vencimiento).getTime();
  const total = due - created;
  const elapsed = now - created;
  const percent = Math.min(100, Math.round((elapsed / total) * 100));

  if (now > due) return { label: 'Vencido', color: 'bg-red-500', percent: 100 };
  if (percent >= 80) return { label: 'En riesgo', color: 'bg-orange-400', percent };
  return { label: 'En tiempo', color: 'bg-emerald-500', percent };
}

export function formatDate(date: string | null): string {
  if (!date) return '—';
  return new Intl.DateTimeFormat('es-PE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(date));
}

export function timeAgo(date: string): string {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'ahora mismo';
  if (mins < 60) return `hace ${mins} min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `hace ${hrs}h`;
  const days = Math.floor(hrs / 24);
  return `hace ${days}d`;
}
