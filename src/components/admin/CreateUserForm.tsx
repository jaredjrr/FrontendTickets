'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { adminApi } from '@/lib/api';
import { Rol } from '@/types';

import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

// Esquema simplificado solo para el campo de Rol
const formSchema = z.object({
  idRol: z.string({ required_error: 'Debe seleccionar un rol.' }).min(1, 'Debe seleccionar un rol.'),
});

type FormData = z.infer<typeof formSchema>;

export function CreateUserForm() {
  const [roles, setRoles] = useState<Rol[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      idRol: "",
    },
  });

  // Cargar solo los roles
  useEffect(() => {
    async function fetchRoles() {
      try {
        const rolesData = await adminApi.getRoles();
        setRoles(rolesData);
      } catch (error) {
        toast.error('Error al cargar roles');
      }
    }
    fetchRoles();
  }, []);

  const onSubmit = (data: FormData) => {
    console.log("Rol seleccionado:", data.idRol);
    toast.success(`Rol seleccionado: ${data.idRol}`);
  };

  return (
    <div className="w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Gestión de Usuarios</h1>
        <p className="text-slate-400">Prueba del menú desplegable de Rol.</p>
      </div>
      
      <Form {...form}>
        <form 
          onSubmit={form.handleSubmit(onSubmit)} 
          className="space-y-6 w-full max-w-sm" // Clases simplificadas para una sola columna
        >
          
          <FormField
            control={form.control}
            name="idRol"
            render={({ field }) => (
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
                      <SelectItem key={rol.idRol} value={String(rol.idRol)} className="cursor-pointer hover:bg-slate-800">
                        {rol.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="mt-4">
            <Button type="submit" disabled={isSubmitting} className="w-full text-base py-6 bg-blue-600 hover:bg-blue-700">
              {isSubmitting ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Probar Selección"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}