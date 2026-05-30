'use client';

import { useEffect, useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { getDefaultRouteByRole } from '@/lib/roles';
import { toast } from 'sonner';
import { Loader2, User, Lock } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login, user, isLoading: authLoading } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [attempts, setAttempts] = useState<number>(() => {
    try { return Number(localStorage.getItem('login_attempts') || '0'); } catch { return 0; }
  });
  const [lockUntil, setLockUntil] = useState<number | null>(() => {
    try {
      const v = Number(localStorage.getItem('login_lock_until') || '0');
      return v > Date.now() ? v : null;
    } catch {
      return null;
    }
  });
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      router.replace(getDefaultRouteByRole(user));
    }
  }, [authLoading, user, router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (lockUntil && Date.now() < lockUntil) {
      setErrorMsg('Cuenta bloqueada temporalmente. Intenta mas tarde.');
      return;
    }

    setLoading(true);
    try {
      const loggedUser = await login(identifier, password);

      try {
        localStorage.removeItem('login_attempts');
        localStorage.removeItem('login_lock_until');
      } catch {}
      setAttempts(0);
      setErrorMsg(null);
      toast.success(`Bienvenido de vuelta, ${loggedUser.nombre}`);
      router.push(getDefaultRouteByRole(loggedUser));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al iniciar sesion';
      const next = attempts + 1;
      setAttempts(next);
      try { localStorage.setItem('login_attempts', String(next)); } catch {}
      if (next >= 3) {
        const lock = Date.now() + 5 * 60 * 1000;
        setLockUntil(lock);
        try { localStorage.setItem('login_lock_until', String(lock)); } catch {}
        setErrorMsg('Cuenta bloqueada tras 3 intentos fallidos. Intenta en 5 minutos.');
      } else {
        setErrorMsg(`${msg} (${next}/3 intentos)`);
      }
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{
        backgroundImage: "url('/serpost-bg.png')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <div className="absolute inset-0 bg-black/55" />

      <div
        className="relative z-10 w-full max-w-sm mx-4 rounded-2xl px-8 py-9 shadow-2xl"
        style={{
          background: 'rgba(15, 20, 35, 0.82)',
          backdropFilter: 'blur(18px)',
          border: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <div className="text-center mb-7">
          <div className="flex items-center justify-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" />
            <h1 className="text-white text-2xl font-bold tracking-wide">Serpost</h1>
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" />
          </div>
          <p className="text-slate-400 text-xs tracking-widest uppercase mb-4">El Correo del Peru</p>
          <p className="text-slate-300 text-sm">Sistema de Gestion de Tickets</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Usuario"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              className="w-full pl-10 pr-4 py-3 rounded-lg text-sm text-white placeholder:text-slate-400 outline-none transition-all"
              style={{
                background: 'rgba(255,255,255,0.07)',
                border: '1px solid rgba(255,255,255,0.12)',
              }}
              onFocus={(e) => (e.target.style.border = '1px solid rgba(99,179,237,0.6)')}
              onBlur={(e) => (e.target.style.border = '1px solid rgba(255,255,255,0.12)')}
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="password"
              placeholder="Contrasena"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full pl-10 pr-4 py-3 rounded-lg text-sm text-white placeholder:text-slate-400 outline-none transition-all"
              style={{
                background: 'rgba(255,255,255,0.07)',
                border: '1px solid rgba(255,255,255,0.12)',
              }}
              onFocus={(e) => (e.target.style.border = '1px solid rgba(99,179,237,0.6)')}
              onBlur={(e) => (e.target.style.border = '1px solid rgba(255,255,255,0.12)')}
            />
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 px-0.5">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="w-3.5 h-3.5 accent-blue-500 rounded"
              />
              Recordar
            </label>
            <button type="button" className="text-blue-400 hover:text-blue-300 transition-colors">
              Olvidaste tu contrasena?
            </button>
          </div>

          {errorMsg && <p className="text-sm text-red-400">{errorMsg}</p>}
          <button
            type="submit"
            disabled={loading || (lockUntil ? Date.now() < lockUntil : false)}
            className="w-full py-3 rounded-lg font-semibold text-sm text-white transition-all duration-200 flex items-center justify-center gap-2 mt-1"
            style={{
              background: loading
                ? 'rgba(37,99,235,0.6)'
                : 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
              boxShadow: '0 4px 15px rgba(37,99,235,0.35)',
            }}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Verificando...
              </>
            ) : (
              'Iniciar sesion'
            )}
          </button>
        </form>

        <p className="text-center text-slate-600 text-xs mt-7">
          SGT-SERPOST 2026 - Area de Tecnologia
        </p>
      </div>
    </main>
  );
}
