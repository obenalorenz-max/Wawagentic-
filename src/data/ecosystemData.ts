import type {
  ApprovalItem,
  BusinessPeriod,
  DepartmentKey,
  InspectorItem,
  MicroAgentSpec,
  ScenarioPresetId,
  ServiceHealthItem,
  SharedFolderEntry,
  SystemLogEntry,
  ToolSpriteId,
} from '../types/pipeline';

export const SHARED_FOLDERS: SharedFolderEntry[] = [
  {
    id: 'folder-business',
    path: '/business',
    label: '/business',
    files: [
      'northside_company_profile.yaml',
      'brand_guidelines_2026.md',
      'service_areas_uk.json',
    ],
    payload: {
      directory: '/business',
      drive_sync: 'active',
      owner: 'wawagentic_core_vault',
      local_pc_path: 'F:\\WAWAGENTIC\\business',
      files: [
        'northside_company_profile.yaml',
        'brand_guidelines_2026.md',
        'service_areas_uk.json',
      ],
      last_synced_at: '2026-11-29T09:41:02Z',
    },
  },
  {
    id: 'folder-voice',
    path: '/voice',
    label: '/voice',
    files: [
      'wawagentic_narrator_v2.json',
      'elevenlabs_voice_presets.yaml',
      'narration_raw.mp3',
    ],
    payload: {
      directory: '/voice',
      provider: 'elevenlabs',
      local_pc_path: 'F:\\WAWAGENTIC\\voice',
      files: [
        'wawagentic_narrator_v2.json',
        'elevenlabs_voice_presets.yaml',
        'narration_raw.mp3',
      ],
      default_model: 'eleven_multilingual_v2',
    },
  },
  {
    id: 'folder-sales',
    path: '/sales',
    label: '/sales',
    files: [
      'lead_sarah_boiler_repair.json',
      'qualification_rubric_v4.yaml',
      'booking_slots_thursday.ics',
    ],
    payload: {
      directory: '/sales',
      module: '02 SALES',
      local_pc_path: 'F:\\WAWAGENTIC\\sales',
      active_leads: 18,
      files: [
        'lead_sarah_boiler_repair.json',
        'qualification_rubric_v4.yaml',
        'booking_slots_thursday.ics',
      ],
    },
  },
  {
    id: 'folder-marketing',
    path: '/marketing',
    label: '/marketing',
    files: [
      'november_editorial_calendar.csv',
      'local_seo_northside_rank.json',
      'social_buffer_queue.json',
    ],
    payload: {
      directory: '/marketing',
      module: '01 MARKETING',
      local_pc_path: 'F:\\WAWAGENTIC\\marketing',
      subscribers_synced: 1240,
      files: [
        'november_editorial_calendar.csv',
        'local_seo_northside_rank.json',
        'social_buffer_queue.json',
      ],
    },
  },
  {
    id: 'folder-operations',
    path: '/operations',
    label: '/operations',
    files: [
      'inbox_triage_rules.yaml',
      'jobs_1041_1043_manifest.json',
      'sha256_file_index.json',
    ],
    payload: {
      directory: '/operations',
      module: '03 OPERATIONS',
      local_pc_path: 'F:\\WAWAGENTIC\\operations',
      files_indexed: 40,
      files: [
        'inbox_triage_rules.yaml',
        'jobs_1041_1043_manifest.json',
        'sha256_file_index.json',
      ],
    },
  },
  {
    id: 'folder-money',
    path: '/money',
    label: '/money',
    files: [
      'invoice_1042_paid.pdf',
      'stripe_settlement_nov.json',
      'daily_revenue_ledger.csv',
    ],
    payload: {
      directory: '/money',
      stripe_account: 'acct_northside_live',
      local_pc_path: 'F:\\WAWAGENTIC\\money',
      settled_today_usd: 1240,
      files: [
        'invoice_1042_paid.pdf',
        'stripe_settlement_nov.json',
        'daily_revenue_ledger.csv',
      ],
    },
  },
];

