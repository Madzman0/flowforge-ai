export const stats = [
  {
    label: 'Active automations',
    value: '142',
    change: '+9.4%',
    trend: 'up',
    description:
      'Live agent-driven workflows currently running across support, revops, finance, and internal operations.',
    icon: 'automations',
  },
  {
    label: 'Median latency',
    value: '1.7s',
    change: '-0.3s',
    trend: 'down',
    description:
      'Median end-to-end completion time after model routing, retrieval, and human handoff checks.',
    icon: 'latency',
  },
  {
    label: 'Guardrail passes',
    value: '99.2%',
    change: '+0.8%',
    trend: 'up',
    description:
      'Runs cleared policy, hallucination, and data-handling checks before output was delivered downstream.',
    icon: 'guardrails',
  },
  {
    label: 'Compute efficiency',
    value: '84%',
    change: '+4.6%',
    trend: 'up',
    description:
      'Savings from dynamic model tiering, cached context, and selective human review on low-risk tasks.',
    icon: 'compute',
  },
]

export const performanceData = [
  { label: 'Mon', executions: 188, accuracy: 95.9 },
  { label: 'Tue', executions: 201, accuracy: 96.1 },
  { label: 'Wed', executions: 214, accuracy: 96.6 },
  { label: 'Thu', executions: 208, accuracy: 96.4 },
  { label: 'Fri', executions: 227, accuracy: 96.9 },
  { label: 'Sat', executions: 219, accuracy: 97.1 },
  { label: 'Sun', executions: 244, accuracy: 97.4 },
]

export const teamMembers = [
  {
    id: 'nia-amani',
    name: 'Nia Amani',
    initials: 'NA',
    role: 'Admin',
    title: 'Operations Director',
    team: 'Operations',
    status: 'Active',
    email: 'nia@flowforge.ai',
  },
  {
    id: 'darius-cole',
    name: 'Darius Cole',
    initials: 'DC',
    role: 'Builder',
    title: 'Automation Builder',
    team: 'Revenue Systems',
    status: 'Active',
    email: 'darius@flowforge.ai',
  },
  {
    id: 'maya-fern',
    name: 'Maya Fern',
    initials: 'MF',
    role: 'Analyst',
    title: 'Automation Analyst',
    team: 'Support Insights',
    status: 'Active',
    email: 'maya@flowforge.ai',
  },
]

export const workflows = [
  {
    id: 'revenue-recovery-concierge',
    name: 'Revenue Recovery Concierge',
    description:
      'Detects stalled enterprise opportunities, drafts follow-ups, and pushes approved sequences back to Salesforce.',
    status: 'Active',
    health: 'Healthy',
    owner: 'Darius Cole',
    ownerId: 'darius-cole',
    collaborators: ['Nia Amani', 'Maya Fern'],
    collaboratorIds: ['nia-amani', 'maya-fern'],
    lastRun: '4 min ago',
    lastRunMinutes: 4,
    successRate: '97.8%',
    successRateValue: 97.8,
    runs: '21,480',
    runsValue: 21480,
    category: 'Revenue',
    channel: 'Salesforce + Gmail',
    estimatedExecutionTime: '2.8s',
    triggerType: 'CRM stage change',
  },
  {
    id: 'priority-support-deflection',
    name: 'Priority Support Deflection',
    description:
      'Triages high-volume support tickets, drafts grounded responses, and escalates policy-sensitive cases to agents.',
    status: 'Active',
    health: 'Scaling',
    owner: 'Maya Fern',
    ownerId: 'maya-fern',
    collaborators: ['Nia Amani', 'Darius Cole'],
    collaboratorIds: ['nia-amani', 'darius-cole'],
    lastRun: '2 min ago',
    lastRunMinutes: 2,
    successRate: '95.9%',
    successRateValue: 95.9,
    runs: '36,940',
    runsValue: 36940,
    category: 'Support',
    channel: 'Zendesk + Slack',
    estimatedExecutionTime: '1.9s',
    triggerType: 'Support ticket created',
  },
  {
    id: 'finance-close-assistant',
    name: 'Finance Close Assistant',
    description:
      'Extracts invoice discrepancies, validates ERP records, and routes exceptions to approvers before close.',
    status: 'Paused',
    health: 'Monitoring',
    owner: 'Nia Amani',
    ownerId: 'nia-amani',
    collaborators: ['Darius Cole'],
    collaboratorIds: ['darius-cole'],
    lastRun: '13 min ago',
    lastRunMinutes: 13,
    successRate: '93.8%',
    successRateValue: 93.8,
    runs: '8,760',
    runsValue: 8760,
    category: 'Finance',
    channel: 'NetSuite + Slack',
    estimatedExecutionTime: '4.6s',
    triggerType: 'ERP exception detected',
  },
  {
    id: 'executive-forecast-digest',
    name: 'Executive Forecast Digest',
    description:
      'Builds a weekly AI summary of pipeline health, risk shifts, and board-ready revenue commentary before distribution.',
    status: 'Draft',
    health: 'Drafting',
    owner: 'Nia Amani',
    ownerId: 'nia-amani',
    collaborators: ['Maya Fern'],
    collaboratorIds: ['maya-fern'],
    lastRun: 'Not published',
    lastRunMinutes: Number.POSITIVE_INFINITY,
    successRate: 'Pending',
    successRateValue: 0,
    runs: '0',
    runsValue: 0,
    category: 'Strategy',
    channel: 'Google Sheets + Email',
    estimatedExecutionTime: '6.3s',
    triggerType: 'Scheduled weekly digest',
  },
]

