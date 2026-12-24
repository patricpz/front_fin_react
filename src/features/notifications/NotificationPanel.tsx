import { useState } from 'react'
import { useMarkAllRead, usePreferences } from '@/features/notifications/hooks'
import { NotificationList } from '@/features/notifications/NotificationList'

interface NotificationPanelProps {
  isOpen: boolean
  onClose: () => void
}

export function NotificationPanel({ isOpen, onClose }: NotificationPanelProps) {
  const { mutate: markAllRead } = useMarkAllRead()
  const { data: prefs } = usePreferences()
  const [showPrefs, setShowPrefs] = useState(false)

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col border-l border-border/70 bg-card shadow-elevated transition-transform duration-300 md:ml-auto md:h-full md:w-96 md:max-w-sm lg:w-96"
      role="dialog"
      aria-modal="true"
      aria-label="Painel de notificações"
    >
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-border/70 bg-card/95 px-4 py-3.5 backdrop-blur-md">
        <h2 className="text-lg font-bold tracking-tight text-foreground">Alertas</h2>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowPrefs(true)}
            className="cursor-pointer text-xs font-semibold text-primary hover:underline"
          >
            Preferências
          </button>
          <button
            type="button"
            onClick={() => markAllRead()}
            className="cursor-pointer text-xs font-semibold text-primary hover:underline"
          >
            Marcar todas
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="cursor-pointer rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-auto">
        <NotificationList />
      </div>

      {showPrefs && (
        <NotificationPreferencesDialog onClose={() => setShowPrefs(false)} prefs={prefs} />
      )}
    </div>
  )
}

interface NotificationPreferencesDialogProps {
  onClose: () => void
  prefs: ReturnType<typeof usePreferences>['data']
}

function NotificationPreferencesDialog({ onClose, prefs }: NotificationPreferencesDialogProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:justify-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl border border-border/60 bg-card p-5 shadow-elevated sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="mb-4 text-lg font-bold text-foreground">Preferências de Notificação</h3>
        {prefs ? (
          <div className="space-y-3 text-sm text-muted-foreground">
            <p>Canal in-app: <span className="font-medium text-foreground">{prefs.channel_in_app ? 'Ativado' : 'Desativado'}</span></p>
            <p>Push: <span className="font-medium text-foreground">{prefs.channel_push ? 'Ativado' : 'Desativado'}</span></p>
            <p>Sensibilidade: <span className="font-medium text-foreground">{prefs.sensitivity}</span></p>
            <p>Limite diário: <span className="font-medium text-foreground">{prefs.daily_limit} notificações</span></p>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Carregando preferências...</p>
        )}
        <button
          onClick={onClose}
          className="mt-5 h-11 w-full cursor-pointer rounded-xl bg-secondary font-semibold text-secondary-foreground transition-colors hover:bg-secondary/80"
        >
          Fechar
        </button>
      </div>
    </div>
  )
}
