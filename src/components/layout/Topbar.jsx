import { useEffect, useRef, useState } from 'react'
import { Bell, ChevronDown, Menu, MoonStar, Search, Sparkles, SunMedium } from 'lucide-react'
import NotificationCenter from '../notifications/NotificationCenter'
import { useTheme } from '../../context/ThemeContext'
import { useDemo } from '../../context/DemoContext'

export default function Topbar({
  onMenuToggle,
  badgeLabel = 'System healthy',
  title = 'Dashboard',
  description = 'Monitor automations, review workflow health, and keep FlowForge AI operations moving without friction.',
  searchPlaceholder = 'Search workflows, runs, agents, or logs',
  actionLabel = 'New workflow',
  highlights = [],
  onAction,
  onOpenCommandPalette,
  onOpenAssistant,
}) {
  const { isDark, toggleTheme } = useTheme()
  const { currentPlan, planUsage, pushToast } = useDemo()
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false)
  const notificationButtonRef = useRef(null)
  const notificationPanelRef = useRef(null)
  const profileButtonRef = useRef(null)
  const profilePanelRef = useRef(null)

  useEffect(() => {
    if (!isNotificationsOpen && !isProfileMenuOpen) {
      return undefined
    }

    function handlePointerDown(event) {
      const insideNotifications =
        notificationPanelRef.current?.contains(event.target) ||
        notificationButtonRef.current?.contains(event.target)
      const insideProfile =
        profilePanelRef.current?.contains(event.target) ||
        profileButtonRef.current?.contains(event.target)

      if (insideNotifications || insideProfile) {
        return
      }

      setIsNotificationsOpen(false)
      setIsProfileMenuOpen(false)
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsNotificationsOpen(false)
        setIsProfileMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isNotificationsOpen, isProfileMenuOpen])

  function handleOpenCommandPalette() {
    if (onOpenCommandPalette) {
      onOpenCommandPalette()
      return
    }

    pushToast({
      tone: 'info',
      title: 'Search shortcut ready',
      description: 'Open the command palette with Ctrl+K or Cmd+K.',
    })
  }

  function handlePrimaryAction() {
    if (onAction) {
      onAction()
      return
    }

    pushToast({
      tone: 'success',
      title: 'Action started',
      description: `${actionLabel} opened in demo mode.`,
    })
  }

  return (
    <header className="ff-panel px-4 py-4 sm:px-6">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <button
              type="button"
              onClick={onMenuToggle}
              className="ff-button ff-button-secondary ff-icon-button lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="min-w-0">
              <span className="ff-pill">{badgeLabel}</span>
              <h1 className="mt-3 max-w-3xl text-2xl font-semibold text-slate-950 dark:text-white sm:text-3xl">
                {title}
              </h1>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-400">
                {description}
              </p>

              {highlights.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {highlights.map((highlight) => (
                    <span key={highlight} className="ff-pill">
                      {highlight}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="ff-button ff-button-secondary"
              aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
            >
              {isDark ? <SunMedium className="h-4 w-4" /> : <MoonStar className="h-4 w-4" />}
              <span className="hidden sm:block">{isDark ? 'Light mode' : 'Dark mode'}</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={onOpenAssistant}
                className="ff-button ff-button-secondary"
                aria-label="Open AI assistant"
              >
                <Sparkles className="h-4 w-4" />
                <span className="hidden sm:block">Assistant</span>
              </button>
            </div>

            <div className="relative">
              <button
                ref={notificationButtonRef}
                type="button"
                onClick={() => setIsNotificationsOpen((open) => !open)}
                className="ff-button ff-button-secondary ff-icon-button relative"
                aria-label="Notifications"
                aria-expanded={isNotificationsOpen}
                aria-haspopup="dialog"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500" />
              </button>

              <NotificationCenter
                isOpen={isNotificationsOpen}
                panelRef={notificationPanelRef}
                onClose={() => setIsNotificationsOpen(false)}
              />
            </div>

            <div className="relative">
              <button
                ref={profileButtonRef}
                type="button"
                onClick={() => setIsProfileMenuOpen((open) => !open)}
                className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-950"
              >
                <div className="ff-avatar">NA</div>
                <div className="hidden min-w-0 sm:block">
                  <p className="truncate text-sm font-medium text-slate-950 dark:text-white">Nia Amani</p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">Operations Director</p>
                </div>
                <ChevronDown className="hidden h-4 w-4 text-slate-400 sm:block" />
              </button>

              {isProfileMenuOpen ? (
                <div
                  ref={profilePanelRef}
                  className="ff-panel absolute right-0 top-[calc(100%+0.75rem)] z-50 w-[260px] p-2"
                >
                  {[
                    {
                      label: 'Open profile',
                      description: 'Review personal settings and workspace access.',
                      action: () => {
                        window.history.pushState({}, '', '/settings')
                        window.dispatchEvent(new Event('flowforge:navigate'))
                        pushToast({
                          tone: 'info',
                          title: 'Opening settings',
                          description: 'Personal workspace controls are available on the settings page.',
                        })
                      },
                    },
                    {
                      label: isDark ? 'Switch to light mode' : 'Switch to dark mode',
                      description: 'Change the current workspace theme.',
                      action: () => toggleTheme(),
                    },
                    {
                      label: 'Sign out demo',
                      description: 'Simulate ending the current workspace session.',
                      action: () =>
                        pushToast({
                          tone: 'warning',
                          title: 'Demo session preserved',
                          description: 'Sign out is disabled in this frontend-only prototype.',
                        }),
                    },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        item.action()
                        setIsProfileMenuOpen(false)
                      }}
                      className="w-full rounded-xl px-3 py-3 text-left transition hover:bg-slate-50 dark:hover:bg-slate-950"
                    >
                      <p className="text-sm font-medium text-slate-950 dark:text-white">{item.label}</p>
                      <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                        {item.description}
                      </p>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_auto_auto] xl:items-center">
          <button
            type="button"
            onClick={handleOpenCommandPalette}
            className="ff-field h-11 cursor-text justify-between text-left"
            aria-label="Open command palette"
          >
            <span className="flex min-w-0 items-center gap-3">
              <Search className="h-4 w-4 shrink-0 text-slate-400" />
              <span className="truncate text-sm text-slate-500 dark:text-slate-400">{searchPlaceholder}</span>
            </span>
            <span className="hidden shrink-0 items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:inline-flex">
              <span>Ctrl</span>
              <span>K</span>
            </span>
          </button>

          <button type="button" onClick={handlePrimaryAction} className="ff-button ff-button-primary w-full md:w-auto">
            {actionLabel}
          </button>

          <div className="hidden items-center gap-6 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950 xl:flex">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Workspace
              </p>
              <p className="mt-1 text-sm font-medium text-slate-950 dark:text-white">FlowForge Studio</p>
            </div>
            <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Plan
              </p>
              <p className="mt-1 text-sm font-medium text-slate-950 dark:text-white">{currentPlan.name}</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {planUsage.executions.value.toLocaleString()} executions this month
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