export const workflowDetails = {
  'revenue-recovery-concierge': {
    lastRunTime: 'Today at 10:24 AM',
    connectedApps: ['Salesforce', 'Gmail', 'Slack', 'Clearbit'],
    executionFlow: [
      'Detect opportunity inactivity on target enterprise accounts.',
      'Enrich account context with CRM fields and firmographic signals.',
      'Draft follow-up messaging and recommend next best action.',
      'Push approved sequence back to Salesforce and notify owner in Slack.',
    ],
    recentLogs: [
      {
        level: 'success',
        time: '10:24 AM',
        message: 'Sequence published for Northern Ridge Holdings with approved follow-up draft.',
      },
      {
        level: 'info',
        time: '10:21 AM',
        message: 'Clearbit enrichment returned updated employee growth and funding signals.',
      },
      {
        level: 'warning',
        time: '10:16 AM',
        message: 'One low-confidence lead summary routed to manual review before send.',
      },
    ],
    runHistory: [
      {
        id: 'run-revenue-001',
        status: 'Success',
        timestamp: 'Today at 10:24 AM',
        timestampValue: 1760005440000,
        duration: '2.7s',
        trigger: 'CRM stage change',
        outputSummary:
          'Generated follow-up guidance for Northern Ridge Holdings and synced the approved sequence back to Salesforce.',
        failureReason: null,
        stepsCompleted: '4 of 4 steps completed',
      },
      {
        id: 'run-revenue-002',
        status: 'Success',
        timestamp: 'Today at 9:42 AM',
        timestampValue: 1760002920000,
        duration: '3.0s',
        trigger: 'CRM stage change',
        outputSummary:
          'Enriched account risk context, drafted a recovery note, and alerted the account owner in Slack.',
        failureReason: null,
        stepsCompleted: '4 of 4 steps completed',
      },
      {
        id: 'run-revenue-003',
        status: 'Failed',
        timestamp: 'Today at 8:57 AM',
        timestampValue: 1759999620000,
        duration: '3.8s',
        trigger: 'CRM stage change',
        outputSummary: 'Run stopped during CRM enrichment before the final follow-up package could be delivered.',
        failureReason: 'Salesforce enrichment timed out while loading the latest account activity snapshot.',
        stepsCompleted: '3 of 4 steps completed',
      },
    ],
    metrics: [
      { label: 'Runs today', value: '412' },
      { label: 'Failures', value: '3' },
      { label: 'Avg. response time', value: '2.8s' },
    ],
  },
  'priority-support-deflection': {
    lastRunTime: 'Today at 10:27 AM',
    connectedApps: ['Zendesk', 'Slack', 'Notion', 'Salesforce'],
    executionFlow: [
      'Capture inbound support ticket and retrieve account entitlement data.',
      'Classify intent, summarize issue context, and detect urgency.',
      'Branch policy-sensitive or low-confidence cases into human review.',
      'Post resolution summary to Slack and sync disposition back to Zendesk.',
    ],
    recentLogs: [
      {
        level: 'success',
        time: '10:27 AM',
        message: 'Ticket FF-29811 resolved with grounded troubleshooting response and no escalation.',
      },
      {
        level: 'info',
        time: '10:25 AM',
        message: 'Knowledge retrieval refreshed from Notion support playbooks for billing category.',
      },
      {
        level: 'warning',
        time: '10:22 AM',
        message: 'Policy-sensitive refund request escalated to human agent after confidence dropped below threshold.',
      },
    ],
    runHistory: [
      {
        id: 'run-support-001',
        status: 'Success',
        timestamp: 'Today at 10:27 AM',
        timestampValue: 1760005620000,
        duration: '1.8s',
        trigger: 'Support ticket created',
        outputSummary:
          'Generated a grounded troubleshooting reply, tagged urgency, and routed the request to the standard support queue.',
        failureReason: null,
        stepsCompleted: '4 of 4 steps completed',
      },
      {
        id: 'run-support-002',
        status: 'Success',
        timestamp: 'Today at 10:11 AM',
        timestampValue: 1760004660000,
        duration: '2.1s',
        trigger: 'Support ticket created',
        outputSummary:
          'Classified a billing request, attached knowledge-base citations, and synced the case summary into Zendesk.',
        failureReason: null,
        stepsCompleted: '4 of 4 steps completed',
      },
      {
        id: 'run-support-003',
        status: 'Failed',
        timestamp: 'Today at 9:34 AM',
        timestampValue: 1760002440000,
        duration: '2.9s',
        trigger: 'Support ticket created',
        outputSummary: 'The run halted before the final response could be sent to the support queue.',
        failureReason: 'Knowledge retrieval returned conflicting refund policy guidance during escalation validation.',
        stepsCompleted: '3 of 4 steps completed',
      },
    ],
    metrics: [
      { label: 'Runs today', value: '1,284' },
      { label: 'Failures', value: '9' },
      { label: 'Avg. response time', value: '1.9s' },
    ],
  },
  'finance-close-assistant': {
    lastRunTime: 'Today at 9:58 AM',
    connectedApps: ['NetSuite', 'Slack', 'Google Sheets', 'Snowflake'],
    executionFlow: [
      'Ingest invoice exceptions from the ERP close queue.',
      'Validate mismatches against finance rules and historical transaction data.',
      'Flag anomalies that require approver review or supporting evidence.',
      'Export reconciled items and notify finance leads of unresolved exceptions.',
    ],
    recentLogs: [
      {
        level: 'warning',
        time: '9:58 AM',
        message: 'Close batch paused after mismatch volume exceeded anomaly threshold.',
      },
      {
        level: 'info',
        time: '9:51 AM',
        message: 'Snowflake query returned vendor-level discrepancy rollups for 124 invoices.',
      },
      {
        level: 'error',
        time: '9:46 AM',
        message: 'NetSuite rate limit delayed one validation cycle and triggered monitored backoff.',
      },
    ],
    runHistory: [
      {
        id: 'run-finance-001',
        status: 'Failed',
        timestamp: 'Today at 9:58 AM',
        timestampValue: 1760003880000,
        duration: '5.1s',
        trigger: 'ERP exception detected',
        outputSummary: 'The close batch paused before export after anomaly volume exceeded the configured tolerance.',
        failureReason: 'Approval guardrail blocked the exception package after mismatch volume spiked above threshold.',
        stepsCompleted: '3 of 4 steps completed',
      },
      {
        id: 'run-finance-002',
        status: 'Success',
        timestamp: 'Today at 8:43 AM',
        timestampValue: 1759999380000,
        duration: '4.4s',
        trigger: 'ERP exception detected',
        outputSummary:
          'Validated discrepancy evidence, prepared the review packet, and exported reconciled items to reporting.',
        failureReason: null,
        stepsCompleted: '4 of 4 steps completed',
      },
      {
        id: 'run-finance-003',
        status: 'Failed',
        timestamp: 'Yesterday at 5:21 PM',
        timestampValue: 1759969260000,
        duration: '5.7s',
        trigger: 'ERP exception detected',
        outputSummary: 'Validation completed, but the run did not publish the final reconciliation workbook.',
        failureReason: 'NetSuite rate limiting delayed the export job beyond the workflow timeout window.',
        stepsCompleted: '3 of 4 steps completed',
      },
    ],
    metrics: [
      { label: 'Runs today', value: '163' },
      { label: 'Failures', value: '7' },
      { label: 'Avg. response time', value: '4.6s' },
    ],
  },
  'executive-forecast-digest': {
    lastRunTime: 'Scheduled for Monday at 7:00 AM',
    connectedApps: ['Google Sheets', 'Slack', 'Gmail', 'HubSpot'],
    executionFlow: [
      'Collect current pipeline, forecast variance, and board metrics from live reporting sources.',
      'Generate an executive summary with changes, risks, and recommended actions.',
      'Check confidence and remove unsupported claims before distribution.',
      'Publish the approved digest to email and leadership Slack channels.',
    ],
    recentLogs: [
      {
        level: 'info',
        time: 'Yesterday',
        message: 'Draft version updated with latest board commentary prompt template.',
      },
      {
        level: 'info',
        time: '2 days ago',
        message: 'Forecast source mapping validated against the weekly revenue spreadsheet.',
      },
      {
        level: 'warning',
        time: '4 days ago',
        message: 'Publishing disabled until finance signs off on Q2 variance framing.',
      },
    ],
    runHistory: [
      {
        id: 'run-strategy-001',
        status: 'Success',
        timestamp: 'Last Monday at 7:02 AM',
        timestampValue: 1759417320000,
        duration: '6.1s',
        trigger: 'Scheduled weekly digest',
        outputSummary:
          'Compiled reporting context, generated the executive digest, and distributed the approved package to leadership.',
        failureReason: null,
        stepsCompleted: '4 of 4 steps completed',
      },
      {
        id: 'run-strategy-002',
        status: 'Failed',
        timestamp: 'Last Friday at 7:04 AM',
        timestampValue: 1759158240000,
        duration: '6.8s',
        trigger: 'Scheduled weekly digest',
        outputSummary: 'Summary generation completed, but publishing was blocked before the digest could be distributed.',
        failureReason: 'Finance sign-off was still pending on the quarterly variance commentary.',
        stepsCompleted: '3 of 4 steps completed',
      },
    ],
    metrics: [
      { label: 'Runs today', value: '0' },
      { label: 'Failures', value: '0' },
      { label: 'Avg. response time', value: '6.3s' },
    ],
  },
}

