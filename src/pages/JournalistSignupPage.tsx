import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/services/supabase';
import { Brand } from '@/components/Brand';
import { useCategories } from '@/hooks/useCategories';

export function JournalistSignupPage() {
  const { categories } = useCategories();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [publicName, setPublicName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [bio, setBio] = useState('');
  const [specialties, setSpecialties] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const toggleSpecialty = (slug: string) => {
    setSpecialties((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  };

  const validate = () => {
    if (fullName.trim().length < 3) return 'Informe seu nome completo.';
    if (publicName.trim().length < 3) return 'Informe um nome público.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'E-mail inválido.';
    if (password.length < 6) return 'A senha deve ter no mínimo 6 caracteres.';
    return null;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) {
      setError(err);
      return;
    }
    setLoading(true);
    setError('');

    const { data, error: signErr } = await supabase.auth.signUp({ email, password });
    if (signErr || !data.user) {
      setError(signErr?.message ?? 'Falha ao criar conta.');
      setLoading(false);
      return;
    }

    const { error: rpcErr } = await supabase.rpc('upsert_profile_on_signup', {
      p_public_name: publicName.trim(),
      p_full_name: fullName.trim(),
      p_bio: bio.trim() || null,
      p_specialties: specialties.length ? specialties : null,
      p_links: [],
    });

    if (rpcErr) {
      setError('Não foi possível concluir o cadastro. Por favor, tente fazer login — seu perfil será concluído automaticamente.');
      setLoading(false);
      return;
    }

    setDone(true);
    setLoading(false);
    setTimeout(() => navigate('/jornalista/aguardando-aprovacao'), 100);
  };

  if (done) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white px-4">
        <div className="w-full max-w-sm text-center">
          <CheckCircle2 className="mx-auto text-brand" size={48} />
          <h1 className="mt-4 font-display text-2xl font-extrabold text-ink">Cadastro enviado</h1>
          <p className="mt-2 text-ink-500">
            Sua solicitação foi registrada. O acesso depende de aprovação da redação.
          </p>
          <Link to="/jornalista/aguardando-aprovacao" className="btn-primary mt-6">
            Continuar <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-white lg:grid lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-brand p-12 text-white lg:flex">
        <Brand variant="blue" to="/" height={32} />
        <div>
          <h2 className="font-display text-3xl font-extrabold leading-tight">Faça parte<br />da redação</h2>
          <p className="mt-4 max-w-sm text-brand-100">
            Solicite seu cadastro como jornalista. Após a aprovação, você poderá
            enviar reportagens para revisão.
          </p>
        </div>
        <p className="text-sm text-brand-100">Conecta News · Jornalismo digital</p>
      </div>
      <div className="flex flex-1 flex-col px-6 py-12">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Brand variant="light" to="/" height={28} />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-ink">Solicitar acesso</h1>
          <p className="mt-1.5 text-sm text-ink-500">
            Seu cadastro será analisado pela redação antes de liberar a publicação.
          </p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label className="label" htmlFor="fullName">Nome completo *</label>
              <input id="fullName" className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </div>
            <div>
              <label className="label" htmlFor="publicName">Nome público / profissional *</label>
              <input id="publicName" className="input" value={publicName} onChange={(e) => setPublicName(e.target.value)} required placeholder="Como aparecerá nas matérias" />
            </div>
            <div>
              <label className="label" htmlFor="signupEmail">E-mail *</label>
              <input id="signupEmail" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div>
              <label className="label" htmlFor="signupPassword">Senha *</label>
              <input id="signupPassword" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
              <p className="mt-1 text-xs text-ink-400">Mínimo de 6 caracteres.</p>
            </div>
            <div>
              <label className="label" htmlFor="bio">Biografia profissional</label>
              <textarea id="bio" className="input min-h-24 resize-y" value={bio} onChange={(e) => setBio(e.target.value)} maxLength={1000} />
            </div>
            <div>
              <label className="label">Editorias de interesse</label>
              <div className="flex flex-wrap gap-2">
                {categories.filter((c) => c.slug !== 'ultimas').map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleSpecialty(c.slug)}
                    className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                      specialties.includes(c.slug)
                        ? 'bg-brand text-white'
                        : 'bg-ink-50 text-ink-700 hover:bg-ink-100'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
            {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Enviando…' : <>Enviar solicitação <ArrowRight size={16} /></>}
            </button>
          </form>

          <p className="mt-6 text-sm text-ink-500">
            Já tem conta? <Link to="/jornalista/entrar" className="font-semibold text-brand-600 hover:underline">Entrar</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export function WaitingApprovalPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4">
      <div className="w-full max-w-sm text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand-50">
          <CheckCircle2 className="text-brand" size={32} />
        </div>
        <h1 className="font-display text-2xl font-extrabold text-ink">Aguardando aprovação</h1>
        <p className="mt-3 text-ink-500">
          Seu cadastro foi recebido e está em análise pela redação. Você será
          notificado quando o acesso for liberado.
        </p>
        <Link to="/jornalista/entrar" className="btn-secondary mt-6">Voltar ao login</Link>
      </div>
    </div>
  );
}