export const DEPARTMENT_ROSTERS: Record<DepartmentKey, MicroAgentSpec[]> = {
  marketing: [
    {
      id: 'mkt-monthly-planner',
      name: 'Monthly Planner',
      department: 'marketing',
      targetWidgetId: 'mkt-widget-the-month',
      tools: ['claude', 'notion'],
      status: 'done',
      summary: 'Schedules 28-day multi-channel topic matrix inside Notion.',
      filePath: 'agents/marketing/monthly_planner.py',
      payload: {
        agent: 'MonthlyPlannerAgent',
        days_planned: 28,
        channels: ['social', 'email', 'seo'],
        notion_db: 'editorial_nov_2026',
      },
    },
    {
      id: 'mkt-local-seo',
      name: 'Local SEO',
      department: 'marketing',
      targetWidgetId: 'mkt-widget-seo-local',
      tools: ['gbusiness', 'claude'],
      status: 'done',
      summary: 'Tracks Google Business Profile rank movement and local map pack.',
      filePath: 'agents/marketing/local_seo_tracker.py',
      payload: {
        agent: 'LocalSeoAgent',
        business: 'Northside Plumbing',
        current_rank: 2,
        target_pack: 'Google Maps Local 3-Pack',
      },
    },
    {
      id: 'mkt-email-writer',
      name: 'Email Writer',
      department: 'marketing',
      targetWidgetId: 'mkt-widget-emails',
      tools: ['claude', 'crm'],
      status: 'done',
      summary: 'Drafts and broadcasts segmented maintenance campaigns to 1,240 subscribers.',
      filePath: 'agents/marketing/email_broadcaster.py',
      payload: {
        agent: 'EmailWriterAgent',
        list_size: 1240,
        open_rate_pct: 46.8,
        segment: 'past_boiler_clients',
      },
    },
    {
      id: 'mkt-social-poster',
      name: 'Social Poster',
      department: 'marketing',
      targetWidgetId: 'mkt-widget-social',
      tools: ['canva', 'buffer'],
      status: 'done',
      summary: 'Rotates Canva visual assets into Buffer queues across Facebook and Instagram.',
      filePath: 'agents/marketing/social_poster.py',
      payload: {
        agent: 'SocialPosterAgent',
        posted_today: 1,
        destinations: ['facebook', 'instagram', 'buffer'],
      },
    },
    {
      id: 'mkt-seo-agent',
      name: 'SEO Agent',
      department: 'marketing',
      targetWidgetId: 'mkt-widget-content-engine',
      tools: ['semrush', 'wordpress'],
      status: 'done',
      summary: 'Audits keyword gaps via SEMrush and publishes optimized WordPress guides.',
      filePath: 'agents/marketing/seo_publisher.py',
      payload: {
        agent: 'SeoAgent',
        target_keyword: 'emergency boiler repair northside',
        cms: 'wordpress',
      },
    },
    {
      id: 'mkt-ad-watcher',
      name: 'Ad Watcher',
      department: 'marketing',
      targetWidgetId: 'mkt-widget-pipeline',
      tools: ['meta', 'brain'],
      status: 'done',
      summary: 'Monitors Meta Ads CPL ($41/lead) and shifts budget toward top creatives.',
      filePath: 'agents/marketing/ad_watcher.py',
      payload: {
        agent: 'AdWatcherAgent',
        platform: 'meta_ads',
        cost_per_lead_usd: 41,
        roas: 5.2,
      },
    },
  ],
  sales: [
    {
      id: 'sales-instant-reply',
      name: 'Instant Reply',
      department: 'sales',
      targetWidgetId: 'sales-widget-instant-reply',
      tools: ['crm', 'claude'],
      status: 'done',
      summary: 'Replies to new web quote forms in 8 seconds with human-toned availability.',
      filePath: 'agents/sales/instant_reply.py',
      payload: {
        agent: 'InstantReplyAgent',
        module: '02 SALES',
        median_latency_sec: 8,
        last_lead: { name: 'Sarah', job: 'Boiler repair', when: 'This week' },
        status: 'sent',
      },
    },
    {
      id: 'sales-follow-up',
      name: 'Follow-Up',
      department: 'sales',
      targetWidgetId: 'sales-widget-follow-up',
      tools: ['claude', 'twilio'],
      status: 'pending',
      summary: 'Monitors quiet quotes and dispatches polite SMS check-ins on Day 3.',
      filePath: 'agents/sales/follow_up_cadence.py',
      payload: {
        agent: 'FollowUpAgent',
        cadence_day: 3,
        channel: 'twilio_sms',
        state: 'quiet_wait',
      },
    },
    {
      id: 'sales-lead-qualifier',
      name: 'Lead Qualifier',
      department: 'sales',
      targetWidgetId: 'sales-widget-qualify',
      tools: ['brain', 'crm'],
      status: 'done',
      summary: 'Scores inbound job budget and urgency into a 0–100 priority index.',
      filePath: 'agents/sales/lead_qualifier.py',
      payload: {
        agent: 'LeadQualifierAgent',
        budget_signal: '$2-3K',
        timing_signal: 'THIS WEEK',
        computed_score: 92,
      },
    },
    {
      id: 'sales-missed-call',
      name: 'Missed-Call Text Back',
      department: 'sales',
      targetWidgetId: 'sales-widget-follow-up',
      tools: ['twilio', 'crm'],
      status: 'done',
      summary: 'Automatically texts back missed inbound calls within 15 seconds.',
      filePath: 'agents/sales/missed_call_sms.py',
      payload: {
        agent: 'MissedCallTextBackAgent',
        provider: 'twilio',
        auto_reply_enabled: true,
        recovered_calls_week: 7,
      },
    },
    {
      id: 'sales-call-booker',
      name: 'Call Booker',
      department: 'sales',
      targetWidgetId: 'sales-widget-book',
      tools: ['crm', 'calendar'],
      status: 'done',
      summary: 'Locks open engineering slots directly onto Google Calendar.',
      filePath: 'agents/sales/call_booker.py',
      payload: {
        agent: 'CallBookerAgent',
        booked_slot: 'THU 10:00',
        lead: 'Sarah',
        calendar_id: 'northside_dispatch_main',
      },
    },
    {
      id: 'sales-quote-sender',
      name: 'Quote Sender',
      department: 'sales',
      targetWidgetId: 'sales-widget-instant-reply',
      tools: ['claude', 'pipedrive'],
      status: 'done',
      summary: 'Generates structured line-item quotes and syncs deal stages to CRM.',
      filePath: 'agents/sales/quote_sender.py',
      payload: {
        agent: 'QuoteSenderAgent',
        crm_pipeline: 'pipedrive_boilers',
        quotes_dispatched_today: 6,
      },
    },
  ],
  operations: [
    {
      id: 'ops-inbox-triage',
      name: 'Inbox Triage',
      department: 'operations',
      targetWidgetId: 'ops-widget-inbox',
      tools: ['claude', 'gmail'],
      status: 'done',
      summary: 'Classifies inbound Gmail messages into Needs You (3), Drafted (14), Ignore (22).',
      filePath: 'agents/operations/inbox_triage.py',
      payload: {
        agent: 'InboxTriageAgent',
        needs_you: 3,
        drafted: 14,
        ignored: 22,
      },
    },
    {
      id: 'ops-morning-briefer',
      name: 'Morning Briefer',
      department: 'operations',
      targetWidgetId: 'ops-widget-morning',
      tools: ['claude', 'slack'],
      status: 'done',
      summary: 'Prepares 14 reply drafts and the 8:00 AM executive briefing before work.',
      filePath: 'agents/operations/morning_briefer.py',
      payload: {
        agent: 'MorningBrieferAgent',
        ready_at: '08:00 AM',
        drafts_prepared: 14,
      },
    },
    {
      id: 'ops-file-sorter',
      name: 'File Hasher & Sorter',
      department: 'operations',
      targetWidgetId: 'ops-widget-files',
      tools: ['drive', 'sha256'],
      status: 'done',
      summary: 'Deduplicates via SHA256 and routes 40 files into /jobs, /quotes, and /photos.',
      filePath: 'agents/operations/file_hasher_sorter.py',
      payload: {
        agent: 'FileHasherSorterAgent',
        total_files: 40,
        sort_mode: 'HASH',
        bins: ['/jobs', '/quotes', '/photos'],
      },
    },
    {
      id: 'ops-job-router',
      name: 'Job & Quote Router',
      department: 'operations',
      targetWidgetId: 'ops-widget-files',
      tools: ['jobber', 'drive'],
      status: 'done',
      summary: 'Syncs field work orders and signed job sheets into Jobber and Drive.',
      filePath: 'agents/operations/job_quote_router.py',
      payload: {
        agent: 'JobQuoteRouterAgent',
        jobs_done_today: 11,
        active_work_orders: ['job_1041', 'job_1042', 'job_1043'],
      },
    },
    {
      id: 'ops-invoice-dispatcher',
      name: 'Invoice Dispatcher',
      department: 'operations',
      targetWidgetId: 'ops-widget-daily-report',
      tools: ['stripe', 'gmail'],
      status: 'done',
      summary: 'Triggers Stripe payment links on job completion ($18,450 30D revenue).',
      filePath: 'agents/operations/invoice_dispatcher.py',
      payload: {
        agent: 'InvoiceDispatcherAgent',
        money_in_usd: 18450,
        last_event: 'invoice.send ok',
      },
    },
    {
      id: 'ops-kpi-reporter',
      name: 'Daily KPI Reporter',
      department: 'operations',
      targetWidgetId: 'ops-widget-daily-report',
      tools: ['sheets', 'slack'],
      status: 'done',
      summary: 'Publishes morning KPI deck across Sheets and Slack to your desk.',
      filePath: 'agents/operations/daily_kpi_reporter.py',
      payload: {
        agent: 'DailyKpiReporterAgent',
        leads: 18,
        jobs_done: 11,
        money_in: '$18,450',
        facebook_ads: '$41/LEAD',
      },
    },
  ],
};

