import { useEffect } from 'react'
import {
  Activity,
  ChartColumnBig,
  ChevronRight,
  CircleGauge,
  CreditCard,
  Layers3,
  PlugZap,
  Settings2,
  Sparkles,
  Workflow,
  X,
} from 'lucide-react'
import { useDemo } from '../../context/DemoContext'

const primaryNav = [
  { label: 'Overview', icon: CircleGauge, href: '/', match: (pathname) => pathname === '/' },
  { label: 'Automations', icon: Workflow, href: '/automations', match: (pathname) => pathname.startsWith('/automations') },
  { label: 'Analytics', icon: ChartColumnBig, href: '/analytics', match: (pathname) => pathname.startsWith('/analytics') },
  { label: 'Integrations', icon: PlugZap, href: '/integrations', match: (pathname) => pathname.startsWith('/integrations') || pathname.startsWith('/workspace') },
  { label: 'Activity', icon: Activity, href: '/activity', match: (pathname) => pathname.startsWith('/activity') },
]

const secondaryNav = [
  { label: 'Templates', icon: Layers3, href: '/templates', match: (pathname) => pathname.startsWith('/templates') },
]

const utilityNav = [
  { label: 'Settings', icon: Settings2, href: '/settings', match: (pathname) => pathname.startsWith('/settings') },
  { label: 'Billing', icon: CreditCard, href: '/billing', match: (pathname) => pathname.startsWith('/billing') },
]

function handleNavigate(event, href, onClose) {
  if (!href?.startsWith('/')) {
    event.preventDefault()
    return
  }

  if (window.location.pathname !== href) {
    event.preventDefault()
    window.history.pushState({}, '', href)
    window.dispatchEvent(new Event('flowforge:navigate'))
  }

  onClose?.()
}

function NavSection({ label, items, pathname, onClose }) {
  return (
    <div className="mt-6">
      <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <nav className="mt-2 space-y-1">
        {items.map((item) => {
          const Icon = item.icon
          const isActive = item.match ? item.match(pathname) : item.href === pathname

          return (
            <a
              key={item.label}
              href={item.href}
              onClick={(event) => handleNavigate(event, item.href, onClose)}
              className={`ff-nav-item ${isActive ? 'ff-nav-item-active' : ''}`}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                <Icon className="h-4 w-4" />
              </span>
              <span className="flex flex-1 items-center justify-between gap-2">
                <span className="text-sm font-medium">{item.label}</span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </span>
            </a>
          )
        })}
      </nav>
    </div>
  )
}

function SidebarContent({ onClose }) {
  const { currentPlan, planUsage, pushToast } = useDemo()
  const pathname = window.location.pathname

  return (
    <div className="flex h-full flex-col bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-slate-100">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-5 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="ff-avatar">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              FlowForge AI
            </p>
            <p className="mt-1 text-sm font-medium text-slate-950 dark:text-white">Automation Cloud</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="ff-button ff-button-secondary ff-icon-button lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-5">
        <div className="ff-subpanel p-4">
          <p className="text-sm font-medium text-slate-950 dark:text-white">Workspace status</p>
          <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">
            Production automations and integrations are operating normally.
          </p>
        </div>

        <NavSection label="Platform" items={primaryNav} pathname={pathname} onClose={onClose} />
        <NavSection label="Workspace" items={secondaryNav} pathname={pathname} onClose={onClose} />
        <NavSection label="Tools" items={utilityNav} pathname={pathname} onClose={onClose} />

        <div className="mt-6 ff-subpanel p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-slate-950 dark:text-white">Plan</p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{currentPlan.name} workspace</p>
            </div>
            <span className="ff-pill">
              {Math.round((planUsage.executions.ratio ?? 0) * 100)}% usage
            </span>
          </div>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
            {planUsage.workflows.value} workflows and {planUsage.integrations.value} connected apps are currently within plan scope.
          </p>
          <button
            type="button"
            onClick={() => {
              window.history.pushState({}, '', '/billing')
              window.dispatchEvent(new Event('flowforge:navigate'))
              pushToast({
                tone: 'info',
                title: 'Billing view opened',
                description: 'Compare plans, usage limits, and upgrade paths from the billing overview.',
              })
              onClose?.()
            }}
            className="ff-button ff-button-primary mt-4 w-full"
          >
            View billing
          </button>
        </div>
      </div>

      <div className="border-t border-slate-200 p-4 dark:border-slate-800">
        <button
          type="button"
          onClick={() => {
            pushToast({
              tone: 'info',
              title: 'Workspace summary',
              description: `FlowForge Studio is currently using the ${currentPlan.name} plan in demo mode.`,
            })
          }}
          className="ff-subpanel flex w-full items-center gap-3 px-3 py-3 text-left"
        >
          <div className="ff-avatar">FF</div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-950 dark:text-white">FlowForge Studio</p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">{currentPlan.name} workspace</p>
          </div>
        </button>
      </div>
    </div>
  )
}

export default function Sidebar({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen || window.innerWidth >= 1024) {
      return undefined
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [isOpen])

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-72 border-r border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950 lg:block">
        <SidebarContent onClose={onClose} />
      </aside>

      <div
        className={`fixed inset-0 z-40 bg-slate-950/40 transition-opacity lg:hidden ${
          isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[min(18rem,calc(100vw-1rem))] border-r border-slate-200 bg-slate-50 transition-transform dark:border-slate-800 dark:bg-slate-950 lg:hidden ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <SidebarContent onClose={onClose} />
      </aside>
    </>
  )
}
