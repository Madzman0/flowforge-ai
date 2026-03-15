import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  BarChart3,
  Command,
  Cog,
  FolderKanban,
  Layers3,
  PlayCircle,
  PlugZap,
  Search,
  Workflow,
} from 'lucide-react'
import { useDemo } from '../../context/DemoContext'

const MotionDiv = motion.div

const pageCommands = [
  {
    id: 'page-dashboard',
    group: 'Pages',
    kind: 'page',
    title: 'Go to Dashboard',
    subtitle: 'Overview of workflows, integrations, and live operations',
    keywords: 'dashboard home overview',
    route: '/',
    icon: Layers3,
  },
  {
    id: 'page-analytics',
    group: 'Pages',
    kind: 'page',
    title: 'Go to Analytics',
    subtitle: 'Review KPI cards, execution trends, and quality signals',
    keywords: 'analytics chart performance kpi metrics',
    route: '/analytics',
    icon: BarChart3,
  },
  {
    id: 'page-integrations',
    group: 'Pages',
    kind: 'page',
    title: 'View Integrations',
    subtitle: 'Inspect connected apps, sync health, and reconnect actions',
    keywords: 'integrations apps slack gmail notion stripe shopify sheets',
    route: '/integrations',
    icon: PlugZap,
  },
  {
    id: 'page-settings',
    group: 'Pages',
    kind: 'page',
    title: 'Open Settings',
    subtitle: 'Manage workspace controls, notifications, security, and API keys',
    keywords: 'settings security api preferences workspace',
    route: '/settings',
    icon: Cog,
  },
]

