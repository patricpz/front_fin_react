import { Outlet } from 'react-router-dom'

import { BottomNav } from '@/components/layout/BottomNav'
import { LayoutSwitcher } from '@/components/layout/LayoutSwitcher'
import { useLayout } from '@/hooks/useLayout'
import { cn } from '@/lib/utils'
import { NotificationPanel } from '@/features/notifications/NotificationPanel'
import { useNotificationStore } from '@/store/notificationStore'

interface MobileLayoutProps {
  children?: React.ReactNode
}

export function MobileLayout({ children }: MobileLayoutProps) {
  const { isDesktop, mode } = useLayout()
  const isForcedMobileOnDesktop = isDesktop && mode === 'mobile'
  const isPanelOpen = useNotificationStore((state) => state.isPanelOpen)
  const closePanel = useNotificationStore((state) => state.closePanel)

  return (
    <div
      className={cn(
        'min-h-dvh bg-background',
        isForcedMobileOnDesktop &&
          'flex min-h-screen items-center justify-center bg-surface-subtle p-4',
      )}
    >
      <div
        className={cn(
          'relative min-h-dvh w-full bg-background pb-24',
          isForcedMobileOnDesktop &&
            'flex max-h-[92vh] min-h-[820px] max-w-sm flex-col overflow-hidden rounded-[36px] border-4 border-border shadow-elevated',
        )}
      >
        {/* Floating switcher for desktop preview */}
        {isDesktop && (
          <div className="sticky top-2 z-50 flex justify-center px-4 pt-2">
            <LayoutSwitcher className="shadow-md" />
          </div>
        )}

        <div className={cn(isForcedMobileOnDesktop && 'flex-1 overflow-y-auto')}>
          {children ?? <Outlet />}
        </div>

        <BottomNav />
      </div>

      <NotificationPanel
        isOpen={isPanelOpen}
        onClose={closePanel}
      />
    </div>
  )
}
