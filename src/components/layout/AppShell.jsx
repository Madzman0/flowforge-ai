import { useState } from 'react'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

export default function AppShell({
  children,
  topbar,
  onOpenCommandPalette,
  onOpenAssistant,
  contentClassName = 'mt-6 flex-1 space-y-6 sm:mt-8 sm:space-y-8',
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 dark:bg-slate-950 dark:text-slate-100">
      <div className="min-h-screen">
        <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

        <main className="lg:pl-72">
          <div className="mx-auto flex min-h-screen w-full max-w-[1440px] flex-col px-4 pb-8 pt-4 sm:px-6 lg:px-8 lg:pb-10 lg:pt-6">
            <Topbar
              onMenuToggle={() => setIsSidebarOpen(true)}
              onOpenCommandPalette={onOpenCommandPalette}
              onOpenAssistant={onOpenAssistant}
              {...topbar}
            />

            <div className={contentClassName}>{children}</div>
          </div>
        </main>
      </div>
    </div>
  )
}
