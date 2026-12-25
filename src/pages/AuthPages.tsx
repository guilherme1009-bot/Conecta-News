import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ArrowRight } from 'lucide-react';
import { supabase } from '@/services/supabase';
import { Brand } from '@/components/Brand';
import { useAuth } from '@/hooks/useAuth';
import { useRole } from '@/hooks/useRole';

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}

function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-white lg:grid lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-brand p-12 text-white lg:flex">
        <Brand variant="blue" to="/" height={32} />
        <div>
          <h2 className="font-display text-3xl font-extrabold leading-tight">
            Jornalismo com<br />apuração e precisão
          </h2>
          <p className="mt-4 max-w-sm text-brand-100">
            A área interna do Conecta News é reservada a jornalistas e editores
            autorizados.
          </p>
        </div>
        <p className="text-sm text-brand-100">Conecta News · Jornalismo digital</p>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Brand variant="light" to="/" height={28} />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-ink">{title}</h1>
          <p className="mt-1.5 text-sm text-ink-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-6 text-sm text-ink-500">{footer}</div>
        </div>
      </div>
    </div>
  );
}

export function JournalistLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user, profile, loading: authLoading, signOut } = useAuth();

  useEffect(() => {
    if (authLoading || !user) return;
    if (profile?.approval_status === 'suspended') {
      setError('Seu acesso está suspenso. Entre em contato com a redação.');
      setLoading(false);
      signOut();
    } else {
      navigate('/jornalista/painel', { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, user, profile]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError('Credenciais inválidas. Verifique e-mail e senha.');
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Área do jornalista"
      subtitle="Acesse o painel para gerenciar suas reportagens."
      footer={<>Ainda não tem cadastro? <Link to="/jornalista/cadastro" className="font-semibold text-brand-600 hover:underline">Solicitar acesso</Link></>}
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label" htmlFor="email">E-mail</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" size={18} />
            <input id="email" type="email" className="input pl-10" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="password">Senha</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" size={18} />
            <input id="password" type={showPwd ? 'text' : 'password'} className="input px-10" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600">
              {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>
        {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Entrando…' : <>Entrar <ArrowRight size={16} /></>}
        </button>
        <p className="text-center text-xs text-ink-400">
          Esqueceu sua senha? Use o recurso de recuperação do sistema de identidade.
        </p>
      </form>
    </AuthShell>
  );
}

export function EditorLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user, profile, role, loading: authLoading, signOut } = useAuth();
  const { hasRole } = useRole();

  useEffect(() => {
    if (authLoading || !user) return;
    if (profile?.approval_status === 'suspended') {
      setError('Seu acesso está suspenso. Entre em contato com a redação.');
      setLoading(false);
      signOut();
    } else if (hasRole('editor')) {
      navigate('/redacao', { replace: true });
    } else {
      setError('Sua conta não tem acesso à central de redação.');
      setLoading(false);
      signOut();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, user, role, profile]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError('Credenciais inválidas.');
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Central de redação"
      subtitle="Acesso restrito à equipe editorial autorizada."
      footer={<><Link to="/" className="text-brand-600 hover:underline">← Voltar ao portal</Link></>}
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label" htmlFor="ed-email">E-mail institucional</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" size={18} />
            <input id="ed-email" type="email" className="input pl-10" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="ed-password">Senha</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" size={18} />
            <input id="ed-password" type={showPwd ? 'text' : 'password'} className="input px-10" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600">
              {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>
        {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Entrando…' : <>Acessar redação <ArrowRight size={16} /></>}
        </button>
      </form>
    </AuthShell>
  );
}
