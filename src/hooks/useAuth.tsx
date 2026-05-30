'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { authApi } from '@/lib/api';
import { isAdminUser, isClienteUser, isTecnicoUser } from '@/lib/roles';
import { UsuarioSesion } from '@/types';

interface AuthContextType {
  user: UsuarioSesion | null;
  isLoading: boolean;
  login: (identifier: string, password: string) => Promise<UsuarioSesion>;
  logout: () => void;
  isAdmin?: boolean;
  isTecnico?: boolean;
  isUsuario?: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UsuarioSesion | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('auth_user');
      if (stored) setUser(JSON.parse(stored));
    } catch {
      localStorage.removeItem('auth_user');
    }
    setIsLoading(false);
  }, []);

  const login = async (identifier: string, password: string) => {
    const res = await authApi.login({ identifier, password });
    const usuario = res as UsuarioSesion;
    if (!usuario?.id) throw new Error('Credenciales incorrectas');
    // Se persiste el token JWT por separado para enviarlo en cada petición.
    if (usuario.token) localStorage.setItem('auth_token', usuario.token);
    localStorage.setItem('auth_user', JSON.stringify(usuario));
    setUser(usuario);
    return usuario;
  };

  const logout = () => {
    localStorage.removeItem('auth_user');
    localStorage.removeItem('auth_token');
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        isLoading, 
        login, 
        logout, 
        isAdmin: isAdminUser(user), 
        isTecnico: isTecnicoUser(user),
        isUsuario: isClienteUser(user) 
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