export const INITIAL_RUN_LOGS: string[] = [
  '> 08:12 lead.reply 0:08',
  '> 09:30 book.slot THU 10',
  '> 11:00 seo.page ok',
  '> 14:20 follow.up day 3',
  '> 16:05 invoice.send ok',
];

export const INITIAL_SYSTEM_LOGS: SystemLogEntry[] = [
  {
    id: 'log-1',
    time: '08:12',
    category: 'business',
    message: '> 08:12 lead.reply 0:08 · Instant reply sent to Sarah (Boiler repair)',
  },
  {
    id: 'log-2',
    time: '09:30',
    category: 'business',
    message: '> 09:30 book.slot THU 10 · Reserved Thursday 10:00 AM calendar slot',
  },
  {
    id: 'log-3',
    time: '09:41',
    category: 'pipeline',
    message: '> 09:41 script.gen ok · Saved 294 words to artifacts/test_explainer_001/script.md',
  },
  {
    id: 'log-4',
    time: '09:41',
    category: 'pipeline',
    message: '> 09:41 elevenlabs.tts ok · 1,842 credits ($0.34) -> narration_raw.mp3',
  },
  {
    id: 'log-5',
    time: '09:42',
    category: 'alerts',
    message: '> 09:42 zernio.queue ZERNIO_AUTH_401 · Upload bearer token expired at 09:40 UTC',
  },
  {
    id: 'log-6',
    time: '14:20',
    category: 'business',
    message: '> 14:20 follow.up day 3 · SMS check-in armed for quiet quote #104',
  },
  {
    id: 'log-7',
    time: '16:05',
    category: 'business',
    message: '> 16:05 invoice.send ok · Stripe payment link sent ($1,240 settled today)',
  },
];

export interface BusinessSummaryMetricSpec {
  id: 'sales' | 'gross' | 'churn';
  label: string;
  value: string;
  caption: string;
  trend: string;
  tone: 'emerald' | 'blue' | 'amber';
}

export interface BusinessPeriodSummarySpec {
  id: BusinessPeriod;
  shortLabel: string;
  periodLabel: string;
  metrics: [BusinessSummaryMetricSpec, BusinessSummaryMetricSpec, BusinessSummaryMetricSpec];
  breakdown: {
    jobsBooked: number;
    avgTicket: string;
    collectedPayments: string;
    pendingInvoices: string;
    activeClients: number;
    winBacks: number;
    topChannel: string;
  };
}

export const BUSINESS_SUMMARY_PERIODS: Record<BusinessPeriod, BusinessPeriodSummarySpec> = {
  today: {
    id: 'today',
    shortLabel: 'Today',
    periodLabel: 'Today',
    metrics: [
      {
        id: 'sales',
        label: 'Sales',
        value: '$1,240',
        caption: 'Total sales',
        trend: '+8%',
        tone: 'emerald',
      },
      {
        id: 'gross',
        label: 'Gross',
        value: '$980',
        caption: 'Gross before expenses',
        trend: '79% margin',
        tone: 'blue',
      },
      {
        id: 'churn',
        label: 'Churn',
        value: '0.0%',
        caption: 'Customer churn',
        trend: 'Steady',
        tone: 'amber',
      },
    ],
    breakdown: {
      jobsBooked: 3,
      avgTicket: '$413',
      collectedPayments: '$980',
      pendingInvoices: '$260',
      activeClients: 248,
      winBacks: 1,
      topChannel: 'Google Search (#2 Local)',
    },
  },
  '7d': {
    id: '7d',
    shortLabel: '7D',
    periodLabel: 'Last 7 Days',
    metrics: [
      {
        id: 'sales',
        label: 'Sales',
        value: '$5,890',
        caption: 'Total sales',
        trend: '+11%',
        tone: 'emerald',
      },
      {
        id: 'gross',
        label: 'Gross',
        value: '$4,650',
        caption: 'Gross before expenses',
        trend: '79% margin',
        tone: 'blue',
      },
      {
        id: 'churn',
        label: 'Churn',
        value: '1.2%',
        caption: 'Customer churn',
        trend: '-0.3% better',
        tone: 'amber',
      },
    ],
    breakdown: {
      jobsBooked: 15,
      avgTicket: '$393',
      collectedPayments: '$5,340',
      pendingInvoices: '$550',
      activeClients: 248,
      winBacks: 4,
      topChannel: '24/7 Auto-Reply (8s)',
    },
  },
  '30d': {
    id: '30d',
    shortLabel: '30D',
    periodLabel: 'Last 30 Days',
    metrics: [
      {
        id: 'sales',
        label: 'Sales',
        value: '$18,450',
        caption: 'Total sales',
        trend: '+14% vs prior',
        tone: 'emerald',
      },
      {
        id: 'gross',
        label: 'Gross',
        value: '$14,600',
        caption: 'Gross before expenses',
        trend: '79% margin',
        tone: 'blue',
      },
      {
        id: 'churn',
        label: 'Churn',
        value: '2.4%',
        caption: 'Customer churn',
        trend: '-0.6% better',
        tone: 'amber',
      },
    ],
    breakdown: {
      jobsBooked: 48,
      avgTicket: '$384',
      collectedPayments: '$17,120',
      pendingInvoices: '$1,330',
      activeClients: 248,
      winBacks: 11,
      topChannel: 'Google Maps + Auto-Reply',
    },
  },
};

export const BUSINESS_SUMMARY_METRICS = BUSINESS_SUMMARY_PERIODS['30d'].metrics;

export interface ScenarioPresetSpec {
  id: ScenarioPresetId;
  label: string;
  badge: string;
  description: string;
  salesMultiplier: number;
  dailySpendUsd: number;
  spendCapUsd: number;
  zernioHealthy: boolean;
  pipelineAllDone: boolean;
  approvals: ApprovalItem[];
}

export const INITIAL_SERVICES_HEALTH: ServiceHealthItem[] = [
  { id: 'antigravity', label: 'Google Antigravity', role: 'Local PC Orchestrator', status: 'healthy', detail: 'F:\\WAWAGENTIC synced ok', latencyMs: 12 },
  { id: 'claude', label: 'Claude Code API', role: 'Main Execution Engine', status: 'healthy', detail: 'Connected to Sonnet 3.5', latencyMs: 240 },
  { id: 'stripe', label: 'Stripe Billing', role: 'Instant Invoicing & Pay Links', status: 'healthy', detail: 'Live webhooks active', latencyMs: 180 },
  { id: 'twilio', label: 'Twilio SMS & Voice', role: '24/7 Auto-Reply & Quoting', status: 'healthy', detail: 'SMS gateway online', latencyMs: 145 },
  { id: 'elevenlabs', label: 'ElevenLabs TTS', role: 'Voice Narration & Audio', status: 'healthy', detail: '1,842 credits available', latencyMs: 310 },
  { id: 'zernio', label: 'Zernio Upload API', role: 'Social & Directory Publisher', status: 'warning', detail: 'Token 401 Unauthorized (Needs Relogin)', latencyMs: 820 },
];