export const recentActivity = [
  {
    group: 'Now',
    summary: '4 high-priority events in the last 30 minutes',
    items: [
      {
        title: 'Workflow completed for enterprise billing escalation',
        description:
          'Priority Support Deflection verified account history, drafted a grounded reply, and closed the request without agent intervention.',
        time: '3 min ago',
        workflow: 'Priority Support Deflection',
        tag: 'Workflow completed',
        type: 'completed',
        actorId: 'maya-fern',
        actorName: 'Maya Fern',
      },
      {
        title: 'Sync failed while retrying Stripe webhook ingestion',
        description:
          'The billing sync hit a signature validation error on the third retry and was moved to monitored recovery.',
        time: '8 min ago',
        workflow: 'Stripe event bridge',
        tag: 'Sync failed',
        type: 'failed',
        actorId: 'nia-amani',
        actorName: 'Nia Amani',
      },
      {
        title: 'AI task generated a renewal risk summary',
        description:
          'Revenue Recovery Concierge created a risk-ranked account brief with next-step recommendations for the revenue ops team.',
        time: '14 min ago',
        workflow: 'Revenue Recovery Concierge',
        tag: 'AI task generated',
        type: 'generated',
        actorId: 'darius-cole',
        actorName: 'Darius Cole',
      },
      {
        title: 'Close-week export finished and delivered to finance',
        description:
          'Finance Close Assistant completed the reconciliation export and posted the final workbook to the shared reporting folder.',
        time: '27 min ago',
        workflow: 'Finance Close Assistant',
        tag: 'Export finished',
        type: 'exported',
        actorId: 'nia-amani',
        actorName: 'Nia Amani',
      },
    ],
  },
  {
    group: 'Earlier',
    summary: 'Background learning and operational events',
    items: [
      {
        title: 'Agent memory update published from approved edits',
        description:
          'Forty-two reviewed support annotations were promoted into workspace guidance to improve tone control and escalation summaries.',
        time: '52 min ago',
        workflow: 'Workspace intelligence',
        tag: 'Memory updated',
        type: 'generated',
        actorId: 'maya-fern',
        actorName: 'Maya Fern',
      },
      {
        title: 'Knowledge sync finished for shared Notion workspace',
        description:
          'FlowForge ingested fresh sales playbooks and policy documents for downstream retrieval in support and revenue automations.',
        time: '1 hr ago',
        workflow: 'Notion knowledge sync',
        tag: 'Sync complete',
        type: 'completed',
        actorId: 'darius-cole',
        actorName: 'Darius Cole',
      },
    ],
  },
]

