import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  Bot,
  ChartColumnBig,
  CircleGauge,
  CreditCard,
  Lightbulb,
  PanelRightClose,
  Settings2,
  Sparkles,
  Users,
  Workflow,
} from 'lucide-react'
import { useDemo } from '../../context/DemoContext'
import { workflowTemplates } from '../../data/mockData'

const MotionDiv = motion.div
const MotionAside = motion.aside

function buildAssistantContext(pathname, demo) {
  const pausedWorkflow =
    demo.workflows.find((workflow) => workflow.status === 'Paused') ??
    demo.workflows.find((workflow) => workflow.status === 'Draft') ??
    demo.workflows[0]
  const supportTemplate =
    workflowTemplates.find((template) => template.category === 'Support') ?? workflowTemplates[0]
  const revenueTemplate =
    workflowTemplates.find((template) => template.category === 'Revenue') ?? workflowTemplates[1] ?? workflowTemplates[0]
  const analyticsSummary = demo.derivedStats
    .slice(0, 2)
    .map((stat) => `${stat.label}: ${stat.value}`)
    .join(' · ')
  const teamSize = demo.teamMembers.length
  const invitedCount = demo.teamMembers.filter((member) => member.status === 'Invited').length

  const common = {
    pausedWorkflow,
    supportTemplate,
    revenueTemplate,
    analyticsSummary,
    teamSize,
    invitedCount,
  }

  if (pathname.startsWith('/analytics')) {
    return {
      ...common,
      title: 'Analytics guidance',
      description: 'I can explain the current metrics, surface likely bottlenecks, and point you to the workflow creating the most operational drag.',
      prompts: [
        { id: 'explain-analytics', label: 'Explain the current analytics view' },
        { id: 'recommend-optimization', label: 'Recommend the next optimization' },
        { id: 'review-workflow', label: 'Open the workflow that needs attention' },
      ],
    }
  }

  if (pathname.startsWith('/settings')) {
    return {
      ...common,
      title: 'Workspace operations guidance',
      description: 'I can summarize collaboration setup, suggest team access patterns, and point out the most relevant workspace controls.',
      prompts: [
        { id: 'summarize-access', label: 'Summarize current workspace access' },
        { id: 'suggest-collaboration', label: 'Recommend a collaboration setup' },
        { id: 'recommend-governance', label: 'Recommend a governance upgrade' },
      ],
    }
  }

  if (pathname.startsWith('/billing')) {
    return {
      ...common,
      title: 'Billing guidance',
      description: 'I can explain current usage, compare plans, and call out the most realistic upgrade path for this workspace.',
      prompts: [
        { id: 'explain-usage', label: 'Explain current usage' },
        { id: 'recommend-plan', label: 'Recommend the right plan' },
        { id: 'suggest-template', label: 'Suggest a workflow worth adding next' },
      ],
    }
  }

  return {
    ...common,
    title: 'Workspace assistant',
    description: 'I can suggest workflow templates, explain performance signals, and recommend the next action based on what is happening in the workspace.',
    prompts: [
      { id: 'suggest-template', label: 'Suggest a template to start from' },
      { id: 'explain-analytics', label: 'Explain the current platform snapshot' },
      { id: 'recommend-optimization', label: 'Recommend the next optimization' },
    ],
  }
}