export const NORMAL_APPROVAL_ITEMS: ApprovalItem[] = [
  {
    id: 'appr-quote-104',
    title: 'Custom Commercial Quote #104 — $2,450',
    department: '02 SALES',
    amountOrImpact: '$2,450 job',
    summary: 'Commercial boiler replacement quote prepared for Northside Bakery; ready for instant Stripe + PDF dispatch.',
    status: 'pending',
    requestedAt: '14:15 UTC',
  },
  {
    id: 'appr-meta-boost',
    title: 'Meta Retargeting Ad Budget Boost — +$150/wk',
    department: '01 MARKETING',
    amountOrImpact: '+$150 / wk',
    summary: 'Ad Watcher spotted 5.2x ROAS on local winter emergency campaign and recommends scaling budget.',
    status: 'pending',
    requestedAt: '15:02 UTC',
  },
];

export const SURGE_APPROVAL_ITEMS: ApprovalItem[] = [
  ...NORMAL_APPROVAL_ITEMS,
  {
    id: 'appr-quote-108',
    title: 'Multi-Unit HVAC Retrofit Quote #108 — $6,800',
    department: '02 SALES',
    amountOrImpact: '$6,800 job',
    summary: 'High-ticket property manager request scored 98/100 urgency; awaiting final margin sign-off.',
    status: 'pending',
    requestedAt: '15:24 UTC',
  },
  {
    id: 'appr-sms-blast',
    title: 'SMS Weather Surge Alert (340 Past Clients)',
    department: '01 MARKETING',
    amountOrImpact: '340 recipients',
    summary: 'Freeze warning campaign drafted for past boiler clients via Twilio SMS.',
    status: 'pending',
    requestedAt: '15:39 UTC',
  },
  {
    id: 'appr-overtime-route',
    title: 'Enable Weekend Emergency Dispatch Surcharge',
    department: '03 OPERATIONS',
    amountOrImpact: '+25% weekend rate',
    summary: 'Job Router proposes weekend emergency pricing rule due to 14 inbound urgent inquiries.',
    status: 'pending',
    requestedAt: '15:51 UTC',
  },
];

export const SCENARIO_PRESETS: Record<ScenarioPresetId, ScenarioPresetSpec> = {
  normal: {
    id: 'normal',
    label: 'Normal Operations (Default)',
    badge: '$18,450 · 2 Approvals',
    description:
      'Standard operating day: $18,450 30D sales, 2 approvals waiting on Boss Wawie, and Zernio 401 blocked on the Python pipeline.',
    salesMultiplier: 1,
    dailySpendUsd: 4.2,
    spendCapUsd: 15,
    zernioHealthy: false,
    pipelineAllDone: false,
    approvals: NORMAL_APPROVAL_ITEMS,
  },
  peak: {
    id: 'peak',
    label: 'All Systems Green (Peak Day)',
    badge: '$24,900 · 0 Alerts',
    description:
      'Peak performance day: $24,900 30D sales, zero pending approvals, all APIs healthy, and Python pipeline 11/11 Published.',
    salesMultiplier: 24900 / 18450,
    dailySpendUsd: 6.1,
    spendCapUsd: 15,
    zernioHealthy: true,
    pipelineAllDone: true,
    approvals: [],
  },
  surge: {
    id: 'surge',
    label: 'High Lead Surge + Spend Alert',
    badge: '$31,200 · 92% Cap',
    description:
      'High-volume surge: $31,200 30D sales, 5 pending high-value approvals, and Daily AI Spend hitting 92% of cap ($13.80 / $15.00).',
    salesMultiplier: 31200 / 18450,
    dailySpendUsd: 13.8,
    spendCapUsd: 15,
    zernioHealthy: false,
    pipelineAllDone: false,
    approvals: SURGE_APPROVAL_ITEMS,
  },
};

function formatCurrencyUsd(amount: number): string {
  return `$${Math.round(amount).toLocaleString('en-US')}`;
}

export function getScenarioBusinessSummary(
  presetId: ScenarioPresetId,
  period: BusinessPeriod,
): BusinessPeriodSummarySpec {
  const base = BUSINESS_SUMMARY_PERIODS[period];
  if (presetId === 'normal') return base;
  const mult = SCENARIO_PRESETS[presetId].salesMultiplier;
  const rawSales = Number(base.metrics[0].value.replace(/[^0-9.]/g, ''));
  const rawGross = Number(base.metrics[1].value.replace(/[^0-9.]/g, ''));
  const nextSales = formatCurrencyUsd(rawSales * mult);
  const nextGross = formatCurrencyUsd(rawGross * mult);
  const trendSales =
    presetId === 'peak'
      ? period === '30d'
        ? '+35% peak'
        : '+24% peak'
      : period === '30d'
        ? '+69% surge'
        : '+48% surge';

  return {
    ...base,
    metrics: [
      { ...base.metrics[0], value: nextSales, trend: trendSales },
      { ...base.metrics[1], value: nextGross },
      presetId === 'peak'
        ? { ...base.metrics[2], value: period === 'today' ? '0.0%' : '1.1%', trend: 'Best-in-class' }
        : base.metrics[2],
    ],
    breakdown: {
      ...base.breakdown,
      jobsBooked: Math.round(base.breakdown.jobsBooked * mult),
      collectedPayments: formatCurrencyUsd(
        Number(base.breakdown.collectedPayments.replace(/[^0-9.]/g, '')) * mult,
      ),
    },
  };
}

export const ANTIGRAVITY_LOCAL_PATHS = [
  'F:\\WAWAGENTIC\\marketing',
  'F:\\WAWAGENTIC\\sales',
  'F:\\WAWAGENTIC\\operations',
];

export const DISPATCH_TASKS = [
  'Sync Morning Leads',
  'Generate Weekly Content Batch',
  'Audit Unpaid Invoices',
] as const;

export interface IntegrationInfoSpec {
  id: ToolSpriteId;
  name: string;
  role: string;
  department: string;
  endpoint: string;
  latencyMs: number;
  samplePayload: Record<string, unknown>;
}