export const automationBuilderFlow = {
  name: 'Customer Support Intake Router',
  status: 'Active',
  triggerSource: 'Customer web form',
  estimatedRuntime: '3.1s average runtime',
  version: 'v3.4',
  lastUpdated: 'Updated 18 min ago by Nia Amani',
  totalSteps: 4,
  metrics: [
    { label: 'Completion rate', value: '98.7%' },
    { label: 'Avg. decision time', value: '2.1s' },
    { label: 'Priority escalation rate', value: '14%' },
  ],
  steps: [
    {
      type: 'trigger',
      title: 'Trigger',
      subtitle: 'New customer form submitted',
      description:
        'Start the automation when a customer submits a support or contact request from the website intake form.',
      detail: 'Realtime webhook from FlowForge forms',
    },
    {
      type: 'ai',
      title: 'AI Process',
      subtitle: 'Classify request intent',
      description:
        'Use the AI layer to read the customer message, identify intent, summarize the issue, and extract structured support context.',
      detail: 'GPT-5 triage + knowledge retrieval',
    },
    {
      type: 'condition',
      title: 'Condition',
      subtitle: 'Check urgency level',
      description:
        'Evaluate urgency based on customer sentiment, product tier, and detected outage indicators before selecting the route.',
      detail: 'Priority rules + confidence threshold',
    },
    {
      type: 'action',
      title: 'Action',
      subtitle: 'Send to support and create CRM task',
      description:
        'Notify the support team in Slack, create a CRM follow-up task, and log the intake summary for response tracking.',
      detail: 'Slack, HubSpot, and support queue',
    },
  ],
}

