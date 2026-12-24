import { Outlet } from 'react-router-dom'

import { Sidebar } from '@/components/layout/Sidebar'
import { WebHeader } from '@/components/layout/WebHeader'
import { NotificationPanel } from '@/features/notifications/NotificationPanel'
import { useNotificationStore } from '@/store/notificationStore'

interface WebLayoutProps {
  children?: React.ReactNode
}

export function WebLayout({ children }: WebLayoutProps) {
  const isPanelOpen = useNotificationStore((state) => state.isPanelOpen)
  const closePanel = useNotificationStore((state) => state.closePanel)

  return (
    <div className="flex min-h-screen bg-background">
      {/* Fixed Desktop Sidebar */}
      <Sidebar className="fixed inset-y-0 left-0 z-40 hidden md:flex" />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col md:pl-64">
        <WebHeader />
        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
          <div className="mx-auto w-full max-w-7xl">
            {children ?? <Outlet />}
          </div>
        </main>
      </div>

      <NotificationPanel
        isOpen={isPanelOpen}
        onClose={closePanel}
      />
    </div>
  )
}