export const TOOL_INTEGRATIONS: Record<ToolSpriteId, IntegrationInfoSpec> = {
  twilio: {
    id: 'twilio',
    name: 'Twilio SMS & Missed-Call',
    role: 'Sends instant missed-call texts and Day-3 follow-ups.',
    department: '02 SALES',
    endpoint: 'https://api.twilio.com/2010-04-01/Accounts/AC_WAW/Messages.json',
    latencyMs: 142,
    samplePayload: { to: '+1-555-0194', body: 'Hi Sarah, Thursday 10am works for your boiler check!', status: 'delivered' },
  },
  gmail: {
    id: 'gmail',
    name: 'Gmail Business Inbox',
    role: 'Reads incoming client emails and stages reply drafts by 8:00 AM.',
    department: '03 OPERATIONS',
    endpoint: 'https://gmail.googleapis.com/gmail/v1/users/me/messages',
    latencyMs: 118,
    samplePayload: { needs_you: 3, drafted_replies: 14, archived_noise: 22 },
  },
  jobber: {
    id: 'jobber',
    name: 'Jobber Field Dispatch',
    role: 'Syncs active work orders, technician notes, and signed job sheets.',
    department: '03 OPERATIONS',
    endpoint: 'https://api.getjobber.com/api/graphql',
    latencyMs: 164,
    samplePayload: { active_work_orders: ['job_1041', 'job_1042', 'job_1043'], synced: true },
  },
  stripe: {
    id: 'stripe',
    name: 'Stripe Invoices & Payouts',
    role: 'Triggers instant payment links when jobs finish and reconciles margin.',
    department: '03 OPERATIONS',
    endpoint: 'https://api.stripe.com/v1/payment_links',
    latencyMs: 95,
    samplePayload: { settled_30d_usd: 18450, pending_invoices_usd: 1330, webhook_ok: true },
  },
  notion: {
    id: 'notion',
    name: 'Notion Editorial Calendar',
    role: 'Stores the 28-day marketing topic matrix and content approvals.',
    department: '01 MARKETING',
    endpoint: 'https://api.notion.com/v1/databases/editorial_nov',
    latencyMs: 188,
    samplePayload: { planned_days: 28, approved_topics: 12, workspace: 'WAWAGENTIC HQ' },
  },
  semrush: {
    id: 'semrush',
    name: 'SEMrush Local Keyword Radar',
    role: 'Audits local service keywords and competitor ranking shifts.',
    department: '01 MARKETING',
    endpoint: 'https://api.semrush.com/analytics/v1/',
    latencyMs: 210,
    samplePayload: { keyword: 'emergency boiler repair', position: 2, volume: 1900 },
  },
  canva: {
    id: 'canva',
    name: 'Canva Brand Templates',
    role: 'Generates social media post graphics from recent job photos.',
    department: '01 MARKETING',
    endpoint: 'https://api.canva.com/rest/v1/designs',
    latencyMs: 175,
    samplePayload: { template: 'Winter Boiler Check Promo', exported_png: true },
  },
  crm: {
    id: 'crm',
    name: 'WAWAGENTIC CRM Hub',
    role: 'Captures website quote forms and maintains unified client records.',
    department: '02 SALES',
    endpoint: 'local://wawagentic/db/crm_leads',
    latencyMs: 42,
    samplePayload: { active_leads: 18, median_reply_sec: 8, sync_ok: true },
  },
  calendar: {
    id: 'calendar',
    name: 'Google Calendar Dispatch',
    role: 'Reserves open technician slots automatically when leads confirm.',
    department: '02 SALES',
    endpoint: 'https://www.googleapis.com/calendar/v3/calendars/primary/events',
    latencyMs: 134,
    samplePayload: { next_booked: 'THU 10:00 AM', client: 'Sarah Jenkins', confirmed: true },
  },
  drive: {
    id: 'drive',
    name: 'Google Drive & Local PC Sync',
    role: 'Mirrors sorted job PDFs, quotes, and photos with SHA-256 verification.',
    department: '03 OPERATIONS',
    endpoint: 'F:\\WAWAGENTIC\\operations',
    latencyMs: 36,
    samplePayload: { sorted_files: 40, bins: ['/jobs', '/quotes', '/photos'] },
  },
  claude: {
    id: 'claude',
    name: 'Claude Main Execution Worker',
    role: 'Executes reasoning, drafting, and tool calls across all 24 workers.',
    department: 'CORE ENGINE',
    endpoint: 'https://api.anthropic.com/v1/messages',
    latencyMs: 290,
    samplePayload: { model: 'claude-3-7-sonnet', active_threads: 6, healthy: true },
  },
  slack: {
    id: 'slack',
    name: 'Slack Owner Alerts',
    role: 'Delivers the 8:00 AM morning brief and instant approval pings.',
    department: '03 OPERATIONS',
    endpoint: 'https://slack.com/api/chat.postMessage',
    latencyMs: 112,
    samplePayload: { channel: '#boss-wawie-brief', last_digest: '08:00 AM' },
  },
  sheets: {
    id: 'sheets',
    name: 'Google Sheets KPI Ledger',
    role: 'Appends daily sales, gross margin, and ad CPL rows automatically.',
    department: '03 OPERATIONS',
    endpoint: 'https://sheets.googleapis.com/v4/spreadsheets',
    latencyMs: 155,
    samplePayload: { rows_synced_today: 18, last_tab: 'Nov_2026_KPI' },
  },
  buffer: {
    id: 'buffer',
    name: 'Buffer Social Scheduler',
    role: 'Queues approved posts for Facebook, Instagram, and LinkedIn.',
    department: '01 MARKETING',
    endpoint: 'https://api.bufferapp.com/1/updates/create.json',
    latencyMs: 162,
    samplePayload: { queued_posts: 7, next_slot: '17:00 UTC' },
  },
  wordpress: {
    id: 'wordpress',
    name: 'WordPress Blog Publisher',
    role: 'Publishes SEO-checked local service guides directly to your website.',
    department: '01 MARKETING',
    endpoint: 'https://northsideplumbing.example/wp-json/wp/v2/posts',
    latencyMs: 245,
    samplePayload: { drafts_ready: 2, published_month: 8 },
  },
  meta: {
    id: 'meta',
    name: 'Meta Ads Manager',
    role: 'Monitors cost-per-lead ($41/lead) and pauses underperforming ads.',
    department: '01 MARKETING',
    endpoint: 'https://graph.facebook.com/v20.0/act_waw/insights',
    latencyMs: 204,
    samplePayload: { roas: 5.2, cpl_usd: 41, spend_today_usd: 48 },
  },
  pipedrive: {
    id: 'pipedrive',
    name: 'Pipedrive Deal Pipeline',
    role: 'Moves qualified leads cleanly from Quote Sent to Won.',
    department: '02 SALES',
    endpoint: 'https://api.pipedrive.com/v1/deals',
    latencyMs: 149,
    samplePayload: { open_deals: 12, won_this_week: 6 },
  },
  brain: {
    id: 'brain',
    name: 'WAW Lead Scoring Model',
    role: 'Evaluates job budget and urgency signals into a 0–100 score.',
    department: '02 SALES',
    endpoint: 'local://wawagentic/models/lead_scorer',
    latencyMs: 65,
    samplePayload: { latest_score: 92, top_signal: 'Boiler repair this week' },
  },
  gbusiness: {
    id: 'gbusiness',
    name: 'Google Business Profile',
    role: 'Tracks Maps #2 ranking and replies to local customer reviews.',
    department: '01 MARKETING',
    endpoint: 'https://mybusiness.googleapis.com/v4/locations',
    latencyMs: 170,
    samplePayload: { local_pack_rank: 2, avg_rating: 4.9 },
  },
  sha256: {
    id: 'sha256',
    name: 'SHA-256 File Integrity Guard',
    role: 'Prevents duplicate files from cluttering your shared Drive folders.',
    department: '03 OPERATIONS',
    endpoint: 'local://wawagentic/fs/hash_guard',
    latencyMs: 14,
    samplePayload: { verified_files: 40, duplicates_blocked: 3 },
  },
};