export const workflowTemplates = [
  {
    id: 'support-intake',
    title: 'Support Intake Router',
    category: 'Support',
    description:
      'Classify inbound customer requests, detect urgency, and route cases into the right service lane.',
    difficulty: 'Intermediate',
    useCaseTag: 'Customer support',
    triggerType: 'Customer support form submitted',
    actionType: 'Create support escalation and Slack alert',
    preview: [
      'Capture the submitted support request and account context.',
      'Classify the request intent and urgency with AI.',
      'Create the right queue assignment and notify support in Slack.',
    ],
  },
  {
    id: 'revenue-follow-up',
    title: 'Revenue Follow-up Assistant',
    category: 'Revenue',
    description:
      'React to pipeline movement, draft follow-up messaging, and create next-step tasks for account owners.',
    difficulty: 'Intermediate',
    useCaseTag: 'Revenue ops',
    triggerType: 'CRM opportunity stage changed',
    actionType: 'Draft sales follow-up and create CRM task',
    preview: [
      'Detect a meaningful stage change on a live opportunity.',
      'Generate the right follow-up guidance and sales summary.',
      'Create a CRM task and prepare outbound communication.',
    ],
  },
  {
    id: 'finance-exception',
    title: 'Finance Exception Triage',
    category: 'Finance',
    description:
      'Spot billing or invoice anomalies, package the evidence, and route exceptions to the right approver.',
    difficulty: 'Advanced',
    useCaseTag: 'Finance operations',
    triggerType: 'Invoice discrepancy detected',
    actionType: 'Notify finance approver and log exception',
    preview: [
      'Detect a discrepancy from ERP or billing systems.',
      'Assemble structured finance context for review.',
      'Notify the approver and log the exception trail.',
    ],
  },
  {
    id: 'commerce-fulfillment',
    title: 'Commerce Fulfillment Follow-up',
    category: 'Operations',
    description:
      'Track new orders, enrich fulfillment context, and notify operations when manual intervention is needed.',
    difficulty: 'Beginner',
    useCaseTag: 'Commerce',
    triggerType: 'New order created in storefront',
    actionType: 'Create Shopify fulfillment note and notify operations',
    preview: [
      'Capture a new storefront order and shipping context.',
      'Check for exceptions, delays, or manual review flags.',
      'Update the fulfillment record and notify operations.',
    ],
  },
  {
    id: 'lead-qualification',
    title: 'Lead Qualification Scorer',
    category: 'Revenue',
    description:
      'Review inbound leads, enrich company context, and create a prioritized handoff for sales.',
    difficulty: 'Advanced',
    useCaseTag: 'Lead routing',
    triggerType: 'New lead captured from inbound form',
    actionType: 'Score lead and assign account executive',
    preview: [
      'Capture inbound lead details and company attributes.',
      'Score fit, urgency, and buying signals with AI.',
      'Assign ownership and create the follow-up path.',
    ],
  },
  {
    id: 'report-export',
    title: 'Executive Report Exporter',
    category: 'Strategy',
    description:
      'Bundle operating metrics into a scheduled executive summary and export the latest reporting pack.',
    difficulty: 'Beginner',
    useCaseTag: 'Executive reporting',
    triggerType: 'Scheduled daily report',
    actionType: 'Export workflow report to Google Sheets',
    preview: [
      'Collect operational metrics and workflow summaries.',
      'Format the reporting package for leadership review.',
      'Export the report and post the latest link.',
    ],
  },
]

