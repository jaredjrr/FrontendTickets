'use client';

import { useEffect, useState } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { useAuth } from '@/hooks/useAuth';
import { slaApi } from '@/lib/api';
import { SLA } from '@/types';
import { toast } from 'sonner';
import {
  ShieldCheck,
  Clock,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  Save,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';

export default function SLAPage() {
  const { isAdmin, isLoading: authLoading } = useAuth();
  const [slas, setSlas] = useState<SLA[]>([]);
  const [loading, setLoading] = useState(true);
  const [editDialog, setEditDialog] = useState<{ open: boolean; sla: SLA | null }>({ open: false, sla: null });
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; id: number | null }>({ open: false, id: null });
  const [editHoras, setEditHoras] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    slaApi.getAll()
      .then(setSlas)
      .catch(() => toast.error('Error al cargar SLAs'))
      .finally(() => setLoading(false));
  }, [authLoading, isAdmin]);

  const openEdit = (sla: SLA) => {
    setEditDialog({ open: true, sla });
    setEditHoras(String(sla.tiempo_resolucion_horas));
  };

  const handleSave = async () => {
    if (!editDialog.sla) return;
    const horas = Number(editHoras);
    if (!horas || horas <= 0) { toast.error('Ingresa un número válido de horas'); return; }
    setSaving(true);
    try {
      const updated = await slaApi.update(editDialog.sla.id_sla, { tiempo_resolucion_horas: horas });
      setSlas((prev) => prev.map((s) => s.id_sla === updated.id_sla ? updated : s));
      setEditDialog({ open: false, sla: null });
      toast.success('SLA actualizado correctamente');
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteDialog.id) return;
    try {
      await slaApi.delete(deleteDialog.id);
      setSlas((prev) => prev.filter((s) => s.id_sla !== deleteDialog.id));
      setDeleteDialog({ open: false, id: null });
      toast.success('SLA eliminado');
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Error');
    }
  };

  const getPrioridadBadge = (nivel: string) => {
    const colors: Record<string, string> = {
      crítica: 'bg-red-500/20 text-red-400 border-red-500/30',
      alta: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
      media: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      baja: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    };
    return colors[nivel?.toLowerCase()] ?? 'bg-slate-500/20 text-slate-400 border-slate-500/30';
  };

  const formatHoras = (h: number) => {
    if (h < 24) return `${h}h`;
    const dias = Math.floor(h / 24);
    const resto = h % 24;
    return resto > 0 ? `${dias}d ${resto}h` : `${dias}d`;
  };

  return (
    <AppLayout>
      <div className="p-6 lg:p-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-syne text-2xl font-bold text-white flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 text-cyan-400" />
              Gestión de SLA
            </h1>
            <p className="text-slate-400 text-sm mt-0.5">
              Administra los acuerdos de nivel de servicio por categoría y prioridad
            </p>
          </div>
        </div>

        {/* Summary cards */}
        {!loading && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {['crítica', 'alta', 'media', 'baja'].map((nivel) => {
              const matching = slas.filter((s) => s.prioridad?.nivel?.toLowerCase() === nivel);
              const avg = matching.length
                ? Math.round(matching.reduce((acc, s) => acc + s.tiempo_resolucion_horas, 0) / matching.length)
                : null;
              return (
                <Card key={nivel} className="bg-slate-900/60 border-slate-800">
                  <CardContent className="p-4">
                    <Badge className={`text-xs mb-2 ${getPrioridadBadge(nivel)}`}>{nivel}</Badge>
                    <p className="font-syne text-2xl font-bold text-white">
                      {avg ? formatHoras(avg) : '—'}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">Promedio resolución</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Table */}
        <Card className="bg-slate-900/60 border-slate-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-syne text-white">Configuración de SLAs</CardTitle>
            <CardDescription className="text-slate-500 text-xs">
              Haz clic en editar para modificar el tiempo de resolución de un SLA
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="w-6 h-6 text-cyan-500 animate-spin" />
              </div>
            ) : slas.length === 0 ? (
              <div className="text-center py-16 text-slate-500">
                <ShieldCheck className="w-10 h-10 mx-auto mb-3 opacity-20" />
                <p>No hay SLAs configurados</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="border-slate-800 hover:bg-transparent">
                    <TableHead className="text-slate-400 text-xs uppercase tracking-wider pl-6">#</TableHead>
                    <TableHead className="text-slate-400 text-xs uppercase tracking-wider">Categoría</TableHead>
                    <TableHead className="text-slate-400 text-xs uppercase tracking-wider">Prioridad</TableHead>
                    <TableHead className="text-slate-400 text-xs uppercase tracking-wider">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Tiempo resolución
                      </div>
                    </TableHead>
                    <TableHead className="text-slate-400 text-xs uppercase tracking-wider text-right pr-6">
                      Acciones
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {slas.map((sla) => (
                    <TableRow key={sla.id_sla} className="border-slate-800 hover:bg-slate-800/40 transition-colors">
                      <TableCell className="text-slate-600 font-mono text-xs pl-6">{sla.id_sla}</TableCell>
                      <TableCell>
                        <span className="text-sm text-slate-200">{sla.categoria?.nombre ?? `Categoría #${sla.id_categoria}`}</span>
                        {sla.categoria?.tipo && (
                          <Badge variant="outline" className="ml-2 text-xs border-slate-700 text-slate-500">
                            {sla.categoria.tipo}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge className={`text-xs border ${getPrioridadBadge(sla.prioridad?.nivel ?? '')}`}>
                          {sla.prioridad?.nivel ?? `#${sla.id_prioridad}`}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-cyan-500 rounded-full"
                              style={{
                                width: `${Math.min(100, (sla.tiempo_resolucion_horas / 72) * 100)}%`,
                              }}
                            />
                          </div>
                          <span className="text-sm font-medium text-slate-200">
                            {formatHoras(sla.tiempo_resolucion_horas)}
                          </span>
                          <span className="text-xs text-slate-600">
                            ({sla.tiempo_resolucion_horas}h)
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEdit(sla)}
                            className="h-7 w-7 p-0 text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeleteDialog({ open: true, id: sla.id_sla })}
                            className="h-7 w-7 p-0 text-slate-400 hover:text-red-400 hover:bg-red-500/10"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Edit Dialog */}
      <Dialog open={editDialog.open} onOpenChange={(o) => !o && setEditDialog({ open: false, sla: null })}>
        <DialogContent className="bg-slate-900 border-slate-700 max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-syne text-white">Editar SLA</DialogTitle>
            <DialogDescription className="text-slate-400">
              {editDialog.sla?.categoria?.nombre} — {editDialog.sla?.prioridad?.nivel}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <Label htmlFor="horas" className="text-slate-300 text-sm">
              Tiempo de resolución (horas)
            </Label>
            <Input
              id="horas"
              type="number"
              min={1}
              value={editHoras}
              onChange={(e) => setEditHoras(e.target.value)}
              className="bg-slate-800 border-slate-700 text-white focus:border-cyan-500"
            />
            {editHoras && Number(editHoras) > 0 && (
              <p className="text-xs text-slate-500">
                Equivale a: {formatHoras(Number(editHoras))}
              </p>
            )}
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="ghost"
              onClick={() => setEditDialog({ open: false, sla: null })}
              className="text-slate-400 gap-1"
            >
              <X className="w-3.5 h-3.5" /> Cancelar
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold gap-2"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Alert */}
      <AlertDialog
        open={deleteDialog.open}
        onOpenChange={(o) => !o && setDeleteDialog({ open: false, id: null })}
      >
        <AlertDialogContent className="bg-slate-900 border-slate-700">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-syne text-white">¿Eliminar este SLA?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              Esta acción no se puede deshacer. Los tickets asociados perderán su referencia de SLA.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-500 hover:bg-red-400 text-white"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}