export function buildIntegrationInspectorItem(toolId: ToolSpriteId): InspectorItem {
  const spec = TOOL_INTEGRATIONS[toolId] ?? TOOL_INTEGRATIONS.stripe;
  return {
    id: `integration-${spec.id}`,
    title: spec.name,
    contextLabel: `Integration Inspector · ${spec.department}`,
    subtitle: spec.role,
    status: 'done',
    filePath: spec.endpoint,
    plainEnglishSummary: `${spec.name} connects WAWAGENTIC directly to your live business tools (${spec.department}). You can send a test ping below to verify the connection is responsive before workflows run.`,
    interactiveKind: 'integration-inspector',
    integrationId: spec.id,
    durationLabel: `${spec.latencyMs}ms latency`,
    costLabel: 'Connected',
    highlights: [
      { label: 'Connection Health', value: 'Connected ✓' },
      { label: 'Round-Trip Latency', value: `${spec.latencyMs} ms` },
      { label: 'Owning Team', value: spec.department },
      { label: 'Auth Mode', value: 'Token Verified' },
    ],
    payload: spec.samplePayload,
  };
}

export function buildBusinessMetricInspectorItem(
  period: BusinessPeriod,
  metricId: 'sales' | 'gross' | 'churn' | 'summary',
  presetId: ScenarioPresetId = 'normal',
): InspectorItem {
  const spec = getScenarioBusinessSummary(presetId, period);
  const [salesMetric, grossMetric, churnMetric] = spec.metrics;

  if (metricId === 'sales') {
    return {
      id: `biz-sales-${period}`,
      title: `Total Sales · ${salesMetric.value}`,
      contextLabel: `Financial Breakdown · ${spec.periodLabel}`,
      subtitle: 'All booked and invoiced customer revenue before refunds.',
      status: 'done',
      filePath: `F:\\WAWAGENTIC\\money\\sales_summary_${period}.json`,
      plainEnglishSummary:
        'Total Sales tracks every dollar booked and invoiced across your automated Sales and Operations workers. Instant 8-second lead replies and Day-3 follow-ups lift close rates without manual chasing.',
      durationLabel: spec.periodLabel,
      costLabel: salesMetric.trend,
      highlights: [
        { label: 'Total Sales', value: salesMetric.value },
        { label: 'Jobs Booked', value: `${spec.breakdown.jobsBooked} jobs` },
        { label: 'Average Job Value', value: spec.breakdown.avgTicket },
        { label: 'Top Lead Source', value: spec.breakdown.topChannel },
      ],
      payload: {
        period: spec.periodLabel,
        scenario: presetId,
        total_sales: salesMetric.value,
        trend: salesMetric.trend,
        jobs_booked: spec.breakdown.jobsBooked,
        average_ticket: spec.breakdown.avgTicket,
        top_channel: spec.breakdown.topChannel,
      },
    };
  }

  if (metricId === 'gross') {
    return {
      id: `biz-gross-${period}`,
      title: `Gross Before Expenses · ${grossMetric.value}`,
      contextLabel: `Financial Breakdown · ${spec.periodLabel}`,
      subtitle: 'Money kept after direct job materials & field payouts, before overhead.',
      status: 'done',
      filePath: `F:\\WAWAGENTIC\\money\\gross_margin_${period}.json`,
      plainEnglishSummary:
        'Gross Before Expenses shows how much cash your jobs generate after direct parts and technician time. WAWAGENTIC protects this 79% margin by routing high-value qualified jobs first.',
      durationLabel: spec.periodLabel,
      costLabel: grossMetric.trend,
      highlights: [
        { label: 'Gross Before Expenses', value: grossMetric.value },
        { label: 'Gross Margin', value: grossMetric.trend },
        { label: 'Collected via Stripe', value: spec.breakdown.collectedPayments },
        { label: 'Awaiting Payment', value: spec.breakdown.pendingInvoices },
      ],
      payload: {
        period: spec.periodLabel,
        scenario: presetId,
        gross_before_expenses: grossMetric.value,
        margin: grossMetric.trend,
        collected_payments: spec.breakdown.collectedPayments,
        pending_invoices: spec.breakdown.pendingInvoices,
      },
    };
  }

  if (metricId === 'churn') {
    return {
      id: `biz-churn-${period}`,
      title: `Customer Churn · ${churnMetric.value}`,
      contextLabel: `Retention Health · ${spec.periodLabel}`,
      subtitle: 'Share of recurring maintenance customers who canceled or paused.',
      status: 'done',
      filePath: `F:\\WAWAGENTIC\\money\\customer_retention_${period}.json`,
      plainEnglishSummary:
        'Customer Churn measures how many recurring maintenance plans paused or left. Automated check-in emails and fast 8 AM inbox triage keep churn steadily dropping.',
      durationLabel: spec.periodLabel,
      costLabel: churnMetric.trend,
      highlights: [
        { label: 'Customer Churn', value: churnMetric.value },
        { label: 'Trend', value: churnMetric.trend },
        { label: 'Active Customers', value: `${spec.breakdown.activeClients} active` },
        { label: 'Follow-Up Win-Backs', value: `${spec.breakdown.winBacks} saved` },
      ],
      payload: {
        period: spec.periodLabel,
        scenario: presetId,
        customer_churn: churnMetric.value,
        trend: churnMetric.trend,
        active_customers: spec.breakdown.activeClients,
        automated_win_backs: spec.breakdown.winBacks,
      },
    };
  }

  return {
    id: `biz-summary-${period}`,
    title: `Financial Breakdown (${spec.periodLabel})`,
    contextLabel: 'Revenue & Margin · Plain-English Why',
    subtitle: `Sales ${salesMetric.value} · Gross ${grossMetric.value} · Churn ${churnMetric.value}`,
    status: 'done',
    filePath: `F:\\WAWAGENTIC\\money\\business_summary_${period}.json`,
    plainEnglishSummary:
      'This summary combines live Stripe collections, Sales bookings, and recurring customer retention so you see business health in 5 seconds without opening spreadsheets.',
    durationLabel: spec.periodLabel,
    highlights: [
      { label: 'Total Sales', value: salesMetric.value },
      { label: 'Gross Before Expenses', value: grossMetric.value },
      { label: 'Customer Churn', value: churnMetric.value },
      { label: 'Collected via Stripe', value: spec.breakdown.collectedPayments },
    ],
    payload: {
      period: spec.periodLabel,
      scenario: presetId,
      sales_total: salesMetric.value,
      gross_before_expenses: grossMetric.value,
      customer_churn: churnMetric.value,
      jobs_booked: spec.breakdown.jobsBooked,
      collected_payments: spec.breakdown.collectedPayments,
    },
  };
}

