export function formatPtBrDate(dateStr: string | null): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

export function formatPtBrDateTime(dateStr: string | null): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatPtBrTime(dateStr: string | null): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

export function relativeTime(dateStr: string | null): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const now = Date.now();
  const diff = now - d.getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return 'agora';
  if (mins < 60) return `há ${mins} min`;
  if (hours < 24) return `há ${hours} h`;
  if (days < 7) return `há ${days} d`;
  return formatPtBrDate(dateStr);
}

export function todayPtBrLong(): string {
  const d = new Date();
  const weekday = d.toLocaleDateString('pt-BR', { weekday: 'long' });
  const rest = d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)}, ${rest}`;
}

export function readingTime(body: string): string {
  const words = body.trim().split(/\s+/).length;
  const minutes = Math.max(1, Math.ceil(words / 220));
  return `${minutes} min de leitura`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return text.slice(0, max).trimEnd() + '…';
}

export const ARTICLE_STATUS_LABELS: Record<string, string> = {
  draft: 'Rascunho',
  in_review: 'Em revisão',
  changes_requested: 'Alterações solicitadas',
  approved: 'Aprovado',
  scheduled: 'Agendado',
  published: 'Publicado',
  unpublished: 'Retirado do ar',
  rejected: 'Recusado',
};

export const APPROVAL_STATUS_LABELS: Record<string, string> = {
  pending: 'Pendente',
  approved: 'Aprovado',
  rejected: 'Recusado',
  suspended: 'Suspenso',
};

export const ROLE_LABELS: Record<string, string> = {
  journalist: 'Jornalista',
  editor: 'Editor',
  chief_editor: 'Editor-chefe',
  admin: 'Administrador',
};

export const CONTACT_CATEGORY_LABELS: Record<string, string> = {
  tip: 'Sugestão de pauta',
  correction: 'Correção de informação',
  institutional: 'Contato institucional',
  question: 'Dúvida geral',
  other: 'Outros',
};

export const PITCH_STATUS_LABELS: Record<string, string> = {
  planned: 'Planejada',
  investigating: 'Em apuração',
  producing: 'Em produção',
  done: 'Concluída',
  cancelled: 'Cancelada',
};

export const PITCH_PRIORITY_LABELS: Record<string, string> = {
  low: 'Baixa',
  normal: 'Normal',
  high: 'Alta',
  urgent: 'Urgente',
};
