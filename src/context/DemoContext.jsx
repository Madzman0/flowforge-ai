/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import {
  automationBuilderFlow,
  integrations as baseIntegrations,
  performanceData as basePerformanceData,
  recentActivity as baseRecentActivity,
  stats as baseStats,
  subscriptionPlans,
  subscriptionSeed,
  teamMembers as baseTeamMembers,
  workflowDetails as baseWorkflowDetails,
  workflows as baseWorkflows,
} from '../data/mockData'

const STORAGE_KEY = 'flowforge-ai-demo-state-v1'
const DemoContext = createContext(undefined)

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

function nowTimeLabel(value = Date.now()) {
  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value))
}

function nowTimestampLabel(value = Date.now()) {
  return `Today at ${nowTimeLabel(value)}`
}

function parseMetricNumber(value) {
  if (typeof value === 'number') {
    return value
  }

  const parsed = Number.parseFloat(String(value).replace(/,/g, '').replace(/[^\d.]/g, ''))
  return Number.isFinite(parsed) ? parsed : 0
}

function createHistoryId() {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `run-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function normalizeIntegrationGroupLabel(value) {
  if (!value) {
    return null
  }

  const lookup = String(value).toLowerCase()

  if (lookup.includes('gmail') || lookup.includes('slack') || lookup.includes('email') || lookup.includes('collaboration')) {
    return 'Communication'
  }

  if (
    lookup.includes('salesforce') ||
    lookup.includes('hubspot') ||
    lookup.includes('crm') ||
    lookup.includes('lead') ||
    lookup.includes('revenue')
  ) {
    return 'CRM'
  }

  if (lookup.includes('zendesk') || lookup.includes('support')) {
    return 'Support'
  }

  if (
    lookup.includes('stripe') ||
    lookup.includes('netsuite') ||
    lookup.includes('billing') ||
    lookup.includes('finance') ||
    lookup.includes('payment')
  ) {
    return 'Finance'
  }

  if (lookup.includes('shopify') || lookup.includes('commerce') || lookup.includes('storefront') || lookup.includes('order')) {
    return 'Commerce'
  }

  if (lookup.includes('notion') || lookup.includes('knowledge') || lookup.includes('docs')) {
    return 'Knowledge'
  }

  if (lookup.includes('google sheets') || lookup.includes('spreadsheet') || lookup.includes('report')) {
    return 'Reporting'
  }

  return null
}

function extractWorkflowApps(workflow) {
  return String(workflow.channel ?? '')
    .split('+')
    .map((value) => value.trim())
    .filter(Boolean)
}

function filterIntegrationsByGroup(integrations, integrationGroup) {
  if (integrationGroup === 'All') {
    return integrations
  }

  return integrations.filter(
    (integration) =>
      normalizeIntegrationGroupLabel(integration.group) === integrationGroup ||
      normalizeIntegrationGroupLabel(integration.name) === integrationGroup ||
      normalizeIntegrationGroupLabel(integration.category) === integrationGroup,
  )
}

function applyWorkflowFilters(workflows, filters) {
  return workflows.filter((workflow) => {
    const matchesStatus = filters.status === 'All' || workflow.status === filters.status
    const matchesCategory = filters.category === 'All' || workflow.category === filters.category
    const matchesIntegrationGroup =
      filters.integrationGroup === 'All' ||
      extractWorkflowApps(workflow).some((app) => normalizeIntegrationGroupLabel(app) === filters.integrationGroup)

    return matchesStatus && matchesCategory && matchesIntegrationGroup
  })
}

function getWorkflowCategories(workflows) {
  return ['All', ...new Set(workflows.map((workflow) => workflow.category).filter(Boolean))]
}

function getIntegrationGroups(integrations) {
  const groups = new Set()

  integrations.forEach((integration) => {
    const group =
      normalizeIntegrationGroupLabel(integration.group) ??
      normalizeIntegrationGroupLabel(integration.name) ??
      normalizeIntegrationGroupLabel(integration.category)

    if (group) {
      groups.add(group)
    }
  })

  return ['All', ...Array.from(groups).sort((left, right) => left.localeCompare(right))]
}

function getIntegrationHealthMetrics(integrations) {
  if (integrations.length === 0) {
    return {
      connectedCount: 0,
      syncingCount: 0,
      reconnectCount: 0,
      disconnectedCount: 0,
      availabilityScore: 0.84,
    }
  }

  const connectedCount = integrations.filter((integration) => integration.status === 'Connected').length
  const syncingCount = integrations.filter((integration) => integration.status === 'Syncing').length
  const reconnectCount = integrations.filter((integration) => integration.status === 'Reconnect Required').length
  const disconnectedCount = integrations.filter((integration) => integration.status === 'Disconnected').length
  const availabilityScore = Math.max(
    0.56,
    Math.min(
      1.02,
      (connectedCount + syncingCount * 0.78 + reconnectCount * 0.45) / integrations.length - disconnectedCount * 0.03,
    ),
  )

  return {
    connectedCount,
    syncingCount,
    reconnectCount,
    disconnectedCount,
    availabilityScore,
  }
}

function createSlug(value) {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function inferWorkflowCategory(triggerType, actionType) {
  const lookup = `${triggerType} ${actionType}`.toLowerCase()

  if (lookup.includes('support') || lookup.includes('ticket') || lookup.includes('customer')) {
    return 'Support'
  }

  if (lookup.includes('crm') || lookup.includes('sales') || lookup.includes('lead') || lookup.includes('revenue')) {
    return 'Revenue'
  }

  if (lookup.includes('invoice') || lookup.includes('finance') || lookup.includes('billing') || lookup.includes('payment')) {
    return 'Finance'
  }

  return 'Operations'
}

function inferWorkflowApps(triggerType, actionType) {
  const lookup = `${triggerType} ${actionType}`.toLowerCase()
  const appMatchers = [
    ['Slack', ['slack']],
    ['Gmail', ['gmail', 'email']],
    ['Salesforce', ['salesforce', 'crm']],
    ['Zendesk', ['zendesk', 'support']],
    ['HubSpot', ['hubspot']],
    ['Stripe', ['stripe', 'billing', 'payment']],
    ['Google Sheets', ['google sheets', 'sheet', 'spreadsheet', 'export']],
    ['Notion', ['notion', 'knowledge']],
    ['Shopify', ['shopify', 'order', 'commerce']],
    ['NetSuite', ['netsuite', 'erp', 'invoice', 'finance']],
  ]

  const matchedApps = appMatchers
    .filter(([, keywords]) => keywords.some((keyword) => lookup.includes(keyword)))
    .map(([app]) => app)

  return matchedApps.length > 0 ? matchedApps : ['FlowForge AI', 'Slack']
}

function estimateWorkflowRuntime(actionType) {
  const lookup = actionType.toLowerCase()

  if (lookup.includes('export') || lookup.includes('report')) {
    return '4.8s'
  }

  if (lookup.includes('crm') || lookup.includes('task')) {
    return '2.9s'
  }

  if (lookup.includes('email') || lookup.includes('message')) {
    return '2.2s'
  }

  return '3.1s'
}

function getDefaultDashboardFilters() {
  return {
    status: 'All',
    category: 'All',
    integrationGroup: 'All',
  }
}

function getPlanById(planId) {
  return subscriptionPlans.find((plan) => plan.id === planId) ?? subscriptionPlans[1]
}

function formatLimitLabel(limit) {
  return limit === null ? 'Custom' : `${limit.toLocaleString()}`
}

function derivePlanUsage(plan, workflows, integrations, subscriptionUsage) {
  const connectedIntegrations = integrations.filter((integration) => integration.status !== 'Disconnected').length

  return {
    workflows: {
      label: 'Workflow drafts',
      value: workflows.length,
      limit: plan.workflowLimit,
      limitLabel: formatLimitLabel(plan.workflowLimit),
      ratio: plan.workflowLimit ? Math.min(1, workflows.length / plan.workflowLimit) : 0.42,
    },
    integrations: {
      label: 'Connected apps',
      value: connectedIntegrations,
      limit: plan.integrationLimit,
      limitLabel: formatLimitLabel(plan.integrationLimit),
      ratio: plan.integrationLimit ? Math.min(1, connectedIntegrations / plan.integrationLimit) : 0.38,
    },
    seats: {
      label: 'Workspace seats',
      value: subscriptionUsage.seatsUsed,
      limit: plan.seatLimit,
      limitLabel: formatLimitLabel(plan.seatLimit),
      ratio: plan.seatLimit ? Math.min(1, subscriptionUsage.seatsUsed / plan.seatLimit) : 0.35,
    },
    executions: {
      label: 'Monthly executions',
      value: subscriptionUsage.monthlyExecutions,
      limit: plan.monthlyExecutionLimit,
      limitLabel: formatLimitLabel(plan.monthlyExecutionLimit),
      ratio: plan.monthlyExecutionLimit
        ? Math.min(1, subscriptionUsage.monthlyExecutions / plan.monthlyExecutionLimit)
        : 0.3,
    },
    storageUsedGb: subscriptionUsage.storageUsedGb,
  }
}

function getSubscriptionUsagePreset(planId) {
  if (planId === 'starter') {
    return {
      monthlyExecutions: 8400,
      seatsUsed: 3,
      storageUsedGb: 18,
    }
  }

  if (planId === 'enterprise') {
    return {
      monthlyExecutions: 186200,
      seatsUsed: 38,
      storageUsedGb: 214,
    }
  }

  return clone(subscriptionSeed.usage)
}

function deriveWorkflowHealthForStatus(nextStatus, previousHealth) {
  if (nextStatus === 'Draft') {
    return 'Drafting'
  }

  if (nextStatus === 'Paused') {
    return 'Monitoring'
  }

  return previousHealth === 'Drafting' ? 'Healthy' : previousHealth
}

function replaceIfPresent(value, fromText, toText) {
  if (!value || !fromText || fromText === toText) {
    return value
  }

  return String(value).split(fromText).join(toText)
}

function buildRunOutputSummary(workflow, succeeded, hasWarning = false) {
  if (!succeeded) {
    return `Execution paused before ${workflow.category.toLowerCase()} actions were committed downstream.`
  }

  if (hasWarning) {
    return `Execution completed for ${workflow.category.toLowerCase()} operations, but the result was held behind a review checkpoint before auto-publishing.`
  }

  const category = workflow.category.toLowerCase()

  if (category === 'support') {
    return 'Classified the request, generated a grounded response draft, and routed the case to the correct queue.'
  }

  if (category === 'revenue') {
    return 'Enriched account context, generated next-step guidance, and prepared the follow-up handoff.'
  }

  if (category === 'finance') {
    return 'Validated discrepancy signals, assembled evidence, and delivered the exception package for review.'
  }

  if (category === 'strategy') {
    return 'Compiled reporting context, generated an executive summary, and prepared the distribution package.'
  }

  return 'Validated the trigger, completed AI processing, and delivered the final downstream action payload.'
}

function buildRunFailureReason(workflow) {
  const category = workflow.category.toLowerCase()

  if (category === 'support') {
    return 'Knowledge retrieval returned conflicting policy guidance during escalation validation.'
  }

  if (category === 'revenue') {
    return 'CRM enrichment timed out while assembling account context for the recommended follow-up.'
  }

  if (category === 'finance') {
    return 'Approval guardrail blocked the close package after anomaly volume exceeded the configured threshold.'
  }

  if (category === 'strategy') {
    return 'Reporting source freshness checks failed before the summary could be exported.'
  }

  return 'A downstream validation rule blocked the final action and routed the run for manual review.'
}

function createRunHistoryEntry(workflow, succeeded, hasWarning = false) {
  const baseDuration = parseMetricNumber(workflow.estimatedExecutionTime)
  const variance = succeeded ? Math.random() * 0.8 - 0.15 : 0.8 + Math.random() * 0.9
  const durationValue = Math.max(0.8, baseDuration + variance)

  return {
    id: createHistoryId(),
    status: succeeded ? (hasWarning ? 'Warning' : 'Success') : 'Failed',
    timestamp: nowTimestampLabel(),
    timestampValue: Date.now(),
    duration: `${durationValue.toFixed(1)}s`,
    trigger: 'Manual test run',
    outputSummary: buildRunOutputSummary(workflow, succeeded, hasWarning),
    failureReason: succeeded ? null : buildRunFailureReason(workflow),
    stepsCompleted: succeeded
      ? hasWarning
        ? '4 of 4 steps completed with review checkpoint'
        : '4 of 4 steps completed'
      : '3 of 4 steps completed',
  }
}

function inferLatestTestRunStage(latestTestRun) {
  if (!latestTestRun) {
    return 'start'
  }

  if (latestTestRun.status === 'Processing') {
    if (latestTestRun.progress >= 78) {
      return 'route'
    }

    if (latestTestRun.progress >= 46) {
      return 'classify'
    }

    return 'start'
  }

  return 'complete'
}

function buildTestRunNarrative(workflow, details, succeeded, hasWarning) {
  const category = workflow.category.toLowerCase()
  const primaryApps = (details?.connectedApps?.length ? details.connectedApps : extractWorkflowApps(workflow)).slice(0, 3)
  const appList = primaryApps.length ? primaryApps.join(', ') : 'connected systems'

  if (category === 'support') {
    return {
      summaryTitle: succeeded
        ? hasWarning
          ? 'Completed with escalation warning'
          : 'Support workflow completed successfully'
        : 'Support workflow stopped before handoff',
      summaryText: succeeded
        ? hasWarning
          ? 'The request was classified and routed, but policy confidence dipped below the auto-send threshold.'
          : 'The request was classified, summarized, and handed off to the correct support path.'
        : 'The run was halted during policy validation before the final customer response could be published.',
      aiOutput:
        'Intent classified as Billing dispute. Sentiment detected as frustrated. Drafted a grounded response with refund-policy citations and account context.',
      decisionResult: hasWarning
        ? 'Urgency scored High with confidence at 0.78, so a human escalation checkpoint remained in place.'
        : 'Urgency scored High with confidence at 0.92, so the workflow routed directly to the Tier 2 support queue.',
      finalAction: succeeded
        ? `Posted the case summary to Slack, updated Zendesk tags, and created the follow-up task across ${appList}.`
        : 'No downstream ticket updates were committed after the policy validation check failed.',
      warningText: hasWarning ? 'Refund-policy language required manual confirmation before customer delivery.' : null,
      failureReason: 'Knowledge retrieval returned conflicting refund guidance during escalation validation.',
    }
  }

  if (category === 'revenue') {
    return {
      summaryTitle: succeeded
        ? hasWarning
          ? 'Revenue recovery run completed with review flag'
          : 'Revenue recovery run completed successfully'
        : 'Revenue recovery run failed before outreach sync',
      summaryText: succeeded
        ? hasWarning
          ? 'The account follow-up package was prepared, but low-confidence enrichment was marked for review.'
          : 'The workflow enriched the account, drafted outreach, and synced the recommended next step.'
        : 'The workflow stopped during account enrichment before the final outreach package was sent downstream.',
      aiOutput:
        'Account risk score calculated at 0.41 with 19 days of inactivity. Generated a re-engagement draft that references the latest deal blocker and stakeholder context.',
      decisionResult: hasWarning
        ? 'The opportunity met recovery criteria, but enrichment freshness dropped below the preferred threshold.'
        : 'The opportunity met recovery criteria and was approved for automated follow-up with owner notification.',
      finalAction: succeeded
        ? `Updated the Salesforce record, posted the recommended next step, and staged the follow-up sequence in ${appList}.`
        : 'The workflow held CRM updates and outreach publication after enrichment timed out.',
      warningText: hasWarning ? 'Firmographic enrichment was 18 hours old, so the run was marked for manual review.' : null,
      failureReason: 'CRM enrichment timed out while assembling the latest account engagement signals.',
    }
  }

  if (category === 'finance') {
    return {
      summaryTitle: succeeded
        ? hasWarning
          ? 'Finance validation completed with exception review'
          : 'Finance validation completed successfully'
        : 'Finance validation stopped before reconciliation export',
      summaryText: succeeded
        ? hasWarning
          ? 'The exception package was assembled, but one anomaly batch was held for approver confirmation.'
          : 'The workflow validated discrepancies, assembled evidence, and exported the reconciliation package.'
        : 'The workflow halted after anomaly detection before the close package could be exported.',
      aiOutput:
        'Detected a variance cluster across vendor invoices, summarized root-cause candidates, and assembled supporting evidence from ERP and reporting systems.',
      decisionResult: hasWarning
        ? 'Variance confidence exceeded the alert threshold, but one approval rule requested human confirmation.'
        : 'Variance confidence remained within threshold, so the reconciliation package was approved for delivery.',
      finalAction: succeeded
        ? `Published the reconciliation package and notified finance leads through ${appList}.`
        : 'The export job was withheld after the approval guardrail blocked the exception package.',
      warningText: hasWarning ? 'One reconciliation batch exceeded the manual review threshold by 4%.' : null,
      failureReason: 'Approval guardrail blocked the close package after anomaly volume exceeded the configured threshold.',
    }
  }

  if (category === 'strategy') {
    return {
      summaryTitle: succeeded
        ? hasWarning
          ? 'Executive digest generated with source warning'
          : 'Executive digest generated successfully'
        : 'Executive digest generation failed before delivery',
      summaryText: succeeded
        ? hasWarning
          ? 'The summary was drafted, but one reporting source was stale enough to require a review note.'
          : 'The workflow generated the executive summary and prepared distribution across leadership channels.'
        : 'The workflow stopped during reporting validation before the digest could be distributed.',
      aiOutput:
        'Generated a concise forecast summary covering pipeline movement, risk signals, and recommended leadership actions for the week.',
      decisionResult: hasWarning
        ? 'Source freshness checks passed with warnings, so the digest was labeled for analyst review before send.'
        : 'Confidence and source freshness checks passed, so the digest was approved for scheduled distribution.',
      finalAction: succeeded
        ? `Prepared the reporting package and staged delivery across ${appList}.`
        : 'Scheduled delivery was skipped after freshness checks failed on a source reporting feed.',
      warningText: hasWarning ? 'One reporting sheet was 2 hours behind the expected refresh window.' : null,
      failureReason: 'Reporting source freshness checks failed before the summary could be exported.',
    }
  }

  return {
    summaryTitle: succeeded ? 'Workflow test completed successfully' : 'Workflow test failed before final action',
    summaryText: succeeded
      ? 'The workflow completed the simulated execution and committed its final downstream action.'
      : 'The workflow stopped during validation before the final downstream action could be committed.',
    aiOutput:
      'Generated a structured summary, extracted the key decision variables, and prepared the downstream action payload.',
    decisionResult: hasWarning
      ? 'Decision logic completed with a review note because confidence dipped below the preferred threshold.'
      : 'Decision logic completed successfully and approved the workflow for downstream execution.',
    finalAction: succeeded
      ? `Sent the final action payload to ${appList}.`
      : 'Downstream actions were held while the workflow was flagged for manual review.',
    warningText: hasWarning ? 'The run completed with one low-confidence signal that should be reviewed.' : null,
    failureReason: 'A downstream validation rule blocked the final action and routed the run for manual review.',
  }
}

function buildTestRunSteps(workflow, details, stage, succeeded, hasWarning, startedAt) {
  const runtime = Math.max(1.6, parseMetricNumber(workflow.estimatedExecutionTime))
  const durations = [0.4, runtime * 0.36, runtime * 0.24, runtime * 0.2]
  const offsets = [0, 420, 890, 1280]
  const appsList = (details?.connectedApps?.length ? details.connectedApps : extractWorkflowApps(workflow)).slice(0, 2)
  const apps = appsList.length ? appsList.join(' and ') : 'connected systems'
  const statusesByStage = {
    start: ['Processing', 'Pending', 'Pending', 'Pending'],
    classify: ['Success', 'Processing', 'Pending', 'Pending'],
    route: ['Success', 'Success', 'Processing', 'Pending'],
    complete: succeeded
      ? ['Success', 'Success', hasWarning ? 'Warning' : 'Success', 'Success']
      : ['Success', 'Success', 'Failed', 'Failed'],
  }

  const statuses = statusesByStage[stage] ?? statusesByStage.start
  const failureReason = buildRunFailureReason(workflow)
  const warningDetail = hasWarning ? 'Low-confidence output triggered an additional review checkpoint.' : null
  const baseSteps = [
    {
      id: 'trigger',
      title: 'Trigger',
      description: workflow.triggerType,
      detail: `Validated the ${workflow.triggerType.toLowerCase()} payload and assembled execution context.`,
    },
    {
      id: 'ai-process',
      title: 'AI Process',
      description: 'Generate structured analysis',
      detail: 'Classified intent, extracted the key entities, and produced a grounded workflow summary.',
    },
    {
      id: 'decision',
      title: 'Decision',
      description: 'Apply business rules and confidence checks',
      detail: 'Evaluated urgency, confidence, and guardrail rules before choosing the workflow branch.',
    },
    {
      id: 'final-action',
      title: 'Action',
      description: 'Commit downstream changes',
      detail: `Published the final action package across ${apps}.`,
    },
  ]

  return baseSteps.map((step, index) => {
    const status = statuses[index]

    return {
      ...step,
      status,
      timestamp: status === 'Pending' ? 'Waiting' : nowTimeLabel(startedAt + offsets[index]),
      duration: status === 'Pending' ? 'Pending' : `${durations[index].toFixed(1)}s`,
      detail:
        status === 'Failed'
          ? index === 3
            ? 'Downstream actions were held because the workflow failed validation in the prior decision step.'
            : failureReason
          : status === 'Warning'
            ? warningDetail ?? step.detail
            : step.detail,
    }
  })
}

function buildLatestTestRun({ workflow, details, stage, startedAt, runId, succeeded, hasWarning }) {
  const narrative = buildTestRunNarrative(workflow, details, succeeded, hasWarning)
  const progressByStage = {
    start: 12,
    classify: 46,
    route: 78,
    complete: 100,
  }
  const totalDurationValue = Math.max(
    1.2,
    parseMetricNumber(workflow.estimatedExecutionTime) + (stage === 'complete' && !succeeded ? 0.9 : hasWarning ? 0.3 : 0),
  )
  const isComplete = stage === 'complete'
  const status = !isComplete ? 'Processing' : succeeded ? (hasWarning ? 'Warning' : 'Success') : 'Failed'
  const tone = !isComplete ? 'processing' : succeeded ? (hasWarning ? 'warning' : 'success') : 'error'
  const summaryTitleByStage = {
    start: 'Execution initialized',
    classify: 'AI reasoning in progress',
    route: 'Decision logic in progress',
  }
  const summaryTextByStage = {
    start: 'The workflow accepted the trigger and is validating the initial input payload.',
    classify: 'The AI step is extracting context, generating reasoning, and preparing the intermediate result.',
    route: 'Business rules, confidence checks, and routing conditions are being evaluated before the final action.',
  }

  return {
    id: runId,
    workflowId: workflow.id,
    workflowName: workflow.name,
    status,
    tone,
    progress: progressByStage[stage] ?? 0,
    startedAt,
    startedAtLabel: nowTimestampLabel(startedAt),
    finishedAtLabel: isComplete ? nowTimestampLabel(startedAt + totalDurationValue * 1000) : null,
    totalDuration: isComplete ? `${totalDurationValue.toFixed(1)}s` : 'In progress',
    triggerLabel: workflow.triggerType,
    summaryTitle: isComplete ? narrative.summaryTitle : summaryTitleByStage[stage] ?? summaryTitleByStage.start,
    summaryText: isComplete ? narrative.summaryText : summaryTextByStage[stage] ?? summaryTextByStage.start,
    aiOutput:
      stage === 'start'
        ? 'Preparing context retrieval, prompt assembly, and tool inputs for the AI processing stage.'
        : narrative.aiOutput,
    decisionResult:
      stage === 'start' || stage === 'classify'
        ? 'Decision result will appear after the routing logic has been evaluated.'
        : narrative.decisionResult,
    finalAction: isComplete ? narrative.finalAction : 'Final downstream actions will appear after execution completes.',
    warningText: hasWarning ? narrative.warningText : null,
    failureReason: isComplete && !succeeded ? narrative.failureReason : null,
    steps: buildTestRunSteps(workflow, details, stage, succeeded, hasWarning, startedAt),
  }
}

function deriveRunHistoryFeed(workflows, workflowDetails) {
  return workflows
    .flatMap((workflow) => {
      const details = workflowDetails[workflow.id]
      if (!details?.runHistory?.length) {
        return []
      }

      return details.runHistory.map((run) => ({
        ...run,
        workflowId: workflow.id,
        workflowName: workflow.name,
        workflowCategory: workflow.category,
        workflowStatus: workflow.status,
      }))
    })
    .sort((left, right) => (right.timestampValue ?? 0) - (left.timestampValue ?? 0))
}

function summarizeActivityGroup(label, itemCount) {
  if (label === 'Now') {
    return `${itemCount} high-priority events in the last 30 minutes`
  }

  return itemCount === 1
    ? '1 background learning and operational event'
    : `${itemCount} background learning and operational events`
}

function normalizeTeamMembers(members) {
  return members.map((member) => ({
    ...member,
    status: member.status ?? 'Active',
  }))
}

function normalizeActivityGroups(groups) {
  return groups.map((group) => ({
    ...group,
    summary: summarizeActivityGroup(group.group, group.items.length),
  }))
}

function buildInvitedMember(email, role = 'Builder') {
  const local = email.split('@')[0] || 'team member'
  const name = local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(' ')
  const initials = name
    .split(' ')
    .map((part) => part.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return {
    id: `member-${createSlug(email)}-${Date.now().toString().slice(-4)}`,
    name: name || 'New Member',
    initials: initials || 'NM',
    role,
    title: role === 'Admin' ? 'Workspace Administrator' : role === 'Analyst' ? 'Automation Analyst' : 'Automation Builder',
    team: 'Invited collaborators',
    status: 'Invited',
    email,
  }
}

function prependRecentActivityItem(groups, item, groupLabel = 'Now') {
  const nextGroups = groups.map((group) =>
    group.group === groupLabel
      ? {
          ...group,
          items: [item, ...group.items].slice(0, 6),
        }
      : group,
  )

  if (!nextGroups.some((group) => group.group === groupLabel)) {
    nextGroups.unshift({
      group: groupLabel,
      items: [item],
    })
  }

  return normalizeActivityGroups(nextGroups)
}

function buildDefaultState() {
  return {
    workflows: baseWorkflows.map((workflow) => ({
      ...workflow,
      testState: 'idle',
      executionProgress: 0,
      executionStage: 'Ready to run',
      previousHealth: workflow.health,
    })),
    workflowDetails: clone(baseWorkflowDetails),
    integrations: baseIntegrations.map((integration) => ({
      ...integration,
      status: integration.status === 'Monitoring' ? 'Reconnect Required' : integration.status,
      pending: false,
      syncStage:
        integration.status === 'Monitoring'
          ? 'Reauthentication required'
          : integration.status === 'Connected'
            ? 'Healthy connection'
            : 'Not connected',
    })),
    builder: {
      name: automationBuilderFlow.name,
      status: automationBuilderFlow.status,
      triggerSource: automationBuilderFlow.triggerSource,
      estimatedRuntime: automationBuilderFlow.estimatedRuntime,
      lastUpdated: automationBuilderFlow.lastUpdated,
      metrics: clone(automationBuilderFlow.metrics),
      steps: automationBuilderFlow.steps.map((step, index) => ({
        ...step,
        id: `builder-step-${index + 1}`,
      })),
      selectedStepId: 'builder-step-1',
      saveState: 'idle',
    },
    settings: {
      workflowAlerts: true,
      dailySummary: true,
      integrationNotices: true,
      mandatorySso: true,
      multiFactor: true,
      deviceVerification: false,
      workspaceName: 'FlowForge Studio',
      locale: 'English (Global)',
    },
    teamMembers: normalizeTeamMembers(clone(baseTeamMembers)),
    subscription: clone(subscriptionSeed),
    recentActivity: clone(baseRecentActivity),
    analyticsRange: '7d',
    workflowFilters: getDefaultDashboardFilters(),
  }
}

function mergeState(savedState) {
  const defaults = buildDefaultState()

  if (!savedState) {
    return defaults
  }

  return {
    ...defaults,
    ...savedState,
    workflows: [
      ...defaults.workflows.map((workflow) => {
        const savedWorkflow = savedState.workflows?.find((item) => item.id === workflow.id)
        return savedWorkflow
          ? {
              ...workflow,
              ...savedWorkflow,
              testState: 'idle',
              executionProgress: 0,
              executionStage: 'Ready to run',
            }
          : workflow
      }),
      ...(savedState.workflows ?? [])
        .filter((savedWorkflow) => !defaults.workflows.some((workflow) => workflow.id === savedWorkflow.id))
        .map((savedWorkflow) => ({
          ...savedWorkflow,
          testState: 'idle',
          executionProgress: 0,
          executionStage: 'Ready to run',
          previousHealth: savedWorkflow.previousHealth ?? savedWorkflow.health,
        })),
    ],
    workflowDetails: Object.fromEntries(
      Object.entries({
        ...defaults.workflowDetails,
        ...savedState.workflowDetails,
      }).map(([workflowId, detail]) => [
        workflowId,
        {
          ...(defaults.workflowDetails[workflowId] ?? {}),
          ...detail,
          recentLogs: detail.recentLogs ?? defaults.workflowDetails[workflowId]?.recentLogs ?? [],
          runHistory: detail.runHistory ?? defaults.workflowDetails[workflowId]?.runHistory ?? [],
          metrics: detail.metrics ?? defaults.workflowDetails[workflowId]?.metrics ?? [],
        },
      ]),
    ),
    integrations: defaults.integrations.map((integration) => {
      const savedIntegration = savedState.integrations?.find((item) => item.name === integration.name)
      return savedIntegration
        ? {
            ...integration,
            ...savedIntegration,
            pending: false,
            syncStage:
              savedIntegration.status === 'Connected'
                ? savedIntegration.syncStage ?? 'Healthy connection'
                : savedIntegration.status === 'Reconnect Required'
                  ? 'Reauthentication required'
                  : savedIntegration.status === 'Disconnected'
                    ? 'Not connected'
                    : integration.syncStage,
          }
        : integration
    }),
    builder: {
      ...defaults.builder,
      ...savedState.builder,
      steps: savedState.builder?.steps?.length ? savedState.builder.steps : defaults.builder.steps,
      selectedStepId:
        savedState.builder?.selectedStepId && savedState.builder.steps?.some((step) => step.id === savedState.builder.selectedStepId)
          ? savedState.builder.selectedStepId
          : defaults.builder.selectedStepId,
      saveState: 'idle',
    },
    settings: {
      ...defaults.settings,
      ...savedState.settings,
    },
    teamMembers: normalizeTeamMembers(savedState.teamMembers ?? defaults.teamMembers),
    subscription: {
      ...defaults.subscription,
      ...savedState.subscription,
      usage: {
        ...defaults.subscription.usage,
        ...savedState.subscription?.usage,
      },
    },
    recentActivity: normalizeActivityGroups(savedState.recentActivity ?? defaults.recentActivity),
    analyticsRange: savedState.analyticsRange ?? defaults.analyticsRange,
    workflowFilters: {
      ...defaults.workflowFilters,
      ...savedState.workflowFilters,
    },
  }
}

function getInitialState() {
  if (typeof window === 'undefined') {
    return buildDefaultState()
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return mergeState(raw ? JSON.parse(raw) : null)
  } catch {
    return buildDefaultState()
  }
}

function deriveStats(workflows, analyticsRange, integrations, filters) {
  if (workflows.length === 0) {
    return baseStats.map((stat) => ({
      ...stat,
      value: stat.icon === 'latency' ? '0.0s' : '0',
      change: '0.0%',
    }))
  }

  const baseByIcon = Object.fromEntries(baseStats.map((stat) => [stat.icon, stat]))
  const totalBaseRuns = baseWorkflows.reduce((sum, workflow) => sum + workflow.runsValue, 0)
  const visibleRuns = workflows.reduce((sum, workflow) => sum + workflow.runsValue, 0)
  const activeWorkflows = workflows.filter((workflow) => workflow.status === 'Active').length
  const activeBaseWorkflows = baseWorkflows.filter((workflow) => workflow.status === 'Active').length
  const pausedWorkflows = workflows.filter((workflow) => workflow.status === 'Paused').length
  const successRates = workflows
    .map((workflow) => workflow.successRateValue)
    .filter((value) => value > 0)
  const averageSuccess =
    successRates.length > 0
      ? successRates.reduce((sum, value) => sum + value, 0) / successRates.length
      : 0
  const averageExecutionTime =
    workflows.reduce((sum, workflow) => sum + parseMetricNumber(workflow.estimatedExecutionTime), 0) /
    workflows.length
  const { availabilityScore, reconnectCount, disconnectedCount } = getIntegrationHealthMetrics(integrations)
  const workloadShare =
    visibleRuns > 0 ? visibleRuns / totalBaseRuns : workflows.length / baseWorkflows.length
  const activeShare =
    activeWorkflows === 0
      ? 0
      : visibleRuns > 0
        ? visibleRuns / totalBaseRuns
        : activeWorkflows / activeBaseWorkflows
  const rangeMultiplier = analyticsRange === '30d' ? 1.22 : analyticsRange === 'realtime' ? 0.92 : 1
  const integrationScopeMultiplier = filters.integrationGroup === 'All' ? 1 : Math.max(0.48, 0.36 + integrations.length * 0.17)
  const activeValue =
    activeWorkflows === 0
      ? 0
      : Math.max(
          activeWorkflows,
          Math.round(
            parseMetricNumber(baseByIcon.automations.value) *
              activeShare *
              rangeMultiplier *
              integrationScopeMultiplier *
              Math.max(0.72, availabilityScore),
          ),
        )
  const latencyAdjustment =
    (analyticsRange === '30d' ? 0.18 : analyticsRange === 'realtime' ? -0.22 : 0) +
    reconnectCount * 0.16 +
    disconnectedCount * 0.2
  const latencyValue = `${Math.max(0.8, averageExecutionTime + latencyAdjustment).toFixed(1)}s`
  const guardrailValue = `${Math.min(
    99.7,
    Math.max(91.2, averageSuccess + 1.1 + (analyticsRange === 'realtime' ? 0.4 : 0) + (availabilityScore - 0.9) * 3.2),
  ).toFixed(1)}%`
  const computeValue = `${Math.min(
    96,
    Math.max(
      68,
      Math.round(74 + averageSuccess / 4 - pausedWorkflows * 2 + availabilityScore * 8 - reconnectCount * 2),
    ),
  )}%`
  const automationChange =
    analyticsRange === '30d'
      ? `+${(8.6 + workloadShare * 5 + availabilityScore * 1.2).toFixed(1)}%`
      : analyticsRange === 'realtime'
        ? `+${(3.4 + workloadShare * 2.8 + availabilityScore * 1.8).toFixed(1)}%`
        : `+${(6.8 + workloadShare * 3.4 + availabilityScore * 1.5).toFixed(1)}%`

  return [
    { ...baseByIcon.automations, value: `${activeValue}`, change: automationChange },
    {
      ...baseByIcon.latency,
      value: latencyValue,
      change: analyticsRange === '30d' ? '-0.2s' : analyticsRange === 'realtime' ? '-0.5s' : '-0.3s',
    },
    {
      ...baseByIcon.guardrails,
      value: guardrailValue,
      change: analyticsRange === '30d' ? '+0.4%' : analyticsRange === 'realtime' ? '+0.9%' : '+0.6%',
    },
    {
      ...baseByIcon.compute,
      value: computeValue,
      change:
        activeWorkflows === 0
          ? '0.0%'
          : analyticsRange === '30d'
            ? '+2.8%'
            : analyticsRange === 'realtime'
              ? '+4.1%'
              : '+3.5%',
    },
  ]
}

function derivePerformanceData(analyticsRange, workflows, integrations, filters) {
  if (workflows.length === 0) {
    return []
  }

  const totalBaseRuns = baseWorkflows.reduce((sum, workflow) => sum + workflow.runsValue, 0)
  const visibleRuns = workflows.reduce((sum, workflow) => sum + workflow.runsValue, 0)
  if (visibleRuns === 0) {
    return []
  }
  const successRates = workflows
    .map((workflow) => workflow.successRateValue)
    .filter((value) => value > 0)
  const workloadShare =
    visibleRuns > 0 ? visibleRuns / totalBaseRuns : workflows.length / baseWorkflows.length
  const averageSuccess =
    successRates.length > 0
      ? successRates.reduce((sum, value) => sum + value, 0) / successRates.length
      : 94.1
  const { availabilityScore, reconnectCount, disconnectedCount } = getIntegrationHealthMetrics(integrations)
  const volumeMultiplier = analyticsRange === '30d' ? 1.25 : analyticsRange === 'realtime' ? 0.88 : 1
  const integrationScopeMultiplier = filters.integrationGroup === 'All' ? 1 : Math.max(0.44, 0.34 + integrations.length * 0.18)
  const availabilityMultiplier = Math.max(0.7, Math.min(1.08, availabilityScore + 0.08))
  const accuracyShift =
    (analyticsRange === '30d' ? -0.3 : analyticsRange === 'realtime' ? 0.4 : 0) +
    (averageSuccess - 95.5) * 0.08 +
    (availabilityScore - 0.9) * 2 -
    reconnectCount * 0.12 -
    disconnectedCount * 0.16

  return basePerformanceData.map((item, index) => ({
    ...item,
    executions: Math.max(
      0,
      Math.round(
        item.executions * volumeMultiplier * workloadShare * integrationScopeMultiplier * availabilityMultiplier +
          index * (workflows.length > 1 ? 1 : 0),
      ),
    ),
    accuracy: Number((item.accuracy + accuracyShift).toFixed(1)),
  }))
}

export function DemoProvider({ children }) {
  const [state, setState] = useState(getInitialState)
  const [analyticsLoading, setAnalyticsLoading] = useState(false)
  const [toasts, setToasts] = useState([])
  const [testRunResultsWorkflowId, setTestRunResultsWorkflowId] = useState(null)
  const timeoutIdsRef = useRef([])

  function scheduleTask(callback, delay) {
    const timeoutId = window.setTimeout(() => {
      timeoutIdsRef.current = timeoutIdsRef.current.filter((id) => id !== timeoutId)
      callback()
    }, delay)

    timeoutIdsRef.current.push(timeoutId)
    return timeoutId
  }

  useEffect(() => () => {
    timeoutIdsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId))
    timeoutIdsRef.current = []
  }, [])

  useEffect(() => {
    const persistableState = {
      ...state,
      workflows: state.workflows.map((workflow) => {
        const nextWorkflow = { ...workflow }
        delete nextWorkflow.testState
        delete nextWorkflow.executionProgress
        delete nextWorkflow.executionStage
        return nextWorkflow
      }),
      integrations: state.integrations.map((integration) => {
        const nextIntegration = { ...integration }
        delete nextIntegration.pending
        return nextIntegration
      }),
      builder: {
        ...state.builder,
        saveState: 'idle',
      },
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persistableState))
  }, [state])

  function pushToast(toast) {
    const id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `toast-${Date.now()}-${Math.random().toString(16).slice(2)}`
    const nextToast = {
      id,
      tone: 'info',
      duration: 3400,
      ...toast,
    }
    setToasts((current) => [...current, nextToast])
    scheduleTask(() => {
      setToasts((current) => current.filter((item) => item.id !== id))
    }, nextToast.duration)
  }

  function openTestRunResults(workflowId) {
    setTestRunResultsWorkflowId(workflowId)
  }

  function closeTestRunResults() {
    setTestRunResultsWorkflowId(null)
  }

  function dismissToast(toastId) {
    setToasts((current) => current.filter((item) => item.id !== toastId))
  }

  function inviteWorkspaceMember(email, role = 'Builder') {
    const normalizedEmail = email.trim().toLowerCase()

    if (!normalizedEmail) {
      pushToast({
        tone: 'warning',
        title: 'Invite details needed',
        description: 'Enter an email address to simulate inviting a teammate.',
      })
      return Promise.resolve(null)
    }

    if (state.teamMembers.some((member) => member.email.toLowerCase() === normalizedEmail)) {
      pushToast({
        tone: 'info',
        title: 'Member already in workspace',
        description: `${normalizedEmail} already exists in the demo workspace roster.`,
      })
      return Promise.resolve(null)
    }

    pushToast({
      tone: 'info',
      title: 'Sending invite',
      description: `${normalizedEmail} is being added to the workspace in demo mode.`,
      duration: 2200,
    })

    return new Promise((resolve) => {
      scheduleTask(() => {
        const invitedMember = buildInvitedMember(normalizedEmail, role)

        setState((current) => ({
          ...current,
          teamMembers: [invitedMember, ...current.teamMembers],
          recentActivity: prependRecentActivityItem(current.recentActivity, {
            title: `${invitedMember.name} was invited to the workspace`,
            description: `${invitedMember.name} joined as ${role.toLowerCase()} access and is pending acceptance in demo mode.`,
            time: 'Just now',
            workflow: 'Workspace access',
            tag: 'Member invited',
            type: 'created',
            actorId: 'nia-amani',
            actorName: 'Nia Amani',
          }),
        }))

        pushToast({
          tone: 'success',
          title: 'Invite sent',
          description: `${normalizedEmail} was invited as ${role.toLowerCase()} access.`,
        })

        resolve(invitedMember)
      }, 840)
    })
  }

  function setWorkflowStatus(workflowId, nextStatus) {
    setState((current) => ({
      ...current,
      workflows: current.workflows.map((workflow) => {
        if (workflow.id !== workflowId) {
          return workflow
        }

        return {
          ...workflow,
          status: nextStatus,
          health: deriveWorkflowHealthForStatus(nextStatus, workflow.previousHealth),
        }
      }),
      workflowDetails: {
        ...current.workflowDetails,
        [workflowId]: {
          ...current.workflowDetails[workflowId],
          recentLogs: [
            {
              level: 'info',
              time: nowTimeLabel(),
              message: `Workflow status updated to ${nextStatus.toLowerCase()}.`,
            },
            ...current.workflowDetails[workflowId].recentLogs,
          ].slice(0, 4),
        },
      },
    }))

    pushToast({
      tone: 'success',
      title: 'Workflow updated',
      description: `Status changed to ${nextStatus}.`,
    })
  }

  function createWorkflow(input) {
    const workflowName = input.name.trim()
    const triggerType = input.triggerType.trim()
    const actionType = input.actionType.trim()
    const category = input.category || inferWorkflowCategory(triggerType, actionType)
    const estimatedExecutionTime = estimateWorkflowRuntime(actionType)
    const baseId = createSlug(workflowName) || `workflow-${Date.now()}`
    const currentPlan = getPlanById(state.subscription.currentPlanId)

    if (currentPlan.workflowLimit && state.workflows.length >= currentPlan.workflowLimit) {
      pushToast({
        tone: 'warning',
        title: 'Workflow limit reached',
        description: `${currentPlan.name} includes ${currentPlan.workflowLimit} workflow drafts. Upgrade the workspace to create more.`,
      })
      return Promise.resolve(null)
    }

    pushToast({
      tone: 'info',
      title: 'Creating workflow',
      description: `${workflowName} is being prepared in demo mode.`,
      duration: 2200,
    })

    return new Promise((resolve) => {
      scheduleTask(() => {
        let createdWorkflowId = ''
        const scheduledTimestamp = `Today at ${new Intl.DateTimeFormat(undefined, {
          hour: 'numeric',
          minute: '2-digit',
        }).format(new Date(Date.now() + 45 * 60 * 1000))}`
        setState((current) => {
          const defaultOwner =
            current.teamMembers.find((member) => member.role === 'Builder' && member.status === 'Active') ??
            current.teamMembers.find((member) => member.status === 'Active') ??
            current.teamMembers[0]
          const uniqueId = current.workflows.some((workflow) => workflow.id === baseId)
            ? `${baseId}-${Date.now().toString().slice(-4)}`
            : baseId
          createdWorkflowId = uniqueId
          const connectedApps = inferWorkflowApps(triggerType, actionType)
          const primaryChannel = connectedApps.filter((app) => app !== 'FlowForge AI').slice(0, 2)
          const collaborators = current.teamMembers
            .filter((member) => member.id !== defaultOwner?.id)
            .slice(0, 2)
          const workflow = {
            id: uniqueId,
            name: workflowName,
            description:
              input.startMode === 'template'
                ? `Draft workflow created from the ${input.templateTitle} template for ${actionType.toLowerCase()}.`
                : `Draft workflow that starts when ${triggerType.toLowerCase()} and performs ${actionType.toLowerCase()}.`,
            status: 'Draft',
            health: 'Drafting',
            owner: defaultOwner?.name ?? 'Automation team',
            ownerId: defaultOwner?.id ?? null,
            collaborators: collaborators.map((member) => member.name),
            collaboratorIds: collaborators.map((member) => member.id),
            lastRun: 'First run scheduled',
            lastRunMinutes: 1,
            successRate: 'Pending',
            successRateValue: 0,
            runs: '0',
            runsValue: 0,
            category,
            channel: primaryChannel.length > 0 ? primaryChannel.join(' + ') : 'FlowForge AI',
            estimatedExecutionTime,
            triggerType,
            previousHealth: 'Healthy',
            testState: 'idle',
            executionProgress: 0,
            executionStage: 'Ready to run',
          }

          return {
            ...current,
            workflows: [workflow, ...current.workflows],
            workflowDetails: {
              ...current.workflowDetails,
              [uniqueId]: {
                lastRunTime: `First run scheduled for ${scheduledTimestamp}`,
                connectedApps,
                executionFlow: [
                  `Listen for trigger: ${triggerType}.`,
                  'Prepare workflow context and classify the request.',
                  `Run business logic for ${category.toLowerCase()} operations.`,
                  `Complete action: ${actionType}.`,
                ],
                recentLogs: [
                  {
                    level: 'info',
                    time: nowTimeLabel(),
                    message:
                      input.startMode === 'template'
                        ? `Draft created from the ${input.templateTitle} template and queued for onboarding review.`
                        : 'Blank workflow draft created and queued for onboarding review.',
                  },
                ],
                runHistory: [
                  {
                    id: createHistoryId(),
                    status: 'Scheduled',
                    timestamp: scheduledTimestamp,
                    timestampValue: Date.now() + 45 * 60 * 1000,
                    duration: 'Pending',
                    trigger: 'Workflow onboarding',
                    outputSummary: 'A first demo run is scheduled after the workflow completes draft review.',
                    failureReason: null,
                    stepsCompleted: 'Awaiting first execution',
                  },
                ],
                metrics: [
                  { label: 'Runs today', value: '0' },
                  { label: 'Failures', value: '0' },
                  { label: 'Avg. response time', value: estimatedExecutionTime },
                ],
              },
            },
            recentActivity: prependRecentActivityItem(current.recentActivity, {
              title: `${workflowName} was created as a new draft workflow`,
              description: `${workflowName} was added to the workspace and its first demo run was scheduled for onboarding review.`,
              time: 'Just now',
              workflow: workflowName,
              tag: 'Workflow created',
              type: 'created',
              actorId: defaultOwner?.id ?? null,
              actorName: defaultOwner?.name ?? 'Automation team',
            }),
            workflowFilters: {
              ...current.workflowFilters,
              ...getDefaultDashboardFilters(),
            },
          }
        })

        pushToast({
          tone: 'success',
          title: 'Workflow created',
          description: `${workflowName} was added as a draft and its first demo run was scheduled.`,
          duration: 4200,
        })

        resolve({ id: createdWorkflowId, name: workflowName, scheduledTimestamp })
      }, 960)
    })
  }

  function saveWorkflowEdits(workflowId, updates) {
    const workflow = state.workflows.find((item) => item.id === workflowId)
    const details = state.workflowDetails[workflowId]

    if (!workflow || !details) {
      return Promise.resolve()
    }

    const normalizedName = updates.name.trim()
    const normalizedDescription = updates.description.trim()
    const normalizedTrigger = updates.triggerType.trim()
    const normalizedCondition = updates.condition.trim()
    const normalizedAction = updates.action.trim()

    pushToast({
      tone: 'info',
      title: 'Saving workflow changes',
      description: `${normalizedName} is being updated in demo mode.`,
      duration: 2200,
    })

    return new Promise((resolve) => {
      scheduleTask(() => {
        setState((current) => {
          const previousWorkflow = current.workflows.find((item) => item.id === workflowId)
          const previousDetails = current.workflowDetails[workflowId]

          if (!previousWorkflow || !previousDetails) {
            return current
          }

          const nextStatus = updates.status
          const nextHealth = deriveWorkflowHealthForStatus(nextStatus, previousWorkflow.previousHealth)
          const nextConnectedApps = inferWorkflowApps(normalizedTrigger, normalizedAction)
          const nextPrimaryChannel = nextConnectedApps.filter((app) => app !== 'FlowForge AI').slice(0, 2)
          const nextEstimatedExecutionTime = estimateWorkflowRuntime(normalizedAction)
          const nextExecutionFlow = [
            `Listen for trigger: ${normalizedTrigger}.`,
            previousDetails.executionFlow?.[1] ?? 'Prepare workflow context and classify the request.',
            `Check condition: ${normalizedCondition}.`,
            `Complete action: ${normalizedAction}.`,
          ]
          const nextWorkflow = {
            ...previousWorkflow,
            name: normalizedName,
            description: normalizedDescription,
            triggerType: normalizedTrigger,
            status: nextStatus,
            health: nextHealth,
            channel: nextPrimaryChannel.length > 0 ? nextPrimaryChannel.join(' + ') : previousWorkflow.channel,
            estimatedExecutionTime: nextEstimatedExecutionTime,
          }
          const nextLatestTestRun = previousDetails.latestTestRun
            ? buildLatestTestRun({
                workflow: nextWorkflow,
                details: {
                  ...previousDetails,
                  connectedApps: nextConnectedApps,
                  executionFlow: nextExecutionFlow,
                },
                stage: inferLatestTestRunStage(previousDetails.latestTestRun),
                startedAt: previousDetails.latestTestRun.startedAt ?? Date.now(),
                runId: previousDetails.latestTestRun.id ?? createHistoryId(),
                succeeded: previousDetails.latestTestRun.status !== 'Failed',
                hasWarning: previousDetails.latestTestRun.status === 'Warning',
              })
            : null

          return {
            ...current,
            workflows: current.workflows.map((item) =>
              item.id === workflowId
                ? {
                    ...nextWorkflow,
                  }
                : item,
            ),
            workflowDetails: {
              ...current.workflowDetails,
              [workflowId]: {
                ...previousDetails,
                connectedApps: nextConnectedApps,
                executionFlow: nextExecutionFlow,
                metrics: previousDetails.metrics.map((metric) =>
                  metric.label === 'Avg. response time'
                    ? { ...metric, value: nextEstimatedExecutionTime }
                    : metric,
                ),
                recentLogs: [
                  {
                    level: 'info',
                    time: nowTimeLabel(),
                    message: `Workflow configuration saved with updated trigger, routing condition, and action steps.`,
                  },
                  ...previousDetails.recentLogs,
                ].slice(0, 4),
                latestTestRun: nextLatestTestRun,
                runHistory: (previousDetails.runHistory ?? []).map((run) =>
                  run.status === 'Scheduled'
                    ? {
                        ...run,
                        outputSummary: `A first demo run is scheduled after ${normalizedName} completes draft review.`,
                      }
                    : run
                ),
              },
            },
            recentActivity: prependRecentActivityItem(
              current.recentActivity.map((group) => ({
                ...group,
                items: group.items.map((item) => ({
                  ...item,
                  workflow:
                    item.workflow === previousWorkflow.name ? normalizedName : item.workflow,
                  title: replaceIfPresent(item.title, previousWorkflow.name, normalizedName),
                  description: replaceIfPresent(item.description, previousWorkflow.name, normalizedName),
                })),
              })),
              {
                title: `${normalizedName} configuration was updated`,
                description: `The trigger, routing condition, action steps, and status were saved for ${normalizedName}.`,
                time: 'Just now',
                workflow: normalizedName,
                tag: 'Workflow updated',
                type: 'updated',
                actorId: previousWorkflow.ownerId ?? null,
                actorName: previousWorkflow.owner,
              },
            ),
          }
        })

        pushToast({
          tone: 'success',
          title: 'Changes saved',
          description: `${normalizedName} was updated across the demo workspace.`,
          duration: 4200,
        })

        resolve()
      }, 920)
    })
  }

  function runWorkflowTest(workflowId) {
    const workflow = state.workflows.find((item) => item.id === workflowId)
    const details = state.workflowDetails[workflowId]

    if (!workflow || workflow.testState === 'processing') {
      return
    }

    const startedAt = Date.now()
    const runId = createHistoryId()
    const hasWarning = Math.random() > 0.62

    setTestRunResultsWorkflowId(workflowId)

    setState((current) => ({
      ...current,
      workflows: current.workflows.map((item) =>
        item.id === workflowId
          ? {
              ...item,
              testState: 'processing',
              executionProgress: 12,
              executionStage: 'Validating trigger payload',
            }
          : item
      ),
      workflowDetails: {
        ...current.workflowDetails,
        [workflowId]: {
          ...current.workflowDetails[workflowId],
          latestTestRun: buildLatestTestRun({
            workflow,
            details,
            stage: 'start',
            startedAt,
            runId,
            succeeded: true,
            hasWarning,
          }),
        },
      },
    }))

    pushToast({
      title: 'Test run started',
      description: `${workflow.name} is running in demo mode.`,
    })

    scheduleTask(() => {
      setState((current) => ({
        ...current,
        workflows: current.workflows.map((item) =>
          item.id === workflowId
            ? {
                ...item,
                executionProgress: 46,
                executionStage: 'Running AI classification',
              }
            : item
        ),
        workflowDetails: {
          ...current.workflowDetails,
          [workflowId]: {
            ...current.workflowDetails[workflowId],
            latestTestRun: buildLatestTestRun({
              workflow: current.workflows.find((item) => item.id === workflowId) ?? workflow,
              details: current.workflowDetails[workflowId],
              stage: 'classify',
              startedAt,
              runId,
              succeeded: true,
              hasWarning,
            }),
          },
        },
      }))
    }, 380)

    scheduleTask(() => {
      setState((current) => ({
        ...current,
        workflows: current.workflows.map((item) =>
          item.id === workflowId
            ? {
                ...item,
                executionProgress: 78,
                executionStage: 'Applying routing rules',
              }
            : item
        ),
        workflowDetails: {
          ...current.workflowDetails,
          [workflowId]: {
            ...current.workflowDetails[workflowId],
            latestTestRun: buildLatestTestRun({
              workflow: current.workflows.find((item) => item.id === workflowId) ?? workflow,
              details: current.workflowDetails[workflowId],
              stage: 'route',
              startedAt,
              runId,
              succeeded: true,
              hasWarning,
            }),
          },
        },
      }))
    }, 820)

    scheduleTask(() => {
      const succeeded = Math.random() > 0.2
      const completedWithWarning = succeeded && hasWarning
      const level = !succeeded ? 'error' : completedWithWarning ? 'warning' : 'success'
      const message = !succeeded
        ? `Test run failed and was flagged for review at ${nowTimeLabel()}.`
        : completedWithWarning
          ? `Test run completed with a review checkpoint at ${nowTimeLabel()}.`
          : `Test run completed successfully at ${nowTimeLabel()}.`
      const runHistoryEntry = createRunHistoryEntry(workflow, succeeded, completedWithWarning)

      setState((current) => ({
        ...current,
        workflows: current.workflows.map((item) => {
          if (item.id !== workflowId) {
            return item
          }

          return {
            ...item,
            testState: succeeded ? (completedWithWarning ? 'warning' : 'success') : 'failed',
            executionProgress: 100,
            executionStage: !succeeded
              ? 'Execution failed'
              : completedWithWarning
                ? 'Execution completed with review'
                : 'Execution completed',
            health: succeeded ? (completedWithWarning ? 'Monitoring' : item.health) : 'Monitoring',
            lastRun: 'Just now',
            lastRunMinutes: 0,
          }
        }),
        workflowDetails: {
          ...current.workflowDetails,
          [workflowId]: {
            ...current.workflowDetails[workflowId],
            lastRunTime: nowTimestampLabel(),
            metrics: current.workflowDetails[workflowId].metrics.map((metric) => {
              if (metric.label === 'Runs today') {
                return { ...metric, value: `${Number(metric.value.replace(/,/g, '')) + 1}` }
              }

              if (metric.label === 'Failures' && !succeeded) {
                return { ...metric, value: `${Number(metric.value.replace(/,/g, '')) + 1}` }
              }

              return metric
            }),
            recentLogs: [
              {
                level,
                time: nowTimeLabel(),
                message,
              },
              ...current.workflowDetails[workflowId].recentLogs,
            ].slice(0, 4),
            runHistory: [runHistoryEntry, ...(current.workflowDetails[workflowId].runHistory ?? [])].slice(0, 12),
            latestTestRun: buildLatestTestRun({
              workflow: current.workflows.find((item) => item.id === workflowId) ?? workflow,
              details: current.workflowDetails[workflowId],
              stage: 'complete',
              startedAt,
              runId,
              succeeded,
              hasWarning: completedWithWarning,
            }),
          },
        },
        recentActivity: prependRecentActivityItem(current.recentActivity, {
          title: !succeeded
            ? `${workflow.name} failed a test run`
            : completedWithWarning
              ? `${workflow.name} completed a test run with a review flag`
              : `${workflow.name} completed a test run`,
          description: !succeeded
            ? 'The workflow test run failed during validation and was routed for manual review.'
            : completedWithWarning
              ? 'The workflow completed its simulated path, but one low-confidence decision was held for review.'
              : 'The workflow completed its simulated execution path and recorded a fresh result payload.',
          time: 'Just now',
          workflow: workflow.name,
          tag: !succeeded ? 'Test run failed' : completedWithWarning ? 'Review required' : 'Workflow completed',
          type: !succeeded ? 'failed' : completedWithWarning ? 'warning' : 'completed',
          actorId: workflow.ownerId ?? null,
          actorName: workflow.owner,
        }),
      }))

      pushToast({
        tone: !succeeded ? 'error' : completedWithWarning ? 'warning' : 'success',
        title: !succeeded ? 'Test run failed' : completedWithWarning ? 'Test run needs review' : 'Test run passed',
        description: !succeeded
          ? `${workflow.name} needs review before publishing.`
          : completedWithWarning
            ? `${workflow.name} completed with one review checkpoint.`
            : `${workflow.name} completed its demo execution.`,
      })
    }, 1200)
  }

  function selectBuilderStep(stepId) {
    setState((current) => ({
      ...current,
      builder: {
        ...current.builder,
        selectedStepId: stepId,
      },
    }))
  }

  function moveSelectedBuilderStep(direction) {
    setState((current) => {
      const index = current.builder.steps.findIndex((step) => step.id === current.builder.selectedStepId)

      if (index < 0) {
        return current
      }

      const targetIndex = direction === 'left' || direction === 'up' ? index - 1 : index + 1

      if (targetIndex < 0 || targetIndex >= current.builder.steps.length) {
        return current
      }

      const nextSteps = [...current.builder.steps]
      const [movedStep] = nextSteps.splice(index, 1)
      nextSteps.splice(targetIndex, 0, movedStep)

      return {
        ...current,
        builder: {
          ...current.builder,
          steps: nextSteps,
        },
      }
    })

    pushToast({
      tone: 'info',
      title: 'Step reordered',
      description: 'The selected step was moved in the workflow sequence.',
    })
  }

  function updateBuilderStep(stepId, updates) {
    setState((current) => ({
      ...current,
      builder: {
        ...current.builder,
        steps: current.builder.steps.map((step) =>
          step.id === stepId
            ? {
                ...step,
                ...updates,
              }
            : step
        ),
      },
    }))

    pushToast({
      tone: 'success',
      title: 'Step updated',
      description: 'Builder changes were applied in demo mode.',
    })
  }

  function addBuilderStep() {
    const newStepId = `builder-step-${Date.now()}`
    const newStep = {
      id: newStepId,
      type: 'condition',
      title: 'Condition',
      subtitle: 'Check account priority',
      description: 'Verify customer priority and route high-risk cases through an approval branch.',
      detail: 'Priority score + escalation rules',
    }

    setState((current) => ({
      ...current,
      builder: {
        ...current.builder,
        steps: [...current.builder.steps, newStep],
        selectedStepId: newStepId,
      },
    }))

    pushToast({
      tone: 'success',
      title: 'Step added',
      description: 'A new approval step was added to the workflow.',
    })
  }

  function saveBuilderWorkflow() {
    if (state.builder.saveState === 'saving') {
      return
    }

    setState((current) => ({
      ...current,
      builder: {
        ...current.builder,
        saveState: 'saving',
      },
    }))

    scheduleTask(() => {
      setState((current) => ({
        ...current,
        builder: {
          ...current.builder,
          saveState: 'saved',
          lastUpdated: `Saved just now at ${nowTimeLabel()}`,
        },
      }))

      pushToast({
        tone: 'success',
        title: 'Workflow saved',
        description: `${state.builder.name} was updated in demo mode.`,
      })

      scheduleTask(() => {
        setState((current) => ({
          ...current,
          builder: {
            ...current.builder,
            saveState: 'idle',
          },
        }))
      }, 2200)
    }, 900)
  }

  function setIntegrationState(name, updates) {
    setState((current) => ({
      ...current,
      integrations: current.integrations.map((item) =>
        item.name === name
          ? {
              ...item,
              ...updates,
            }
          : item
      ),
    }))
  }

  function toggleIntegration(name) {
    const integration = state.integrations.find((item) => item.name === name)

    if (!integration || integration.pending) {
      return
    }

    const isDisconnecting = integration.status === 'Connected'
    const targetConnectedState = isDisconnecting ? 'Disconnected' : 'Connected'

    setIntegrationState(name, {
      status: 'Syncing',
      pending: true,
      syncStage: isDisconnecting ? 'Disconnecting workspace access' : 'Establishing secure connection',
      lastSync: isDisconnecting ? 'Disconnecting...' : 'Authenticating...',
    })

    pushToast({
      title: targetConnectedState === 'Connected' ? 'Connecting integration' : 'Disconnecting integration',
      description: `${name} is updating in demo mode.`,
    })

    if (!isDisconnecting) {
      scheduleTask(() => {
        setIntegrationState(name, {
          status: 'Syncing',
          pending: true,
          syncStage: 'Verifying permissions and webhook scopes',
          lastSync: 'Verifying access...',
        })
      }, 520)
    }

    scheduleTask(() => {
      setState((current) => ({
        ...current,
        integrations: current.integrations.map((item) =>
          item.name === name
            ? {
                ...item,
                status: targetConnectedState,
                pending: false,
                syncStage:
                  targetConnectedState === 'Connected'
                    ? 'Healthy connection'
                    : 'Not connected',
                lastSync:
                  targetConnectedState === 'Connected'
                    ? `Connected at ${nowTimeLabel()}`
                    : 'Disconnected just now',
                label:
                  targetConnectedState === 'Connected'
                    ? item.name === 'Stripe'
                      ? 'Event stream healthy'
                      : item.label.replace('Webhook retries active', '12 active automations')
                    : 'Connection disabled in demo mode',
              }
            : item
        ),
      }))

      pushToast({
        tone: 'success',
        title: targetConnectedState === 'Connected' ? 'Integration connected' : 'Integration disconnected',
        description: `${name} is now ${targetConnectedState.toLowerCase()}.`,
      })
    }, 1100)
  }

  function syncIntegration(name) {
    const integration = state.integrations.find((item) => item.name === name)

    if (!integration || integration.pending || integration.status === 'Disconnected') {
      return
    }

    setIntegrationState(name, {
      status: 'Syncing',
      pending: true,
      syncStage: 'Checking for new events',
      lastSync: 'Sync started...',
    })

    pushToast({
      tone: 'info',
      title: 'Sync started',
      description: `${name} is refreshing in demo mode.`,
    })

    scheduleTask(() => {
      setIntegrationState(name, {
        status: 'Syncing',
        pending: true,
        syncStage: 'Pulling latest records and validating payloads',
        lastSync: 'Syncing data...',
      })
    }, 420)

    scheduleTask(() => {
      const requiresReconnect = integration.name === 'Stripe' && Math.random() < 0.28

      setIntegrationState(name, {
        status: requiresReconnect ? 'Reconnect Required' : 'Connected',
        pending: false,
        syncStage: requiresReconnect ? 'Reauthentication required' : 'Healthy connection',
        lastSync: requiresReconnect ? 'Auth expired during sync' : `Synced at ${nowTimeLabel()}`,
        label: requiresReconnect
          ? 'Reconnect required to resume events'
          : integration.name === 'Stripe'
            ? 'Event stream healthy'
            : integration.label,
      })

      pushToast({
        tone: requiresReconnect ? 'warning' : 'success',
        title: requiresReconnect ? 'Reconnect required' : 'Sync completed',
        description: requiresReconnect
          ? `${name} needs updated credentials before the next sync.`
          : `${name} refreshed successfully in demo mode.`,
      })
    }, 1150)
  }

  function syncAllIntegrations() {
    const syncableIntegrations = state.integrations.filter(
      (integration) =>
        !integration.pending &&
        (integration.status === 'Connected' || integration.status === 'Reconnect Required'),
    )

    if (syncableIntegrations.length === 0) {
      pushToast({
        tone: 'info',
        title: 'No integrations ready',
        description: 'Connect an app before running a workspace-wide sync.',
      })
      return
    }

    pushToast({
      tone: 'info',
      title: 'Workspace sync started',
      description: `${syncableIntegrations.length} integrations are refreshing in demo mode.`,
    })

    syncableIntegrations.forEach((integration, index) => {
      scheduleTask(() => {
        syncIntegration(integration.name)
      }, index * 140)
    })
  }

  function changeSubscriptionPlan(planId) {
    const nextPlan = getPlanById(planId)

    if (state.subscription.currentPlanId === nextPlan.id) {
      pushToast({
        tone: 'info',
        title: 'Current plan selected',
        description: `${nextPlan.name} is already active for this demo workspace.`,
      })
      return Promise.resolve()
    }

    pushToast({
      tone: 'info',
      title: 'Updating subscription',
      description: `${nextPlan.name} plan changes are being applied in demo mode.`,
      duration: 2200,
    })

    return new Promise((resolve) => {
      scheduleTask(() => {
        setState((current) => ({
          ...current,
          subscription: {
            ...current.subscription,
            currentPlanId: nextPlan.id,
            usage: getSubscriptionUsagePreset(nextPlan.id),
          },
          recentActivity: prependRecentActivityItem(current.recentActivity, {
            title: `Workspace plan updated to ${nextPlan.name}`,
            description: `${nextPlan.name} limits, usage allowances, and billing surfaces were refreshed in demo mode.`,
            time: 'Just now',
            workflow: 'Workspace billing',
            tag: 'Plan updated',
            type: 'updated',
          }),
        }))

        pushToast({
          tone: 'success',
          title: 'Subscription updated',
          description: `${nextPlan.name} is now active for FlowForge Studio.`,
        })

        resolve()
      }, 840)
    })
  }

  function saveSettings(nextSettings) {
    return new Promise((resolve) => {
      scheduleTask(() => {
        setState((current) => ({
          ...current,
          settings: {
            ...current.settings,
            ...nextSettings,
          },
        }))

        pushToast({
          tone: 'success',
          title: 'Changes applied',
          description: 'Workspace preferences were saved in demo mode.',
        })

        resolve()
      }, 850)
    })
  }

  function setAnalyticsRange(nextRange) {
    if (nextRange === state.analyticsRange) {
      return
    }

    setAnalyticsLoading(true)
    scheduleTask(() => {
      setState((current) => ({
        ...current,
        analyticsRange: nextRange,
      }))
      setAnalyticsLoading(false)
    }, 420)
  }

  function setWorkflowFilter(key, value) {
    if (state.workflowFilters[key] === value) {
      return
    }

    setAnalyticsLoading(true)
    setState((current) => ({
      ...current,
      workflowFilters: {
        ...current.workflowFilters,
        [key]: value,
      },
    }))

    scheduleTask(() => {
      setAnalyticsLoading(false)
    }, 240)
  }

  function resetDashboardFilters() {
    const defaults = getDefaultDashboardFilters()
    const isAlreadyDefault =
      state.analyticsRange === '7d' &&
      state.workflowFilters.status === defaults.status &&
      state.workflowFilters.category === defaults.category &&
      state.workflowFilters.integrationGroup === defaults.integrationGroup

    if (isAlreadyDefault) {
      return
    }

    setAnalyticsLoading(true)
    setState((current) => ({
      ...current,
      analyticsRange: '7d',
      workflowFilters: defaults,
    }))

    scheduleTask(() => {
      setAnalyticsLoading(false)
    }, 260)
  }

  const filteredWorkflows = applyWorkflowFilters(state.workflows, state.workflowFilters)
  const workflowCategories = getWorkflowCategories(state.workflows)
  const integrationGroups = getIntegrationGroups(state.integrations)
  const filteredIntegrations = filterIntegrationsByGroup(state.integrations, state.workflowFilters.integrationGroup)
  const runHistoryFeed = deriveRunHistoryFeed(state.workflows, state.workflowDetails)
  const currentPlan = getPlanById(state.subscription.currentPlanId)
  const planUsage = derivePlanUsage(currentPlan, state.workflows, state.integrations, state.subscription.usage)

  const value = {
    workflows: state.workflows,
    filteredWorkflows,
    workflowDetails: state.workflowDetails,
    runHistoryFeed,
    recentActivity: state.recentActivity,
    integrations: state.integrations,
    filteredIntegrations,
    builder: state.builder,
    settings: state.settings,
    teamMembers: state.teamMembers,
    subscription: state.subscription,
    subscriptionPlans,
    currentPlan,
    planUsage,
    analyticsRange: state.analyticsRange,
    workflowFilters: state.workflowFilters,
    testRunResultsWorkflowId,
    workflowCategories,
    integrationGroups,
    analyticsLoading,
    derivedStats: deriveStats(filteredWorkflows, state.analyticsRange, filteredIntegrations, state.workflowFilters),
    derivedPerformanceData: derivePerformanceData(
      state.analyticsRange,
      filteredWorkflows,
      filteredIntegrations,
      state.workflowFilters,
    ),
    toasts,
    dismissToast,
    createWorkflow,
    inviteWorkspaceMember,
    saveWorkflowEdits,
    setWorkflowStatus,
    runWorkflowTest,
    openTestRunResults,
    closeTestRunResults,
    changeSubscriptionPlan,
    selectBuilderStep,
    moveSelectedBuilderStep,
    updateBuilderStep,
    addBuilderStep,
    saveBuilderWorkflow,
    toggleIntegration,
    syncIntegration,
    syncAllIntegrations,
    saveSettings,
    setAnalyticsRange,
    resetDashboardFilters,
    setWorkflowStatusFilter: (value) => setWorkflowFilter('status', value),
    setWorkflowCategoryFilter: (value) => setWorkflowFilter('category', value),
    setIntegrationGroupFilter: (value) => setWorkflowFilter('integrationGroup', value),
    pushToast,
  }

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>
}

export function useDemo() {
  const context = useContext(DemoContext)

  if (!context) {
    throw new Error('useDemo must be used within a DemoProvider')
  }

  return context
}