export const integrations = [
  {
    name: 'Gmail',
    group: 'Communication',
    category: 'Email orchestration',
    status: 'Connected',
    label: '12 active automations',
    lastSync: 'Synced 2 min ago',
    mark: 'G',
    accent: 'from-rose-300 via-orange-300 to-amber-200',
    glow: 'from-rose-400/18 via-orange-300/10 to-transparent',
  },
  {
    name: 'Slack',
    group: 'Communication',
    category: 'Team collaboration',
    status: 'Connected',
    label: '8 alert channels',
    lastSync: 'Synced just now',
    mark: 'S',
    accent: 'from-fuchsia-300 via-violet-300 to-sky-300',
    glow: 'from-fuchsia-400/18 via-violet-400/10 to-transparent',
  },
  {
    name: 'Notion',
    group: 'Knowledge',
    category: 'Knowledge base',
    status: 'Connected',
    label: '4 live knowledge syncs',
    lastSync: 'Synced 11 min ago',
    mark: 'N',
    accent: 'from-slate-100 via-slate-300 to-slate-400',
    glow: 'from-slate-200/12 via-slate-400/8 to-transparent',
  },
  {
    name: 'Stripe',
    group: 'Finance',
    category: 'Billing and events',
    status: 'Monitoring',
    label: 'Webhook retries active',
    lastSync: 'Last event 6 min ago',
    mark: 'ST',
    accent: 'from-violet-300 via-indigo-300 to-cyan-300',
    glow: 'from-indigo-400/18 via-violet-400/10 to-transparent',
  },
  {
    name: 'Shopify',
    group: 'Commerce',
    category: 'Commerce storefront',
    status: 'Connected',
    label: '7 order automations',
    lastSync: 'Synced 4 min ago',
    mark: 'SH',
    accent: 'from-emerald-300 via-lime-300 to-yellow-200',
    glow: 'from-emerald-400/18 via-lime-300/10 to-transparent',
  },
  {
    name: 'Google Sheets',
    group: 'Reporting',
    category: 'Spreadsheet ops',
    status: 'Connected',
    label: '18 reporting flows',
    lastSync: 'Synced 1 min ago',
    mark: 'GS',
    accent: 'from-emerald-300 via-teal-300 to-cyan-300',
    glow: 'from-emerald-400/18 via-teal-300/10 to-transparent',
  },
]

