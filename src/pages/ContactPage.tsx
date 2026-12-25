import { useState } from 'react';
import { CheckCircle2, AlertCircle, Send } from 'lucide-react';
import { sendContactMessage } from '@/services/supabase';
import { CONTACT_CATEGORY_LABELS } from '@/utils/format';

const CATEGORIES = ['tip', 'correction', 'institutional', 'question', 'other'] as const;

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<string>('other');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const validate = () => {
    if (name.trim().length < 2) return 'Informe seu nome.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'E-mail inválido.';
    if (message.trim().length < 5) return 'A mensagem deve ter pelo menos 5 caracteres.';
    if (message.length > 5000) return 'A mensagem é muito longa.';
    return null;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) {
      setStatus('error');
      setErrorMsg(err);
      return;
    }
    setStatus('sending');
    setErrorMsg('');
    try {
      await sendContactMessage({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        category,
        message: message.trim(),
      });
      setStatus('success');
      setName('');
      setEmail('');
      setSubject('');
      setCategory('other');
      setMessage('');
    } catch (e) {
      setStatus('error');
      setErrorMsg(e instanceof Error ? e.message : 'Falha ao enviar a mensagem.');
    }
  };

  return (
    <div className="container-portal py-10">
      <header className="border-b border-ink-100 pb-6">
        <h1 className="font-display text-3xl font-extrabold text-ink">Contato</h1>
        <p className="mt-2 text-ink-500">
          Use o formulário abaixo para sugestões de pauta, correções, contato institucional ou dúvidas.
        </p>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label" htmlFor="name">Nome *</label>
            <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div>
            <label className="label" htmlFor="email">E-mail *</label>
            <input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="label" htmlFor="category">Categoria</label>
            <select id="category" className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{CONTACT_CATEGORY_LABELS[c]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="subject">Assunto</label>
            <input id="subject" className="input" value={subject} onChange={(e) => setSubject(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="message">Mensagem *</label>
            <textarea id="message" className="input min-h-32 resize-y" value={message} onChange={(e) => setMessage(e.target.value)} required maxLength={5000} />
            <p className="mt-1 text-xs text-ink-400">{message.length}/5000</p>
          </div>

          <button type="submit" disabled={status === 'sending'} className="btn-primary">
            {status === 'sending' ? 'Enviando…' : (<><Send size={16} /> Enviar mensagem</>)}
          </button>

          {status === 'success' && (
            <div className="flex items-center gap-2 rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700">
              <CheckCircle2 size={18} /> Mensagem recebida. Entraremos em contato se necessário.
            </div>
          )}
          {status === 'error' && (
            <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle size={18} /> {errorMsg}
            </div>
          )}
        </form>

        <aside className="space-y-6">
          <div className="rounded-lg border border-ink-100 bg-ink-50 p-5">
            <h3 className="font-display text-base font-bold text-ink">Categorias de contato</h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-600">
              {CATEGORIES.map((c) => (
                <li key={c}>
                  <span className="font-medium text-ink-700">{CONTACT_CATEGORY_LABELS[c]}.</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg border border-ink-100 p-5">
            <h3 className="font-display text-base font-bold text-ink">Proteção de dados</h3>
            <p className="mt-2 text-sm text-ink-600">
              Sua mensagem é armazenada de forma segura e acessível apenas à
              equipe editorial autorizada. Não compartilhamos seus dados com
              terceiros.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