function buildAssistantReply(promptId, context, demo) {
  if (promptId === 'suggest-template') {
    const template = context.supportTemplate
    return {
      title: `Start with ${template.title}`,
      body: `This workspace already has ${demo.filteredIntegrations.length} connected apps in scope, so a ${template.category.toLowerCase()} workflow is the fastest believable win.`,
      bullets: [
        `Trigger: ${template.triggerType}`,
        `Action: ${template.actionType}`,
        `Use case: ${template.useCaseTag}`,
      ],
      action: {
        label: 'Open template gallery',
        run: () => demo.onNavigate?.('/templates'),
      },
    }
  }

  if (promptId === 'explain-analytics') {
    return {
      title: 'Here is the current analytics story',
      body: `The current workspace snapshot reads ${context.analyticsSummary}. The strongest signal is that the team has ${demo.filteredWorkflows.length} workflows in scope across ${demo.filteredIntegrations.length} active app connections.`,
      bullets: [
        `${demo.analyticsRange === '30d' ? '30-day' : demo.analyticsRange === 'realtime' ? 'Realtime' : '7-day'} view is active`,
        `${demo.workflowFilters.status === 'All' ? 'All workflow statuses' : demo.workflowFilters.status} are currently included`,
        `${demo.workflowFilters.integrationGroup === 'All' ? 'All integration groups' : demo.workflowFilters.integrationGroup} are part of the current filter set`,
      ],
      action: {
        label: 'Open analytics',
        run: () => demo.onNavigate?.('/analytics'),
      },
    }
  }

  if (promptId === 'recommend-optimization') {
    const workflow = context.pausedWorkflow
    return {
      title: `Focus on ${workflow.name}`,
      body: `${workflow.name} is the clearest operational leverage point because it is ${workflow.status.toLowerCase()} and already touches ${workflow.channel}. Cleaning that up improves both team confidence and the demo narrative.`,
      bullets: [
        `Owner: ${workflow.owner}`,
        `Current status: ${workflow.status}`,
        `Estimated runtime: ${workflow.estimatedExecutionTime}`,
      ],
      action: {
        label: 'Open workflow',
        run: () =>
          demo.onRequestDashboardIntent?.({
            type: 'openWorkflow',
            workflowId: workflow.id,
            route: '/automations',
          }),
      },
    }
  }

  if (promptId === 'review-workflow') {
    const workflow = context.pausedWorkflow
    return {
      title: `Review ${workflow.name}`,
      body: `I would open ${workflow.name} next. It gives you the strongest product story because it combines workflow logic, team ownership, and run history in one place.`,
      bullets: [
        `Owner: ${workflow.owner}`,
        `Collaborators: ${workflow.collaborators?.join(', ') || 'No collaborators yet'}`,
        `Last run: ${workflow.lastRun}`,
      ],
      action: {
        label: 'Inspect workflow',
        run: () =>
          demo.onRequestDashboardIntent?.({
            type: 'openWorkflow',
            workflowId: workflow.id,
            route: '/automations',
          }),
      },
    }
  }

  if (promptId === 'summarize-access') {
    return {
      title: 'Current workspace access',
      body: `FlowForge Studio has ${context.teamSize} members in the workspace, including ${context.invitedCount} invited collaborators waiting to accept access.`,
      bullets: [
        `${demo.teamMembers.filter((member) => member.role === 'Admin').length} Admins`,
        `${demo.teamMembers.filter((member) => member.role === 'Builder').length} Builders`,
        `${demo.teamMembers.filter((member) => member.role === 'Analyst').length} Analysts`,
      ],
      action: {
        label: 'Open settings',
        run: () => demo.onNavigate?.('/settings'),
      },
    }
  }

  if (promptId === 'suggest-collaboration') {
    return {
      title: 'Recommended collaboration setup',
      body: 'Keep workflow ownership with Builders, use Analysts for monitoring and run review, and reserve Admin access for workspace policy and billing changes.',
      bullets: [
        'Assign one clear owner per workflow',
        'Use 1-2 collaborators for coverage across operations and analysis',
        'Keep invites visible so the workspace looks active but controlled',
      ],
      action: {
        label: 'Manage team',
        run: () => demo.onNavigate?.('/settings'),
      },
    }
  }

  if (promptId === 'recommend-governance') {
    return {
      title: 'Governance recommendation',
      body: demo.currentPlan.id === 'enterprise'
        ? 'Enterprise governance is already active, so the strongest next move is tightening team access and keeping collaboration roles explicit.'
        : `The current ${demo.currentPlan.name} plan is credible for a smaller team, but Enterprise better supports the security and audit expectations implied by this workspace.`,
      bullets: [
        `Current plan: ${demo.currentPlan.name}`,
        `Seats in use: ${demo.planUsage.seats.value}`,
        `Monthly executions: ${demo.planUsage.executions.value.toLocaleString()}`,
      ],
      action: {
        label: 'Review billing',
        run: () => demo.onNavigate?.('/billing'),
      },
    }
  }

  if (promptId === 'explain-usage') {
    return {
      title: `Usage on ${demo.currentPlan.name}`,
      body: `This workspace is using ${demo.planUsage.executions.value.toLocaleString()} monthly executions, ${demo.planUsage.workflows.value} workflow drafts, and ${demo.planUsage.integrations.value} connected apps.`,
      bullets: [
        `Workflow limit: ${demo.planUsage.workflows.limitLabel}`,
        `Integration limit: ${demo.planUsage.integrations.limitLabel}`,
        `Seat allowance: ${demo.planUsage.seats.limitLabel}`,
      ],
      action: {
        label: 'Open billing',
        run: () => demo.onNavigate?.('/billing'),
      },
    }
  }

  if (promptId === 'recommend-plan') {
    const recommendedPlan =
      demo.planUsage.executions.value > 120000 || demo.teamMembers.length > 15 ? 'Enterprise' : 'Pro'
    return {
      title: `${recommendedPlan} is the best fit`,
      body:
        recommendedPlan === 'Enterprise'
          ? 'The workspace already signals multi-team automation, collaboration, and governance needs. Enterprise is the most believable fit for that operating model.'
          : 'Pro is the most balanced fit here because it supports a growing automation team without making the demo feel over-provisioned.',
      bullets: [
        `Current plan: ${demo.currentPlan.name}`,
        `Team members: ${demo.teamMembers.length}`,
        `Connected apps: ${demo.planUsage.integrations.value}`,
      ],
      action: {
        label: 'Compare plans',
        run: () => demo.onNavigate?.('/billing'),
      },
    }
  }

  return {
    title: 'Assistant insight ready',
    body: 'I can suggest templates, explain metrics, and recommend the next product-quality action based on the current workspace state.',
    bullets: [],
  }
}

