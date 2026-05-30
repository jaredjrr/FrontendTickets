// src/app/admin/users/page.tsx

'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { adminApi } from '@/lib/api';
import { Area, Rol } from '@/types';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const formSchema = z.object({
  nombre: z.string().min(2, 'El nombre es requerido'),
  apellido: z.string().min(2, 'El apellido es requerido'),
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
  // Zod 4: el caso "no seleccionado" se cubre con .min(1) sobre el string vacío
  // de defaultValues (en Zod 4 ya no existe la opción `required_error`).
  idRol: z.string().min(1, 'Debe seleccionar un rol.'),
  idArea: z.string().min(1, 'Debe seleccionar un área.'),
});

type FormData = z.infer<typeof formSchema>;

export default function AdminUsersPage() {
  const [roles, setRoles] = useState<Rol[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombre: "",
      apellido: "",
      email: "",
      password: "",
      idRol: "",
      idArea: "",
    },
  });

  useEffect(() => {
    async function fetchData() {
      try {
        const [rolesData, areasData] = await Promise.all([adminApi.getRoles(), adminApi.getAreas()]);
        setRoles(rolesData);
        setAreas(areasData);
      } catch (error) {
        toast.error('Error al cargar roles y áreas');
      }
    }
    fetchData();
  }, []);

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    try {
      const createUserData = { ...data, idRol: Number(data.idRol), idArea: Number(data.idArea) };
      await adminApi.createUser(createUserData);
      toast.success('Usuario creado exitosamente');
      form.reset();
    } catch (error: any) {
      toast.error(`Error al crear usuario: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Gestión de Usuarios</h1>
        <p className="text-slate-400">Crear un nuevo usuario en el sistema.</p>
      </div>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 w-full">
          
          <FormField control={form.control} name="nombre" render={({ field }) => (
            <FormItem>
              <FormLabel>Nombre</FormLabel>
              <FormControl>
                <Input placeholder="Ej: Pedro" {...field} className="bg-slate-900 border-slate-800" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <FormField control={form.control} name="apellido" render={({ field }) => (
            <FormItem>
              <FormLabel>Apellido</FormLabel>
              <FormControl>
                <Input placeholder="Ej: Pascal" {...field} className="bg-slate-900 border-slate-800" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <FormField control={form.control} name="email" render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input type="email" placeholder="ejemplo@correo.com" {...field} className="bg-slate-900 border-slate-800" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <FormField control={form.control} name="password" render={({ field }) => (
            <FormItem>
              <FormLabel>Contraseña</FormLabel>
              <FormControl>
                <Input type="password" {...field} className="bg-slate-900 border-slate-800" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <FormField control={form.control} name="idRol" render={({ field }) => (
            <FormItem>
              <FormLabel>Rol</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger className="bg-slate-900 border-slate-800">
                    <SelectValue placeholder="Seleccione un rol" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent className="bg-slate-900 border-slate-800 text-white">
                  {roles.map((rol) => (
                    <SelectItem key={rol.idRol} value={String(rol.idRol)}>{rol.nombre}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )} />

          <FormField control={form.control} name="idArea" render={({ field }) => (
            <FormItem>
              <FormLabel>Área</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger className="bg-slate-900 border-slate-800">
                    <SelectValue placeholder="Seleccione un área" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent className="bg-slate-900 border-slate-800 text-white">
                  {areas.map((area) => (
                    <SelectItem key={area.idArea} value={String(area.idArea)}>{area.nombre}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )} />

          <div className="md:col-span-2 mt-4">
            <Button type="submit" disabled={isSubmitting} className="w-full text-base py-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors">
              {isSubmitting ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Crear Usuario"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}