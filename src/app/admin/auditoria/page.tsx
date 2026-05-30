'use client';

import { useEffect, useState, useCallback } from 'react';
import { auditApi, Auditoria } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, ShieldCheck } from 'lucide-react';

const ACCIONES = [
  'todas', 'LOGIN', 'LOGOUT', 'LOGIN_FALLIDO', 'CREAR_TICKET', 'CAMBIO_ESTADO',
  'REASIGNACION', 'CAMBIO_PRIORIDAD', 'CREAR_USUARIO', 'MODIFICACION', 'ELIMINACION', 'ADJUNTO',
];

/** Color de la insignia según el tipo de acción auditada. */
function colorAccion(accion: string): string {
  if (accion.includes('ELIMINA')) return 'bg-red-500/15 text-red-400';
  if (accion.includes('FALLIDO')) return 'bg-orange-500/15 text-orange-400';
  if (accion.includes('LOGIN') || accion.includes('LOGOUT')) return 'bg-blue-500/15 text-blue-400';
  if (accion.includes('CREAR')) return 'bg-emerald-500/15 text-emerald-400';
  return 'bg-slate-500/15 text-slate-300';
}

export default function AuditoriaPage() {
  const [eventos, setEventos] = useState<Auditoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [accion, setAccion] = useState('todas');

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const data = await auditApi.list(accion !== 'todas' ? { accion } : undefined);
      setEventos(data);
    } finally {
      setLoading(false);
    }
  }, [accion]);

  useEffect(() => { cargar(); }, [cargar]);

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            <ShieldCheck className="w-7 h-7 text-cyan-400" /> Auditoría del sistema
          </h1>
          <p className="text-slate-400 mt-1">{eventos.length} eventos registrados</p>
        </div>
        <select
          value={accion}
          onChange={(e) => setAccion(e.target.value)}
          className="bg-slate-900 border border-slate-700 text-slate-300 rounded-md px-3 py-2 text-sm"
        >
          {ACCIONES.map((a) => (
            <option key={a} value={a}>{a === 'todas' ? 'Todas las acciones' : a}</option>
          ))}
        </select>
      </div>

      <Card className="bg-slate-900/60 border-slate-800">
        <CardContent className="p-0 overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-24">
              <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
            </div>
          ) : eventos.length === 0 ? (
            <p className="text-center text-slate-500 py-16">No hay eventos para este filtro</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-400 border-b border-slate-800">
                  <th className="px-4 py-3 font-medium">Fecha</th>
                  <th className="px-4 py-3 font-medium">Usuario</th>
                  <th className="px-4 py-3 font-medium">Acción</th>
                  <th className="px-4 py-3 font-medium">Entidad</th>
                  <th className="px-4 py-3 font-medium">Detalle</th>
                  <th className="px-4 py-3 font-medium">IP</th>
                </tr>
              </thead>
              <tbody>
                {eventos.map((e) => (
                  <tr key={e.id_auditoria} className="border-b border-slate-800/50 hover:bg-slate-800/30">
                    <td className="px-4 py-3 text-slate-400 whitespace-nowrap">{formatDate(e.fecha)}</td>
                    <td className="px-4 py-3 text-slate-300">{e.usuario}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded ${colorAccion(e.accion)}`}>{e.accion}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-400">{e.entidad}</td>
                    <td className="px-4 py-3 text-slate-400 max-w-xs truncate">{e.detalle}</td>
                    <td className="px-4 py-3 text-slate-500 font-mono text-xs">{e.ip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
