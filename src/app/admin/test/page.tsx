'use client';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState } from 'react';

// Datos falsos para la prueba
const testRoles = [
  { id: '1', name: 'Administrador' },
  { id: '2', name: 'Técnico' },
  { id: '3', name: 'Usuario' },
];

export default function TestPage() {
  const [selectedValue, setSelectedValue] = useState('');

  return (
    <div className="p-10 bg-slate-900 min-h-screen text-white">
      <h1 className="text-2xl font-bold mb-6">Página de Prueba de Select</h1>
      
      <div className="max-w-xs space-y-4">
        <div>
          <label htmlFor="test-select" className="block text-sm font-medium text-slate-300 mb-2">
            Prueba de Select:
          </label>
          <Select value={selectedValue} onValueChange={setSelectedValue}>
            <SelectTrigger id="test-select">
              <SelectValue placeholder="Seleccione un rol de prueba" />
            </SelectTrigger>
            <SelectContent>
              {testRoles.map((role) => (
                <SelectItem key={role.id} value={role.id}>
                  {role.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <p className="text-slate-400">
          Valor seleccionado: <span className="font-bold text-white">{selectedValue || 'Ninguno'}</span>
        </p>
      </div>
    </div>
  );
}