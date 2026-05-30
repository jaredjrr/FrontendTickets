"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import AppLayout from '@/components/layout/AppLayout';
import { useAuth } from '@/hooks/useAuth';
import { ticketsApi } from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import Link from 'next/link';

export default function NewTicketPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [categoria, setCategoria] = useState(1);
  const [prioridad, setPrioridad] = useState(1);
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const next = () => setStep((s) => Math.min(3, s + 1));
  const prev = () => setStep((s) => Math.max(1, s - 1));

  const handleSubmit = async () => {
    if (!user) {
      toast.error('Debes iniciar sesion');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        id_usuario_solicitante: user.id,
        id_categoria: categoria,
        id_prioridad: prioridad,
        titulo,
        descripcion,
      };
      const created = await ticketsApi.create(payload as any);
      toast.success('Ticket creado correctamente');
      router.push(`/tickets/${created.id_ticket}`);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="p-6 lg:p-8 max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="font-syne text-2xl font-bold text-white">Nuevo ticket</h1>
          <Link href="/tickets" className="text-slate-400">Cancelar</Link>
        </div>

        {/* Stepper */}
        <div className="flex items-center gap-4">
          {[1,2,3].map((s) => (
            <div key={s} className={`flex-1 text-center py-2 rounded ${step===s? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-800'}`}>
              Paso {s}
            </div>
          ))}
        </div>

        <div className="bg-slate-900/60 border-slate-800 p-4 rounded">
          {step === 1 && (
            <div className="space-y-3">
              <p className="text-sm text-slate-400">Selecciona el tipo de incidencia y prioridad</p>
              <label className="block text-sm text-slate-300">Categoría</label>
              <select value={categoria} onChange={(e) => setCategoria(Number(e.target.value))} className="w-full bg-slate-800 border border-slate-700 p-2 rounded">
                <option value={1}>Hardware</option>
                <option value={2}>Software</option>
                <option value={3}>Accesos</option>
                <option value={4}>Instalación</option>
              </select>
              <label className="block text-sm text-slate-300">Prioridad</label>
              <select value={prioridad} onChange={(e) => setPrioridad(Number(e.target.value))} className="w-full bg-slate-800 border border-slate-700 p-2 rounded">
                <option value={1}>Crítica</option>
                <option value={2}>Alta</option>
                <option value={3}>Media</option>
                <option value={4}>Baja</option>
              </select>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <label className="block text-sm text-slate-300">Título</label>
              <Input value={titulo} onChange={(e) => setTitulo(e.target.value)} className="bg-slate-800" />
              <label className="block text-sm text-slate-300">Descripción</label>
              <Textarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} rows={6} className="bg-slate-800" />
              <label className="block text-sm text-slate-300">Adjuntar archivo (opcional)</label>
              <input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} className="w-full text-sm text-slate-300" />
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-slate-300">Resumen</h3>
              <p className="text-slate-200">Categoría: {['','Hardware','Software','Accesos','Instalación'][categoria]}</p>
              <p className="text-slate-200">Prioridad: {['','Crítica','Alta','Media','Baja'][prioridad]}</p>
              <p className="text-slate-200">Título: {titulo}</p>
              <p className="text-slate-200">Descripción: <span className="text-slate-400">{descripcion}</span></p>
              <p className="text-slate-200">Archivo: {file ? file.name : '—'}</p>
            </div>
          )}
        </div>

        <div className="flex justify-between">
          <div>
            {step > 1 && <Button variant="outline" onClick={prev} className="mr-2">Atrás</Button>}
          </div>
          <div>
            {step < 3 && <Button onClick={next} className="bg-cyan-500 hover:bg-cyan-400 text-slate-950">Siguiente</Button>}
            {step === 3 && (
              <Button onClick={handleSubmit} disabled={loading} className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 ml-2">
                Crear ticket
              </Button>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
