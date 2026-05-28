'use client';

import { useEffect, useState } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { ticketsApi } from '@/lib/api';
import { Ticket } from '@/types';
import { getSLAStatus, formatDate } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import {
  Clock,
  CheckCircle2,
  AlertTriangle,
  Ticket as TicketIcon,
  ArrowRight,
  TrendingUp,
  Loader2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

interface Stats {
  total: number;
  abiertos: number;
  en_atencion: number;
  cerrados: number;
  vencidos: number;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, abiertos: 0, en_atencion: 0, cerrados: 0, vencidos: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ticketsApi.getAssigned({ per_page: 50 })
      .then((res) => {
        let data = res.data;
        // If user is a final user, show only tickets created by them
        if (user?.idRol === 3) data = data.filter((t) => t.id_usuario_solicitante === user.id);
        setTickets(data);
        setStats({
          total: data.length,
          abiertos: data.filter((t) => t.estado?.codigo === 'ABIERTO').length,
          en_atencion: data.filter((t) => t.estado?.codigo === 'EN_ATENCION').length,
          cerrados: data.filter((t) => t.estado?.es_terminal).length,
          vencidos: data.filter((t) => {
            if (!t.sla_vencimiento || t.estado?.es_terminal) return false;
            return new Date(t.sla_vencimiento) < new Date();
          }).length,
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const urgentes = tickets
    .filter((t) => !t.estado?.es_terminal && t.sla_vencimiento)
    .sort((a, b) => new Date(a.sla_vencimiento!).getTime() - new Date(b.sla_vencimiento!).getTime())
    .slice(0, 5);

  const STAT_CARDS = [
    { label: 'Total asignados', value: stats.total, icon: TicketIcon, color: 'text-cyan-400', bg: 'bg-cyan-500/10 border-cyan-500/20' },
    { label: 'En atención', value: stats.en_atencion, icon: TrendingUp, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
    { label: 'Abiertos', value: stats.abiertos, icon: Clock, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
    { label: 'SLA Vencidos', value: stats.vencidos, icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' },
  ];

  return (
    <AppLayout>
      <div className="p-6 lg:p-8 space-y-8">
        {/* Header */}
        <div>
          <h1 className="font-syne text-2xl lg:text-3xl font-bold text-white">
            Bienvenido, {user?.nombre}
          </h1>
          <p className="text-slate-400 mt-1 text-sm">
            Aquí tienes un resumen de tus tickets asignados
          </p>
        </div>

        <div className="flex items-center justify-end">
          <Link href="/tickets/new">
            <Button className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold">Nuevo ticket</Button>
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {STAT_CARDS.map(({ label, value, icon: Icon, color, bg }) => (
                <Card key={label} className={`bg-slate-900/60 border ${bg}`}>
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">{label}</p>
                      <div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center`}>
                        <Icon className={`w-4 h-4 ${color}`} />
                      </div>
                    </div>
                    <p className={`font-syne text-3xl font-bold ${color}`}>{value}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Completados progress */}
            <Card className="bg-slate-900/60 border-slate-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-slate-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Tasa de resolución
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <Progress
                    value={stats.total ? Math.round((stats.cerrados / stats.total) * 100) : 0}
                    className="flex-1 h-3 bg-slate-800"
                  />
                  <span className="text-emerald-400 font-syne font-bold text-lg min-w-[3rem] text-right">
                    {stats.total ? Math.round((stats.cerrados / stats.total) * 100) : 0}%
                  </span>
                </div>
                <p className="text-slate-500 text-xs mt-2">
                  {stats.cerrados} de {stats.total} tickets cerrados
                </p>
              </CardContent>
            </Card>

            {/* Próximos a vencer */}
            <Card className="bg-slate-900/60 border-slate-800">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div>
                  <CardTitle className="text-base font-syne text-white">Próximos a vencer</CardTitle>
                  <CardDescription className="text-slate-500 text-xs mt-0.5">
                    Tickets activos ordenados por urgencia SLA
                  </CardDescription>
                </div>
                <Button variant="ghost" size="sm" asChild className="text-cyan-400 hover:text-cyan-300 gap-1">
                  <Link href="/tickets">
                    Ver todos <ArrowRight className="w-3 h-3" />
                  </Link>
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                {urgentes.length === 0 && (
                  <p className="text-slate-500 text-sm text-center py-6">No hay tickets urgentes</p>
                )}
                {urgentes.map((t) => {
                  const sla = getSLAStatus(t);
                  return (
                    <Link
                      key={t.id_ticket}
                      href={`/tickets/${t.id_ticket}`}
                      className="flex items-center gap-4 p-3 rounded-lg bg-slate-800/50 hover:bg-slate-800 border border-transparent hover:border-slate-700 transition-all group"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-mono text-slate-500">#{t.id_ticket}</span>
                          <Badge variant="outline" className={`text-xs border ${t.prioridad ? '' : ''}`}
                            style={{ borderColor: `#${t.prioridad?.color_hex}33`, color: `#${t.prioridad?.color_hex}` }}>
                            {t.prioridad?.nivel}
                          </Badge>
                        </div>
                        <p className="text-sm text-slate-200 truncate font-medium">{t.titulo}</p>
                        <p className="text-xs text-slate-500 mt-0.5">Vence: {formatDate(t.sla_vencimiento)}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                          sla.label === 'Vencido' ? 'bg-red-500/20 text-red-400 sla-critical' :
                          sla.label === 'En riesgo' ? 'bg-orange-500/20 text-orange-400 sla-warning' :
                          'bg-emerald-500/20 text-emerald-400'
                        }`}>
                          {sla.label}
                        </span>
                        <div className="mt-2 w-24">
                          <div className="h-1 bg-slate-700 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${sla.color}`}
                              style={{ width: `${sla.percent}%` }}
                            />
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-slate-400 transition-colors shrink-0" />
                    </Link>
                  );
                })}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </AppLayout>
  );
}