export default function CommandPalette({
  isOpen,
  onClose,
  onOpen,
  pathname,
  onRequestDashboardIntent,
}) {
  const { runWorkflowTest, workflows } = useDemo()
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef(null)

  useEffect(() => {
    function handleGlobalKeyDown(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (isOpen) {
          onClose()
        } else {
          onOpen()
        }
      }
    }

    window.addEventListener('keydown', handleGlobalKeyDown)
    return () => window.removeEventListener('keydown', handleGlobalKeyDown)
  }, [isOpen, onClose, onOpen])

  useEffect(() => {
    if (!isOpen) {
      return undefined
    }

    const resetId = window.setTimeout(() => {
      setQuery('')
      setActiveIndex(0)
      inputRef.current?.focus()
    }, 30)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      window.clearTimeout(resetId)
      document.body.style.overflow = previousOverflow
    }
  }, [isOpen])

  const workflowMatches = useMemo(() => {
    return workflows
      .slice()
      .sort((left, right) => left.lastRunMinutes - right.lastRunMinutes)
      .slice(0, 6)
  }, [workflows])

  const commands = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    const matchesQuery = (value) => normalizedQuery.length === 0 || value.toLowerCase().includes(normalizedQuery)

    const actions = [
      {
        id: 'action-create-workflow',
        group: 'Actions',
        kind: 'action',
        title: 'Create Workflow',
        subtitle: 'Start a new automation from a template or a blank flow',
        keywords: 'create workflow new automation builder template',
        actionType: 'createWorkflow',
        icon: FolderKanban,
      },
      {
        id: 'action-go-analytics',
        group: 'Actions',
        kind: 'action',
        title: 'Go to Analytics',
        subtitle: 'Jump to the analytics view and inspect KPI changes',
        keywords: 'analytics metrics chart kpi',
        actionType: 'navigate',
        route: '/analytics',
        icon: BarChart3,
      },
      {
        id: 'action-view-integrations',
        group: 'Actions',
        kind: 'action',
        title: 'View Integrations',
        subtitle: 'Open the connected apps workspace and review sync status',
        keywords: 'integrations apps sync workspace',
        actionType: 'navigate',
        route: '/integrations',
        icon: PlugZap,
      },
      {
        id: 'action-open-settings',
        group: 'Actions',
        kind: 'action',
        title: 'Open Settings',
        subtitle: 'Review workspace controls, notifications, and API keys',
        keywords: 'settings preferences security',
        actionType: 'navigate',
        route: '/settings',
        icon: Cog,
      },
      {
        id: `action-run-latest-${workflowMatches[0]?.id ?? 'workflow'}`,
        group: 'Actions',
        kind: 'action',
        title: workflowMatches[0] ? `Run Test Workflow: ${workflowMatches[0].name}` : 'Run Test Workflow',
        subtitle: workflowMatches[0]
          ? 'Start a simulated test run and open the workflow details view'
          : 'Start a simulated workflow test run',
        keywords: `run test workflow execute ${workflowMatches[0]?.name ?? ''}`,
        actionType: 'runWorkflow',
        workflowId: workflowMatches[0]?.id,
        icon: PlayCircle,
      },
    ].filter((item) => matchesQuery(`${item.title} ${item.subtitle} ${item.keywords}`))

    const pages = pageCommands.filter((item) =>
      matchesQuery(`${item.title} ${item.subtitle} ${item.keywords}`),
    )

    const matchedWorkflows = workflows
      .filter((workflow) =>
        matchesQuery(`${workflow.name} ${workflow.description} ${workflow.category} ${workflow.channel}`),
      )
      .slice(0, normalizedQuery.length > 0 ? 6 : 4)
      .map((workflow) => ({
        id: `workflow-${workflow.id}`,
        group: 'Workflows',
        kind: 'workflow',
        title: workflow.name,
        subtitle: `${workflow.category} workflow • ${workflow.status} • ${workflow.channel}`,
        workflowId: workflow.id,
        icon: Workflow,
      }))

    const runTestShortcuts = workflows
      .filter((workflow) =>
        normalizedQuery.length > 0 &&
        matchesQuery(`${workflow.name} ${workflow.category} run test execute`),
      )
      .slice(0, 3)
      .map((workflow) => ({
        id: `run-test-${workflow.id}`,
        group: 'Actions',
        kind: 'action',
        title: `Run Test Workflow: ${workflow.name}`,
        subtitle: `Simulate execution for the ${workflow.category.toLowerCase()} workflow`,
        workflowId: workflow.id,
        actionType: 'runWorkflow',
        icon: PlayCircle,
      }))

    return [...actions, ...runTestShortcuts, ...pages, ...matchedWorkflows]
  }, [query, workflowMatches, workflows])

  const groupedCommands = useMemo(() => {
    const groups = []
    const seen = new Map()

    commands.forEach((command, index) => {
      if (!seen.has(command.group)) {
        const group = { label: command.group, items: [] }
        seen.set(command.group, group)
        groups.push(group)
      }

      seen.get(command.group).items.push({ ...command, globalIndex: index })
    })

    return groups
  }, [commands])

  function navigate(route) {
    if (window.location.pathname !== route) {
      window.history.pushState({}, '', route)
      window.dispatchEvent(new Event('flowforge:navigate'))
    }
  }

  function executeCommand(command) {
    if (!command) {
      return
    }

    if (command.kind === 'page') {
      navigate(command.route)
      onClose()
      return
    }

    if (command.kind === 'workflow') {
      onRequestDashboardIntent({
        type: 'openWorkflow',
        route: '/automations',
        workflowId: command.workflowId,
      })
      onClose()
      return
    }

    if (command.actionType === 'navigate') {
      navigate(command.route)
      onClose()
      return
    }

    if (command.actionType === 'createWorkflow') {
      onRequestDashboardIntent({
        type: 'createWorkflow',
        route: '/automations',
      })
      onClose()
      return
    }

    if (command.actionType === 'runWorkflow' && command.workflowId) {
      runWorkflowTest(command.workflowId)
      onRequestDashboardIntent({
        type: 'openWorkflow',
        route: '/automations',
        workflowId: command.workflowId,
      })
      onClose()
    }
  }

  function handleListKeyDown(event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((current) => (commands.length === 0 ? 0 : (current + 1) % commands.length))
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((current) => (commands.length === 0 ? 0 : (current - 1 + commands.length) % commands.length))
    }

    if (event.key === 'Enter') {
      event.preventDefault()
      executeCommand(commands[activeIndex])
    }

    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
    }
  }

  return (
    <AnimatePresence>
      {isOpen ? (
        <>
          <MotionDiv
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-[90] bg-slate-950/44 backdrop-blur-sm"
            onClick={onClose}
          />

          <MotionDiv
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="fixed inset-x-4 top-6 z-[100] mx-auto max-w-3xl"
          >
            <div className="ff-panel overflow-hidden p-0">
              <div className="border-b border-slate-200 px-4 py-4 dark:border-slate-800 sm:px-5">
                <div className="ff-field h-12" onKeyDown={handleListKeyDown}>
                  <Search className="h-4 w-4 shrink-0 text-slate-400" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value)
                      setActiveIndex(0)
                    }}
                    placeholder="Search pages, workflows, and actions"
                  />
                  <span className="hidden rounded-md border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:inline-flex">
                    {pathname === '/settings' ? 'Settings' : 'Workspace'}
                  </span>
                </div>
              </div>

              <div className="max-h-[70vh] overflow-y-auto px-2 py-2">
                {commands.length === 0 ? (
                  <div className="px-4 py-12 text-center">
                    <Command className="mx-auto h-5 w-5 text-slate-400" />
                    <p className="mt-4 text-sm font-medium text-slate-950 dark:text-white">No matching commands</p>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                      Try searching for analytics, integrations, settings, or a workflow name.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {groupedCommands.map((group) => (
                      <section key={group.label}>
                        <p className="px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                          {group.label}
                        </p>
                        <div className="space-y-1">
                          {group.items.map((command) => {
                            const Icon = command.icon
                            const isActive = command.globalIndex === activeIndex
                            const actionLabel =
                              command.kind === 'page'
                                ? 'Go'
                                : command.kind === 'workflow'
                                  ? 'Open'
                                  : command.actionType === 'runWorkflow'
                                    ? 'Run'
                                    : 'Use'

                            return (
                              <button
                                key={command.id}
                                type="button"
                                onClick={() => executeCommand(command)}
                                onMouseEnter={() => setActiveIndex(command.globalIndex)}
                                className={`flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition ${
                                  isActive
                                    ? 'bg-slate-100 dark:bg-slate-900'
                                    : 'hover:bg-slate-50 dark:hover:bg-slate-950'
                                }`}
                              >
                                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                                  <Icon className="h-4 w-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-3">
                                    <p className="truncate text-sm font-medium text-slate-950 dark:text-white">
                                      {command.title}
                                    </p>
                                    <span className="shrink-0 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                      {actionLabel}
                                    </span>
                                  </div>
                                  <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">
                                    {command.subtitle}
                                  </p>
                                </div>
                              </button>
                            )
                          })}
                        </div>
                      </section>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:px-5">
                <div className="flex flex-wrap items-center gap-3">
                  <span>Use <kbd className="rounded border border-slate-200 px-1.5 py-0.5 dark:border-slate-800">↑</kbd> <kbd className="rounded border border-slate-200 px-1.5 py-0.5 dark:border-slate-800">↓</kbd> to move</span>
                  <span><kbd className="rounded border border-slate-200 px-1.5 py-0.5 dark:border-slate-800">Enter</kbd> to open</span>
                </div>
                <span><kbd className="rounded border border-slate-200 px-1.5 py-0.5 dark:border-slate-800">Esc</kbd> to close</span>
              </div>
            </div>
          </MotionDiv>
        </>
      ) : null}
    </AnimatePresence>
  )
}
