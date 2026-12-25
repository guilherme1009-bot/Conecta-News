import { Play } from 'lucide-react';

export function VideosPage() {
  return (
    <div className="container-portal py-10">
      <header className="border-b border-ink-100 pb-6">
        <h1 className="font-display text-3xl font-extrabold text-ink">Vídeos</h1>
        <p className="mt-2 text-ink-500">Conteúdo audiovisual do Conecta News.</p>
      </header>

      <div className="mt-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="group rounded-lg border border-ink-100 bg-white p-4">
              <div className="mb-3 flex aspect-video items-center justify-center rounded-md bg-ink-100">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand/90 text-white">
                  <Play size={18} fill="white" />
                </div>
              </div>
              <p className="text-sm font-semibold text-ink-400">Conteúdo audiovisual</p>
              <p className="mt-1 text-xs text-ink-300">Funcionalidade em preparação</p>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-lg border border-dashed border-ink-200 bg-ink-50 p-6 text-center">
          <p className="text-sm text-ink-500">
            A área de vídeos será ativada quando o provedor de hospedagem de vídeo estiver
            configurado. A arquitetura já está preparada para receber a integração sem
            necessidade de reescrever a homepage.
          </p>
        </div>
      </div>
    </div>
  );
}