export function buildOwnerApprovalInspectorItem(
  approvalsOrPending: ApprovalItem[] | boolean,
): InspectorItem {
  const approvals = Array.isArray(approvalsOrPending)
    ? approvalsOrPending
    : approvalsOrPending
      ? NORMAL_APPROVAL_ITEMS
      : [];
  const pendingCount = approvals.filter((a) => a.status === 'pending').length;
  const hasPendingApproval = pendingCount > 0;

  return {
    id: 'owner-approval-gate',
    title: 'Executive Approval Center',
    contextLabel: 'Boss Wawie · Human-in-the-Loop Gate',
    subtitle: hasPendingApproval
      ? `${pendingCount} decision${pendingCount === 1 ? '' : 's'} waiting for Boss Wawie sign-off before sending.`
      : 'All queued decisions have been reviewed and cleared.',
    status: hasPendingApproval ? 'pending' : 'done',
    filePath: 'F:\\WAWAGENTIC\\approvals\\boss_wawie_queue.json',
    plainEnglishSummary:
      'High-stakes actions like large custom quotes or ad budget increases pause here until Boss Wawie clicks Approve. Once approved, WAWAGENTIC executes immediately across Stripe, CRM, and Meta.',
    interactiveKind: 'approval-center',
    canApproveGate: hasPendingApproval,
    highlights: [
      {
        label: 'Queue Status',
        value: hasPendingApproval ? `${pendingCount} Needs Approval` : 'All Approved ✓',
      },
      { label: 'Top Pending Item', value: approvals.find((a) => a.status === 'pending')?.title.split('—')[0].trim() ?? 'None' },
      { label: 'Sales Team', value: 'Ready on OK' },
      { label: 'Operations', value: 'Running smoothly' },
    ],
    payload: {
      owner: 'BOSS WAWIE',
      pending_count: pendingCount,
      queue: approvals,
    },
  };
}

export function buildActivityFeedInspectorItem(logs: string[]): InspectorItem {
  return {
    id: 'macro-live-activity',
    title: 'System Logs & Raw JSON',
    contextLabel: 'WAWAGENTIC · Live Activity & Audit Stream',
    subtitle: `${logs.length} recent actions logged across Business & Python Pipeline.`,
    status: 'done',
    filePath: 'F:\\WAWAGENTIC\\logs\\live_activity_stream.log',
    plainEnglishSummary:
      'Every automated reply, file sort, invoice link, and pipeline step is recorded here in real time. Filter by Business, Pipeline, or Alerts or copy the raw JSON state for debugging.',
    interactiveKind: 'system-logs-json',
    durationLabel: `${logs.length} events`,
    highlights: [
      { label: 'Latest Event', value: logs[logs.length - 1] ?? 'No events yet' },
      { label: 'Active Workers', value: '24 running' },
      { label: 'Local Sync', value: 'F:\\WAWAGENTIC' },
      { label: 'Audit Mode', value: 'Deterministic JSON' },
    ],
    payload: {
      total_events: logs.length,
      recent_activity: logs,
    },
  };
}

export function buildAdminHealthInspectorItem(
  services: ServiceHealthItem[],
  dailySpendUsd: number,
  spendCapUsd: number,
): InspectorItem {
  const blockedCount = services.filter((s) => s.status !== 'healthy').length;
  const pct = Math.round((dailySpendUsd / Math.max(1, spendCapUsd)) * 100);
  return {
    id: 'admin-system-health',
    title: 'Admin System Health & Spend Guardrails',
    contextLabel: 'WAWAGENTIC Admin · APIs & Daily AI Spend Cap',
    subtitle: `${services.length - blockedCount}/${services.length} services healthy · $${dailySpendUsd.toFixed(2)} / $${spendCapUsd.toFixed(2)} daily spend (${pct}%)`,
    status: blockedCount > 0 ? 'failed' : pct >= 85 ? 'pending' : 'done',
    filePath: 'F:\\WAWAGENTIC\\config\\spend_guardrails.json',
    plainEnglishSummary:
      'Monitors every external API powering WAWAGENTIC and enforces a hard daily spending limit across Claude and ElevenLabs so runaway loops never surprise your bill.',
    interactiveKind: 'admin-health-spend',
    canRetryStep: blockedCount > 0,
    highlights: [
      { label: 'Healthy APIs', value: `${services.length - blockedCount} / ${services.length}` },
      { label: 'Daily AI Spend', value: `$${dailySpendUsd.toFixed(2)} / $${spendCapUsd.toFixed(2)}` },
      { label: 'Cap Usage', value: `${pct}%` },
      { label: 'Blocker', value: blockedCount > 0 ? 'Zernio Auth 401' : 'None ✓' },
    ],
    payload: {
      daily_spend_usd: dailySpendUsd,
      daily_spend_cap_usd: spendCapUsd,
      cap_utilization_pct: pct,
      services,
    },
  };
}