export const notificationGroups = [
  {
    title: 'Workflow alerts',
    items: [
      {
        title: 'Revenue Recovery Concierge completed 182 queued tasks',
        description: 'All handoffs to Salesforce cleared guardrails and were delivered successfully.',
        time: '2 min ago',
        type: 'workflow',
        status: 'Healthy',
      },
      {
        title: 'Finance Close Assistant paused after anomaly spike',
        description: 'Manual review was triggered after invoice mismatch volume crossed the configured threshold.',
        time: '11 min ago',
        type: 'workflow',
        status: 'Paused',
      },
    ],
  },
  {
    title: 'Integration issues',
    items: [
      {
        title: 'Stripe webhook retries are still active',
        description: 'Signature validation failed on the last two events. Recovery monitor remains enabled.',
        time: '8 min ago',
        type: 'integration',
        status: 'Needs attention',
      },
      {
        title: 'Google Sheets export sync restored',
        description: 'Reporting flows are back online after API quota normalized.',
        time: '29 min ago',
        type: 'integration',
        status: 'Resolved',
      },
    ],
  },
  {
    title: 'Billing notices',
    items: [
      {
        title: 'Compute usage reached 84% of enterprise allocation',
        description: 'Reserved capacity is healthy, but projected growth suggests an upgrade before month end.',
        time: '1 hr ago',
        type: 'billing',
        status: 'Advisory',
      },
    ],
  },
  {
    title: 'System updates',
    items: [
      {
        title: 'Workspace memory indexing finished successfully',
        description: 'Updated support and revenue docs are now available to AI retrieval pipelines.',
        time: '2 hr ago',
        type: 'system',
        status: 'Complete',
      },
    ],
  },
  {
    title: 'AI suggestions',
    items: [
      {
        title: 'Suggested optimization for lead qualification flow',
        description: 'Add a confidence threshold before routing low-fit accounts into nurture to reduce manual review load.',
        time: 'Just now',
        type: 'suggestion',
        status: 'Recommended',
      },
    ],
  },
]

export const subscriptionPlans = [
  {
    id: 'starter',
    name: 'Starter',
    priceLabel: '$49 / month',
    summary: 'For small teams automating a focused set of workflows.',
    workflowLimit: 5,
    integrationLimit: 8,
    seatLimit: 5,
    monthlyExecutionLimit: 50000,
    support: 'Email support',
    features: ['5 workflow drafts', '8 app connections', 'Basic analytics', 'Email support'],
    upgradePrompt: 'Upgrade to Pro for more workflows, more seats, and richer operational visibility.',
  },
  {
    id: 'pro',
    name: 'Pro',
    priceLabel: '$249 / month',
    summary: 'For operations teams running AI workflows across multiple business systems.',
    workflowLimit: 25,
    integrationLimit: 20,
    seatLimit: 20,
    monthlyExecutionLimit: 250000,
    support: 'Priority support',
    features: ['25 workflow drafts', '20 app connections', 'Run history and alerts', 'Priority support'],
    upgradePrompt: 'Upgrade to Enterprise for SSO, audit exports, and custom deployment controls.',
    recommended: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    priceLabel: 'Custom',
    summary: 'For organizations that need governed AI automation at scale.',
    workflowLimit: null,
    integrationLimit: null,
    seatLimit: null,
    monthlyExecutionLimit: null,
    support: 'Dedicated success manager',
    features: ['Unlimited workflows', 'Unlimited app connections', 'SSO and audit exports', 'Custom SLAs'],
    upgradePrompt: 'Enterprise includes advanced governance, deployment controls, and custom security reviews.',
  },
]

export const subscriptionSeed = {
  currentPlanId: 'pro',
  renewalDate: 'April 1, 2026',
  usage: {
    monthlyExecutions: 42180,
    seatsUsed: 14,
    storageUsedGb: 62,
  },
}
