'use client';

import { useEffect, useState, useCallback } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { useAuth } from '@/hooks/useAuth';
import { ticketsApi, exportApi } from '@/lib/api';
import { Ticket } from '@/types';
import { getSLAStatus, formatDate, getPrioridadColor, getEstadoColor } from '@/lib/utils';
import { toast } from 'sonner';
import Link from 'next/link';
import {
  Search,
  Filter,
  ArrowRight,
  Loader2,
  SlidersHorizontal,
  Clock,
  AlertCircle,
  FileSpreadsheet,
  FileText,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';

const ESTADO_OPTIONS = [
  { value: 'todos', label: 'Todos los estados' },
  { value: 'ABIERTO', label: 'Abierto' },
  { value: 'ASIGNADO', label: 'Asignado' },
  { value: 'EN_PROCESO', label: 'En proceso' },
  { value: 'PENDIENTE', label: 'Pendiente' },
  { value: 'RESUELTO', label: 'Resuelto' },
  { value: 'CERRADO', label: 'Cerrado' },
];

export default function TicketsPage() {
  const { user, isAdmin, isTecnico, isUsuario } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [estadoFilter, setEstadoFilter] = useState('todos');

  const fetchTickets = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const params: { estado?: string; idTecnico?: number; per_page: number } = { per_page: 100 };
      if (estadoFilter !== 'todos') params.estado = estadoFilter;
      if (isTecnico) params.idTecnico = user.id;
      const res = await ticketsApi.getAssigned(params);
      let data = res.data;
      if (isUsuario) data = data.filter((t) => t.id_usuario_solicitante === user.id);
      setTickets(data);
    } finally {
      setLoading(false);
    }
  }, [estadoFilter, user, isTecnico, isUsuario]);

  useEffect(() => { fetchTickets(); }, [fetchTickets]);

  const filtered = tickets.filter((t) =>
    search === '' ||
    t.titulo.toLowerCase().includes(search.toLowerCase()) ||
    String(t.id_ticket).includes(search)
  );

  // Construye los filtros para la exportación (el cliente solo exporta los suyos).
  const exportParams = (): Record<string, unknown> => {
    const p: Record<string, unknown> = {};
    if (estadoFilter !== 'todos') p.estado = estadoFilter;
    if (user && isTecnico) p.idTecnico = user.id;
    if (user && isUsuario) p.idSolicitante = user.id;
    return p;
  };

  const handleExport = async (tipo: 'excel' | 'pdf') => {
    try {
      if (tipo === 'excel') await exportApi.ticketsExcel(exportParams());
      else await exportApi.ticketsPdf(exportParams());
    } catch {
      toast.error('No se pudo exportar el reporte');
    }
  };

  const canCreateTicket = Boolean(isAdmin || isUsuario);
  const title = isTecnico ? 'Tickets asignados' : isAdmin ? 'Tickets' : 'Mis Tickets';

  return (
    <AppLayout>
      {canCreateTicket && (
        <div className="p-6 lg:p-8 flex items-center justify-end">
          <Link href="/tickets/new">
            <Button className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold">Nuevo ticket</Button>
          </Link>
        </div>
      )}
      <div className="p-6 lg:p-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-syne text-2xl font-bold text-white">{title}</h1>
            <p className="text-slate-400 text-sm mt-0.5">
              {filtered.length} ticket{filtered.length !== 1 ? 's' : ''} encontrados
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => handleExport('excel')}
              className="border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10 gap-2"
            >
              <FileSpreadsheet className="w-4 h-4" /> Excel
            </Button>
            <Button
              variant="outline"
              onClick={() => handleExport('pdf')}
              className="border-red-500/40 text-red-400 hover:bg-red-500/10 gap-2"
            >
              <FileText className="w-4 h-4" /> PDF
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <Input
              placeholder="Buscar por ID o título..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-slate-900 border-slate-700 text-white placeholder:text-slate-600 focus:border-cyan-500"
            />
          </div>
          <Select value={estadoFilter} onValueChange={setEstadoFilter}>
            <SelectTrigger className="w-full sm:w-48 bg-slate-900 border-slate-700 text-slate-300">
              <SlidersHorizontal className="w-4 h-4 mr-2 text-slate-500" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-slate-900 border-slate-700">
              {ESTADO_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value} className="text-slate-300 focus:bg-slate-800">
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* List */}
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24 text-slate-500">
            <Filter className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-lg font-medium">No hay tickets</p>
            <p className="text-sm">Prueba con otros filtros</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((ticket) => {
              const sla = getSLAStatus(ticket);
              return (
                <Link key={ticket.id_ticket} href={`/tickets/${ticket.id_ticket}`}>
                  <Card className="bg-slate-900/60 border-slate-800 hover:border-slate-600 hover:bg-slate-900 transition-all duration-150 cursor-pointer group">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        {/* ID + Prioridad indicator */}
                        <div className="shrink-0 text-center">
                          <div
                            className="w-1 h-12 rounded-full"
                            style={{
                              backgroundColor: ticket.prioridad?.color_hex
                                ? `#${ticket.prioridad.color_hex}`
                                : '#64748b',
                            }}
                          />
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1.5">
                            <span className="text-xs font-mono text-slate-500">#{ticket.id_ticket}</span>
                            <Badge className={`text-xs border ${getPrioridadColor(ticket.prioridad?.nivel ?? '')}`}>
                              {ticket.prioridad?.nivel}
                            </Badge>
                            <Badge className={`text-xs border-0 ${getEstadoColor(ticket.estado?.codigo ?? '')}`}>
                              {ticket.estado?.nombre}
                            </Badge>
                            {ticket.categoria && (
                              <Badge variant="outline" className="text-xs text-slate-400 border-slate-700">
                                {ticket.categoria.nombre}
                              </Badge>
                            )}
                          </div>

                          <h3 className="text-sm font-medium text-slate-200 truncate group-hover:text-white transition-colors">
                            {ticket.titulo}
                          </h3>

                          <div className="flex flex-wrap items-center gap-4 mt-2">
                            <span className="text-xs text-slate-500 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatDate(ticket.fecha_creacion)}
                            </span>
                            {ticket.sla_vencimiento && !ticket.estado?.es_terminal && (
                              <span className={`text-xs flex items-center gap-1 ${
                                sla.label === 'Vencido' ? 'text-red-400' :
                                sla.label === 'En riesgo' ? 'text-orange-400' :
                                'text-emerald-400'
                              }`}>
                                <AlertCircle className="w-3 h-3" />
                                SLA: {sla.label}
                              </span>
                            )}
                          </div>
                        </div>

                        <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-slate-400 transition-all group-hover:translate-x-0.5 shrink-0 mt-1" />
                      </div>

                      {/* SLA bar */}
                      {ticket.sla_vencimiento && !ticket.estado?.es_terminal && (
                        <div className="mt-3 ml-5">
                          <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${sla.color}`}
                              style={{ width: `${sla.percent}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