export const ECOSYSTEM_INSPECTOR_ITEMS: Record<string, InspectorItem> = {
  'macro-waw-orch': {
    id: 'macro-waw-orch',
    title: 'WAW · ANTIGRAVITY (AI MANAGER)',
    contextLabel: 'Local PC Orchestrator & Workspace Manager',
    subtitle: 'Google Antigravity · Local PC Orchestrator & Workspace Manager',
    status: 'done',
    filePath: 'F:\\WAWAGENTIC\\orchestrator\\waw_antigravity_brain.py',
    plainEnglishSummary:
      'Google Antigravity runs locally on your PC to manage all workspace files, synchronize team directories in F:\\WAWAGENTIC, and intelligently dispatch tasks to CLAUDE · MAIN WORKER across Marketing, Sales, and Operations.',
    interactiveKind: 'antigravity-dispatch',
    durationLabel: '3 local workspaces synced',
    costLabel: 'AI Manager active',
    highlights: [
      { label: 'Runtime Host', value: 'Google Antigravity (Local PC)' },
      { label: 'Daily Order', value: '01 MKT -> 02 SLS -> 03 OPS' },
      { label: 'Synced Folders', value: '3 / 3 Verified' },
      { label: 'Owner Gate', value: 'BOSS WAWIE · APPROVE' },
    ],
    payload: {
      manager: 'WAW · ANTIGRAVITY (AI MANAGER)',
      owner_gate: 'BOSS WAWIE · APPROVE',
      main_worker: 'CLAUDE · MAIN WORKER',
      local_workspaces: ANTIGRAVITY_LOCAL_PATHS,
      execution_sequence: ['01 MARKETING', '02 SALES', '03 OPERATIONS'],
    },
  },
  'macro-core': {
    id: 'macro-core',
    title: 'CLAUDE · MAIN WORKER',
    contextLabel: 'WAWAGENTIC Execution Engine',
    subtitle: 'Runs all 3 departments (24 AI Workers)',
    status: 'done',
    filePath: 'F:\\WAWAGENTIC\\orchestrator\\wawagentic_core_dispatcher.py',
    plainEnglishSummary:
      'Claude is the main execution worker that turns WAW’s daily plan into real customer replies, booked calendar slots, sorted Drive files, and Stripe invoices across all 24 worker roles.',
    interactiveKind: 'claude-engine',
    durationLabel: '24 workers active',
    costLabel: 'Tier 3 API healthy',
    highlights: [
      { label: 'API Tier', value: 'Anthropic Tier 3 · Healthy' },
      { label: 'Active Threads', value: '6 concurrent workers' },
      { label: 'Connected Tools', value: 'Twilio, Gmail, Jobber, Stripe' },
      { label: 'Teams Synced', value: '01 MKT · 02 SLS · 03 OPS' },
    ],
    payload: {
      hub: 'CLAUDE · MAIN WORKER',
      manager: 'WAW · ANTIGRAVITY',
      active_teams: ['01 MARKETING', '02 SALES', '03 OPERATIONS'],
      total_workers: 24,
      connected_apps: ['Twilio', 'Gmail', 'Jobber/Ops', 'Stripe'],
    },
  },
  'macro-customer-record': {
    id: 'macro-customer-record',
    title: 'CLIENT PROFILE BOOK',
    contextLabel: 'Shared Record · Every Team Sees One Profile',
    subtitle: 'Every team shares the exact same up-to-date customer history.',
    status: 'done',
    filePath: 'F:\\WAWAGENTIC\\db\\customer_record_unified.sqlite',
    plainEnglishSummary:
      'Instead of Marketing, Sales, and Operations keeping separate messy spreadsheets, every customer profile lives here so any worker knows past quotes, bookings, and invoices instantly.',
    durationLabel: 'Real-time sync',
    highlights: [
      { label: 'Sample Client', value: 'Sarah Jenkins' },
      { label: 'Sales Status', value: 'Booked THU 10:00' },
      { label: 'Marketing List', value: 'Subscribed (1,240)' },
      { label: 'Operations Job', value: 'job_1042.pdf' },
    ],
    payload: {
      record_id: 'cust_sarah_091',
      name: 'Sarah Jenkins',
      sales_stage: 'Booked THU 10:00',
      marketing_list: 'Subscribed (1,240)',
      operations_job: 'job_1042.pdf',
      invoice_status: 'pending_completion',
    },
  },
  'macro-marketing': {
    id: 'macro-marketing',
    title: '01 MARKETING TEAM',
    contextLabel: 'Department 01 · Brings In New Customers',
    subtitle: 'Runs your 28-day content calendar, Google rank, emails, and social ads.',
    status: 'done',
    filePath: 'departments/01_marketing_console.json',
    plainEnglishSummary:
      'Marketing runs first every morning to publish local SEO content, email past clients, and track Meta ad lead costs so new inquiries flow steadily into Sales.',
    durationLabel: '5 AI workers active',
    costLabel: '1,240 subscribers',
    highlights: [
      { label: 'Active Team', value: '5 Marketing Workers' },
      { label: 'Google Rank', value: '#2 Local Maps' },
      { label: 'Email List', value: '1,240 Subscribers' },
      { label: 'Connected Apps', value: 'Notion, SEMrush, Canva' },
    ],
    payload: {
      department: '01 MARKETING',
      workers: 5,
      channels: ['Monthly Content & Google Rank', 'Blog & Newsletter Sender', 'Social Media & Ad Tracker'],
      subscriber_count: 1240,
      local_rank: 2,
    },
  },
  'macro-sales': {
    id: 'macro-sales',
    title: '02 SALES TEAM',
    contextLabel: 'Department 02 · Turns Leads Into Booked Jobs',
    subtitle: 'Replies in 8 seconds, scores lead quality, sends quotes, and books slots.',
    status: 'done',
    filePath: 'departments/02_sales_conveyor.json',
    plainEnglishSummary:
      'Sales catches every new inquiry in 8 seconds, scores budget and urgency out of 100, books open calendar slots, and sends Day-3 follow-ups automatically.',
    durationLabel: '5 AI workers active',
    costLabel: '8s avg reply',
    highlights: [
      { label: 'Active Team', value: '5 Sales Workers' },
      { label: 'Response Speed', value: '8 seconds (24/7)' },
      { label: 'Lead Score', value: '92 / 100 Avg Fit' },
      { label: 'Connected Apps', value: 'CRM, Twilio, Calendar' },
    ],
    payload: {
      department: '02 SALES',
      workers: 5,
      stages: ['FORM', 'REPLY', 'QUALIFY', 'BOOK', 'FOLLOW-UP'],
      avg_reply_seconds: 8,
      latest_lead_score: 92,
    },
  },
  'macro-operations': {
    id: 'macro-operations',
    title: '03 OPERATIONS TEAM',
    contextLabel: 'Department 03 · Delivers Work & Collects Payment',
    subtitle: 'Sorts inbound emails, organizes 40+ job files, and sends daily profit decks.',
    status: 'done',
    filePath: 'departments/03_operations_sorter.json',
    plainEnglishSummary:
      'Operations clears your inbox overnight, prepares your 8:00 AM morning brief, deduplicates and sorts job files, and dispatches Stripe invoices as soon as work finishes.',
    durationLabel: '6 AI workers active',
    costLabel: '8:00 AM daily brief',
    highlights: [
      { label: 'Active Team', value: '6 Operations Workers' },
      { label: 'Inbox Triage', value: '3 Need You · 14 Drafted' },
      { label: 'Files Sorted', value: '40 files organized' },
      { label: 'Connected Apps', value: 'Gmail, Drive, Jobber, Stripe' },
    ],
    payload: {
      department: '03 OPERATIONS',
      workers: 6,
      inbox_trays: { needs_you: 3, drafted: 14, ignore: 22 },
      files_sorted: 40,
      daily_report_time: '08:00 AM',
    },
  },
  'macro-daily-report': buildBusinessMetricInspectorItem('30d', 'summary'),
};
