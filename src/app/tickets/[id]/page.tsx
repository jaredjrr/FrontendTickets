'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import AppLayout from '@/components/layout/AppLayout';
import { useAuth } from '@/hooks/useAuth';
import { ticketsApi, adjuntosApi, Adjunto } from '@/lib/api';
import { Ticket, HistorialTicket } from '@/types';
import { formatDate, timeAgo, getSLAStatus, getPrioridadColor, getEstadoColor } from '@/lib/utils';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Clock,
  User,
  Tag,
  AlertCircle,
  Play,
  X,
  MessageSquare,
  Send,
  Loader2,
  CheckCircle2,
  Calendar,
  Paperclip,
  Download,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, isAdmin, isTecnico, isUsuario, isLoading: authLoading } = useAuth();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [historial, setHistorial] = useState<HistorialTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [sendingComment, setSendingComment] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [closeDialog, setCloseDialog] = useState(false);
  const [closeComment, setCloseComment] = useState('');
  const [adjuntos, setAdjuntos] = useState<Adjunto[]>([]);
  const [subiendo, setSubiendo] = useState(false);

  const ticketId = Number(id);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    Promise.all([
      ticketsApi.getById(ticketId),
      ticketsApi.getHistorial(ticketId),
      adjuntosApi.list(ticketId).catch(() => [] as Adjunto[]),
    ])
      .then(([t, h, a]) => {
        const canView =
          isAdmin ||
          (isTecnico && t.id_usuario_tecnico === user.id) ||
          (isUsuario && t.id_usuario_solicitante === user.id);

        if (!canView) {
          toast.error('No tienes acceso a este ticket');
          router.replace('/tickets');
          return;
        }

        setTicket(t);
        setHistorial(h);
        setAdjuntos(a);
      })
      .catch(() => toast.error('Error al cargar el ticket'))
      .finally(() => setLoading(false));
  }, [authLoading, user, isAdmin, isTecnico, isUsuario, router, ticketId]);

  const handleAtender = async () => {
    setActionLoading('atender');
    try {
      const updated = await ticketsApi.atender(ticketId);
      setTicket(updated);
      toast.success('Ticket marcado como en atención');
      const h = await ticketsApi.getHistorial(ticketId);
      setHistorial(h);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Error');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCerrar = async () => {
    if (!closeComment.trim()) { toast.error('Ingresa un comentario de cierre'); return; }
    setActionLoading('cerrar');
    try {
      const updated = await ticketsApi.cerrar(ticketId, { comentario: closeComment });
      setTicket(updated);
      setCloseDialog(false);
      setCloseComment('');
      toast.success('Ticket cerrado exitosamente');
      const h = await ticketsApi.getHistorial(ticketId);
      setHistorial(h);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Error');
    } finally {
      setActionLoading(null);
    }
  };

  const handleAddComment = async () => {
    if (!comment.trim()) return;
    setSendingComment(true);
    try {
      const entry = await ticketsApi.addComment(ticketId, { comentario: comment });
      setHistorial((prev) => [...prev, entry]);
      setComment('');
      toast.success('Comentario agregado');
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Error');
    } finally {
      setSendingComment(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSubiendo(true);
    try {
      await adjuntosApi.upload(ticketId, file);
      setAdjuntos(await adjuntosApi.list(ticketId));
      toast.success('Archivo adjuntado');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Error al subir');
    } finally {
      setSubiendo(false);
      e.target.value = '';
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center py-32">
          <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
        </div>
      </AppLayout>
    );
  }

  if (!ticket) {
    return (
      <AppLayout>
        <div className="p-8 text-center text-slate-500">Ticket no encontrado</div>
      </AppLayout>
    );
  }

  // find assigned technician name if present
  const tecnicoName = ticket.usuario_tecnico ? `${ticket.usuario_tecnico.nombre} ${ticket.usuario_tecnico.apellido}` : (ticket.id_usuario_tecnico ? `Técnico #${ticket.id_usuario_tecnico}` : 'Sin asignar');

  const sla = getSLAStatus(ticket);
  const estado = ticket.estado?.codigo;
  const canManageTicket = isAdmin || (isTecnico && ticket.id_usuario_tecnico === user?.id);
  const canAtender = canManageTicket && (estado === 'ABIERTO' || estado === 'ASIGNADO');
  const canCerrar = canManageTicket && (estado === 'ASIGNADO' || estado === 'EN_PROCESO' || estado === 'PENDIENTE');
  const canConfirmResolution = isUsuario && user?.id === ticket.id_usuario_solicitante && estado === 'RESUELTO';

  return (
    <AppLayout>
      <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
        {/* Back */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          className="text-slate-400 hover:text-white gap-2 -ml-2"
        >
          <ArrowLeft className="w-4 h-4" /> Volver a tickets
        </Button>

        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-xs font-mono text-slate-500">#{ticket.id_ticket}</span>
              <Badge className={`text-xs border ${getPrioridadColor(ticket.prioridad?.nivel ?? '')}`}>
                {ticket.prioridad?.nivel}
              </Badge>
              <Badge className={`text-xs border-0 ${getEstadoColor(estado ?? '')}`}>
                {ticket.estado?.nombre}
              </Badge>
            </div>
            <h1 className="font-syne text-xl lg:text-2xl font-bold text-white">{ticket.titulo}</h1>
          </div>

          {/* Technician and SLA */}
          <div className="text-right lg:text-left">
            <p className="text-xs text-slate-500 uppercase tracking-wider">Técnico asignado</p>
            <p className="text-sm text-slate-200 font-medium">{tecnicoName}</p>
          </div>

          {/* Actions */}
          {!ticket.estado?.es_terminal && canManageTicket && (
            <div className="flex gap-2 shrink-0">
              {canAtender && (
                <Button
                  onClick={handleAtender}
                  disabled={actionLoading === 'atender'}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold gap-2"
                >
                  {actionLoading === 'atender' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                  Atender
                </Button>
              )}
              {canCerrar && (
                <Button
                  onClick={() => setCloseDialog(true)}
                  disabled={!!actionLoading}
                  variant="outline"
                  className="border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10 gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Cerrar ticket
                </Button>
              )}
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left: description + historial */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <Card className="bg-slate-900/60 border-slate-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-slate-400">Descripción</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-200 text-sm leading-relaxed whitespace-pre-wrap">
                  {ticket.descripcion}
                </p>
              </CardContent>
            </Card>

            {/* SLA Progress */}
            {ticket.sla_vencimiento && !ticket.estado?.es_terminal && (
              <Card className={`bg-slate-900/60 border ${
                sla.label === 'Vencido' ? 'border-red-500/30' :
                sla.label === 'En riesgo' ? 'border-orange-500/30' :
                'border-slate-800'
              }`}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <AlertCircle className={`w-4 h-4 ${
                        sla.label === 'Vencido' ? 'text-red-400' :
                        sla.label === 'En riesgo' ? 'text-orange-400' :
                        'text-emerald-400'
                      }`} />
                      <span className="text-sm font-medium text-slate-300">SLA: {sla.label}</span>
                    </div>
                    <span className="text-xs text-slate-500">Vence: {formatDate(ticket.sla_vencimiento)}</span>
                  </div>
                  <Progress
                    value={sla.percent}
                    className="h-2 bg-slate-800"
                  />
                  <p className="text-xs text-slate-500 mt-1">{sla.percent}% del tiempo transcurrido</p>
                </CardContent>
              </Card>
            )}

            {/* Evidencias / Adjuntos */}
            <Card className="bg-slate-900/60 border-slate-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-slate-400 flex items-center gap-2">
                  <Paperclip className="w-4 h-4" />
                  Evidencias ({adjuntos.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {adjuntos.length === 0 && (
                  <p className="text-slate-600 text-sm">Sin archivos adjuntos</p>
                )}
                {adjuntos.map((a) => (
                  <button
                    key={a.id_adjunto}
                    onClick={() => adjuntosApi.download(a.id_adjunto, a.nombre_archivo)}
                    className="flex items-center gap-2 text-sm text-cyan-400 hover:text-cyan-300 w-full text-left"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span className="truncate">{a.nombre_archivo}</span>
                    <span className="text-slate-600 text-xs ml-auto shrink-0">
                      {Math.round((a.tamanio_bytes ?? 0) / 1024)} KB
                    </span>
                  </button>
                ))}
                <label className="block">
                  <input type="file" onChange={handleUpload} disabled={subiendo} className="hidden" />
                  <span className="inline-flex items-center gap-2 px-3 py-2 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm text-slate-300 cursor-pointer">
                    {subiendo ? <Loader2 className="w-4 h-4 animate-spin" /> : <Paperclip className="w-4 h-4" />}
                    Adjuntar archivo
                  </span>
                </label>
              </CardContent>
            </Card>

            {/* Historial */}
            <Card className="bg-slate-900/60 border-slate-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-slate-400 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  Historial ({historial.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {historial.length === 0 && (
                  <p className="text-slate-600 text-sm text-center py-4">Sin eventos aún</p>
                )}
                {historial.map((h) => (
                  <div key={h.id_historial} className="flex gap-3">
                    <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-xs text-slate-400">
                        {h.usuario ? `${h.usuario.nombre[0]}${h.usuario.apellido[0]}` : '?'}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-medium text-slate-300">
                          {h.usuario ? `${h.usuario.nombre} ${h.usuario.apellido}` : 'Sistema'}
                        </span>
                        <Badge variant="outline" className="text-xs border-slate-700 text-slate-500 py-0">
                          {h.tipo_evento}
                        </Badge>
                        <span className="text-xs text-slate-600 ml-auto">{timeAgo(h.fecha_cambio)}</span>
                      </div>
                      {h.comentario && (
                        <p className="text-sm text-slate-400 bg-slate-800/50 rounded-lg px-3 py-2">
                          {h.comentario}
                        </p>
                      )}
                    </div>
                  </div>
                ))}

                {/* Conformity area when ticket is RESUELTO */}
                {canConfirmResolution && (
                  <div className="mt-4 p-4 bg-slate-800 rounded">
                    <h4 className="text-sm font-medium text-slate-200">Conformidad</h4>
                    <p className="text-slate-400 text-sm mt-2">Revisa la solución aplicada por el técnico y confirma si estás conforme.</p>
                    <div className="mt-3 space-y-3">
                      <div className="bg-slate-900/40 p-3 rounded border border-slate-700">
                        <p className="text-slate-200 text-sm">{(() => {
                          const resol = [...historial].reverse().find((x) => x.tipo_evento === 'RESOLUCION' || x.tipo_evento === 'CIERRE' || x.tipo_evento === 'RESOLUCIÓN');
                          return resol?.comentario ?? 'No hay detalles de la solución disponibles.';
                        })()}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button onClick={async () => {
                          try { await ticketsApi.addComment(ticketId, { comentario: 'Usuario dio conformidad', tipo_evento: 'CONFORMIDAD' }); toast.success('Gracias por confirmar'); }
                          catch { toast.error('Error al enviar conformidad'); }
                        }} className="bg-emerald-500 hover:bg-emerald-400 text-slate-900">Dar conformidad</Button>
                        <Button onClick={async () => {
                          try { await ticketsApi.addComment(ticketId, { comentario: 'Usuario NO conforme', tipo_evento: 'NO_CONFORMIDAD' }); toast.success('Se registró tu inconformidad'); }
                          catch { toast.error('Error al enviar'); }
                        }} variant="destructive">No estoy conforme</Button>
                      </div>
                    </div>
                  </div>
                )}
                {/* Add comment */}
                <Separator className="bg-slate-800" />
                <div className="space-y-2">
                  <Textarea
                    placeholder="Agregar comentario..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={3}
                    className="bg-slate-800/60 border-slate-700 text-slate-200 placeholder:text-slate-600 focus:border-cyan-500 resize-none"
                  />
                  <div className="flex justify-end">
                    <Button
                      onClick={handleAddComment}
                      disabled={sendingComment || !comment.trim()}
                      size="sm"
                      className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 gap-2"
                    >
                      {sendingComment ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                      Enviar
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right: metadata */}
          <div className="space-y-4">
            <Card className="bg-slate-900/60 border-slate-800">
              <CardContent className="p-4 space-y-4">
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Solicitante</p>
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-slate-500" />
                    <span className="text-sm text-slate-200">
                      {ticket.usuario_solicitante
                        ? `${ticket.usuario_solicitante.nombre} ${ticket.usuario_solicitante.apellido}`
                        : `Usuario #${ticket.id_usuario_solicitante}`}
                    </span>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Categoría</p>
                  <div className="flex items-center gap-2">
                    <Tag className="w-4 h-4 text-slate-500" />
                    <span className="text-sm text-slate-200">{ticket.categoria?.nombre ?? '—'}</span>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Creado</p>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-500" />
                    <span className="text-sm text-slate-200">{formatDate(ticket.fecha_creacion)}</span>
                  </div>
                </div>

                {ticket.fecha_atencion && (
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Inicio atención</p>
                    <div className="flex items-center gap-2">
                      <Play className="w-4 h-4 text-slate-500" />
                      <span className="text-sm text-slate-200">{formatDate(ticket.fecha_atencion)}</span>
                    </div>
                  </div>
                )}

                {ticket.fecha_resolucion && (
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Cerrado</p>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span className="text-sm text-slate-200">{formatDate(ticket.fecha_resolucion)}</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Close Dialog */}
      <Dialog open={closeDialog} onOpenChange={setCloseDialog}>
        <DialogContent className="bg-slate-900 border-slate-700">
          <DialogHeader>
            <DialogTitle className="font-syne text-white">Cerrar ticket</DialogTitle>
            <DialogDescription className="text-slate-400">
              Describe la solución aplicada. Esto quedará registrado en el historial.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="Describe la solución o motivo de cierre..."
            value={closeComment}
            onChange={(e) => setCloseComment(e.target.value)}
            rows={4}
            className="bg-slate-800 border-slate-700 text-slate-200 placeholder:text-slate-600 focus:border-cyan-500 resize-none"
          />
          <DialogFooter className="gap-2">
            <Button variant="ghost" onClick={() => setCloseDialog(false)} className="text-slate-400">
              Cancelar
            </Button>
            <Button
              onClick={handleCerrar}
              disabled={actionLoading === 'cerrar' || !closeComment.trim()}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold gap-2"
            >
              {actionLoading === 'cerrar' ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              Confirmar cierre
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
