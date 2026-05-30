'use client';

import { useEffect, useState } from 'react';
import { dashboardApi, DashboardResumen } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  Ticket as TicketIcon,
  Clock,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  Gauge,
  Loader2,
  Users,
  UserCheck,
} from 'lucide-react';

/** Colores por código de estado para el gráfico "Tickets por estado". */
const ESTADO_COLOR: Record<string, string> = {
  ABIERTO: 'bg-blue-500',
  ASIGNADO: 'bg-cyan-500',
  EN_PROCESO: 'bg-amber-500',
  PENDIENTE: 'bg-purple-500',
  RESUELTO: 'bg-emerald-500',
  CERRADO: 'bg-slate-500',
};

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardResumen | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    dashboardApi
      .get()
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : 'Error al cargar el dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
      </div>
    );
  }

  if (error || !data) {
    return <p className="text-red-400">{error ?? 'Sin datos'}</p>;
  }

  const maxEstado = Math.max(1, ...data.por_estado.map((e) => e.cantidad));
  const maxPrioridad = Math.max(1, ...data.por_prioridad.map((p) => p.cantidad));
  const maxCarga = Math.max(1, ...data.carga_tecnicos.map((c) => c.tickets_activos));

  const cards = [
    { label: 'Total', value: data.total, icon: TicketIcon, color: 'text-cyan-400', bg: 'bg-cyan-500/10 border-cyan-500/20' },
    { label: 'Abiertos', value: data.abiertos, icon: Clock, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
    { label: 'Asignados', value: data.asignados, icon: UserCheck, color: 'text-cyan-300', bg: 'bg-cyan-500/10 border-cyan-500/20' },
    { label: 'En proceso', value: data.en_proceso, icon: TrendingUp, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
    { label: 'Resueltos', value: data.resueltos, icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
    { label: 'SLA vencidos', value: data.vencidos, icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' },
  ];

  return (
    <div className="w-full space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Dashboard de Administrador</h1>
        <p className="text-slate-400 mt-1">Indicadores en tiempo real de la mesa de ayuda de SERPOST.</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label} className={`bg-slate-900/60 border ${bg}`}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">{label}</p>
                <div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center`}>
                  <Icon className={`w-4 h-4 ${color}`} />
                </div>
              </div>
              <p className={`text-3xl font-bold ${color}`}>{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Tickets por estado */}
        <Card className="bg-slate-900/60 border-slate-800">
          <CardHeader><CardTitle className="text-base text-white">Tickets por estado</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {data.por_estado.length === 0 && <p className="text-slate-500 text-sm">Sin datos</p>}
            {data.por_estado.map((e) => (
              <div key={e.codigo}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-300">{e.nombre}</span>
                  <span className="text-slate-400 font-mono">{e.cantidad}</span>
                </div>
                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${ESTADO_COLOR[e.codigo] ?? 'bg-cyan-500'}`}
                    style={{ width: `${(e.cantidad / maxEstado) * 100}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Tickets por prioridad */}
        <Card className="bg-slate-900/60 border-slate-800">
          <CardHeader><CardTitle className="text-base text-white">Tickets por prioridad</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {data.por_prioridad.length === 0 && <p className="text-slate-500 text-sm">Sin datos</p>}
            {data.por_prioridad.map((p) => (
              <div key={p.nivel}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-300">{p.nivel}</span>
                  <span className="text-slate-400 font-mono">{p.cantidad}</span>
                </div>
                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${(p.cantidad / maxPrioridad) * 100}%`, backgroundColor: `#${p.color_hex}` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Top técnicos */}
        <Card className="bg-slate-900/60 border-slate-800">
          <CardHeader>
            <CardTitle className="text-base text-white flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-emerald-400" /> Técnicos con más incidencias atendidas
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.top_tecnicos.length === 0 && <p className="text-slate-500 text-sm">Sin datos</p>}
            {data.top_tecnicos.map((t, i) => (
              <div key={t.id_usuario} className="flex items-center justify-between text-sm">
                <span className="text-slate-300">{i + 1}. {t.nombre}</span>
                <span className="text-emerald-400 font-mono">{t.cantidad}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Top clientes */}
        <Card className="bg-slate-900/60 border-slate-800">
          <CardHeader>
            <CardTitle className="text-base text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-cyan-400" /> Clientes con más solicitudes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.top_clientes.length === 0 && <p className="text-slate-500 text-sm">Sin datos</p>}
            {data.top_clientes.map((c, i) => (
              <div key={c.id_usuario} className="flex items-center justify-between text-sm">
                <span className="text-slate-300">{i + 1}. {c.nombre}</span>
                <span className="text-cyan-400 font-mono">{c.cantidad}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Carga de técnicos */}
        <Card className="bg-slate-900/60 border-slate-800">
          <CardHeader>
            <CardTitle className="text-base text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-400" /> Carga de trabajo (tickets activos)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.carga_tecnicos.length === 0 && <p className="text-slate-500 text-sm">Sin tickets activos</p>}
            {data.carga_tecnicos.map((c) => (
              <div key={c.id_tecnico}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-300">{c.nombre}</span>
                  <span className="text-slate-400 font-mono">{c.tickets_activos}</span>
                </div>
                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-amber-500" style={{ width: `${(c.tickets_activos / maxCarga) * 100}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Cumplimiento SLA */}
        <Card className="bg-slate-900/60 border-slate-800">
          <CardHeader>
            <CardTitle className="text-base text-white flex items-center gap-2">
              <Gauge className="w-4 h-4 text-violet-400" /> Cumplimiento SLA y resolución
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-300">Cumplimiento SLA</span>
                <span className="text-violet-400 font-bold">{data.cumplimiento_sla_porcentaje}%</span>
              </div>
              <Progress value={data.cumplimiento_sla_porcentaje} className="h-2 bg-slate-800" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-300">Tasa de resolución</span>
                <span className="text-emerald-400 font-bold">{data.tasa_resolucion_porcentaje}%</span>
              </div>
              <Progress value={data.tasa_resolucion_porcentaje} className="h-2 bg-slate-800" />
            </div>
            <p className="text-slate-500 text-xs">
              Tiempo promedio de atención: {data.tiempo_promedio_atencion_horas} h · de resolución:{' '}
              {data.tiempo_promedio_resolucion_horas} h
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