function MessageCard({ message }) {
  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[88%] rounded-2xl border border-slate-300 bg-slate-900 px-4 py-3 text-sm text-white dark:border-slate-700 dark:bg-slate-100 dark:text-slate-950">
          {message.text}
        </div>
      </div>
    )
  }

  return (
    <div className="ff-subpanel p-4">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
          <Bot className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-slate-950 dark:text-white">{message.title}</p>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">{message.body}</p>
          {message.bullets?.length ? (
            <div className="mt-3 space-y-2">
              {message.bullets.map((bullet) => (
                <div key={bullet} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                  <span className="mt-[0.45rem] h-1.5 w-1.5 rounded-full bg-slate-400" />
                  <span>{bullet}</span>
                </div>
              ))}
            </div>
          ) : null}
          {message.action ? (
            <button type="button" onClick={message.action.run} className="ff-button ff-button-secondary mt-4">
              {message.action.label}
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export default function AIAssistantPanel({
  isOpen,
  onClose,
  pathname,
  onNavigate,
  onRequestDashboardIntent,
}) {
  const {
    analyticsRange,
    currentPlan,
    derivedStats,
    filteredIntegrations,
    filteredWorkflows,
    planUsage,
    recentActivity,
    teamMembers,
    workflowFilters,
    workflows,
  } = useDemo()
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 640)
  const context = useMemo(
    () =>
      buildAssistantContext(pathname, {
        analyticsRange,
        currentPlan,
        derivedStats,
        filteredIntegrations,
        filteredWorkflows,
        planUsage,
        recentActivity,
        teamMembers,
        workflowFilters,
        workflows,
      }),
    [
      analyticsRange,
      currentPlan,
      derivedStats,
      filteredIntegrations,
      filteredWorkflows,
      pathname,
      planUsage,
      recentActivity,
      teamMembers,
      workflowFilters,
      workflows,
    ],
  )
  const [messages, setMessages] = useState([])
  const introMessage = useMemo(
    () => ({
      role: 'assistant',
      title: context.title,
      body: context.description,
      bullets: [
        `${filteredWorkflows.length} workflows currently in scope`,
        `${filteredIntegrations.length} connected apps visible in the current view`,
        `${currentPlan.name} plan active for FlowForge Studio`,
      ],
    }),
    [context.description, context.title, currentPlan.name, filteredIntegrations.length, filteredWorkflows.length],
  )

  useEffect(() => {
    if (!isOpen) {
      return undefined
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  useEffect(() => {
    function handleResize() {
      setIsMobile(window.innerWidth < 640)
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    if (!isOpen) {
      return
    }

    const frameId = window.requestAnimationFrame(() => {
      setMessages([introMessage])
    })

    return () => window.cancelAnimationFrame(frameId)
  }, [introMessage, isOpen])

  function handlePrompt(prompt) {
    const reply = buildAssistantReply(prompt.id, context, {
      analyticsRange,
      currentPlan,
      currentPlanName: currentPlan.name,
      filteredIntegrations,
      filteredWorkflows,
      onNavigate,
      onRequestDashboardIntent,
      planUsage,
      teamMembers,
      workflowFilters,
      workflows,
      derivedStats,
    })

    setMessages((current) => [...current, { role: 'user', text: prompt.label }, { role: 'assistant', ...reply }])
  }

  const helperCards = [
    {
      icon: Workflow,
      title: 'Template help',
      detail: `${context.supportTemplate.title} and ${context.revenueTemplate.title} are the strongest template starting points.`,
    },
    {
      icon: ChartColumnBig,
      title: 'Analytics help',
      detail: context.analyticsSummary,
    },
    {
      icon: currentPlan.id === 'enterprise' ? CreditCard : Settings2,
      title: 'Operational advice',
      detail: currentPlan.upgradePrompt,
    },
  ]

  return (
    <AnimatePresence>
      {isOpen ? (
        <MotionDiv
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[98] bg-slate-950/52"
          onClick={onClose}
        >
          <div className={`flex h-full ${isMobile ? 'items-end' : 'justify-end'}`}>
            <MotionAside
              role="dialog"
              aria-modal="true"
              aria-label="AI assistant"
              initial={isMobile ? { y: '100%' } : { x: '100%' }}
              animate={isMobile ? { y: 0 } : { x: 0 }}
              exit={isMobile ? { y: '100%' } : { x: '100%' }}
              transition={{ duration: 0.2 }}
              onClick={(event) => event.stopPropagation()}
              className={`flex w-full flex-col overflow-hidden bg-slate-50 dark:bg-slate-950 ${
                isMobile
                  ? 'max-h-[94vh] rounded-t-2xl border-t border-slate-200 dark:border-slate-800'
                  : 'h-full border-l border-slate-200 dark:border-slate-800 sm:max-w-[520px]'
              }`}
            >
              <div className="border-b border-slate-200 px-4 py-4 dark:border-slate-800 sm:px-5">
                {isMobile ? (
                  <div className="mb-4 flex justify-center">
                    <span className="h-1.5 w-14 rounded-full bg-slate-300 dark:bg-slate-700" />
                  </div>
                ) : null}

                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="ff-pill">
                        <Sparkles className="h-3.5 w-3.5" />
                        Context-aware assistant
                      </span>
                      <span className="ff-pill">
                        <CircleGauge className="h-3.5 w-3.5" />
                        {pathname.startsWith('/settings') ? 'Settings context' : pathname.startsWith('/billing') ? 'Billing context' : pathname.startsWith('/analytics') ? 'Analytics context' : 'Workspace context'}
                      </span>
                    </div>
                    <h2 className="mt-3 text-2xl font-semibold text-slate-950 dark:text-white">FlowForge AI Assistant</h2>
                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                      Product-quality guidance based on the current workspace view, workflow state, and operating metrics.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    className="ff-button ff-button-secondary ff-icon-button"
                    aria-label="Close assistant"
                  >
                    <PanelRightClose className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-5">
                <div className="grid gap-3 sm:grid-cols-3">
                  {helperCards.map((card) => {
                    const Icon = card.icon
                    return (
                      <div key={card.title} className="ff-subpanel p-4">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                          <Icon className="h-4 w-4" />
                        </div>
                        <p className="mt-3 text-sm font-medium text-slate-950 dark:text-white">{card.title}</p>
                        <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">{card.detail}</p>
                      </div>
                    )
                  })}
                </div>

                <div className="mt-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                    Suggested prompts
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {context.prompts.map((prompt) => (
                      <button
                        key={prompt.id}
                        type="button"
                        onClick={() => handlePrompt(prompt)}
                        className="ff-button ff-button-secondary"
                      >
                        <Lightbulb className="h-4 w-4" />
                        {prompt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  {messages.map((message, index) => (
                    <MessageCard key={`${message.role}-${index}`} message={message} />
                  ))}
                </div>

                <div className="ff-subpanel mt-5 p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                      <Users className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-950 dark:text-white">Assistant note</p>
                      <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                        Responses are mocked, but they use the current workspace state, plan, team roster, and workflow data so the assistant feels believable in the demo.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </MotionAside>
          </div>
        </MotionDiv>
      ) : null}
    </AnimatePresence>
  )
}
