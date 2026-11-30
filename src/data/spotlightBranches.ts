import type { BrainTier } from '../components/AgentBadge';
import type {
  DepartmentKey,
  SpotlightBranchId,
  ToolSpriteId,
} from '../types/pipeline';

export interface BranchSpotlightSpec {
  id: SpotlightBranchId;
  department: DepartmentKey;
  departmentTitle: string;
  agentId: string;
  widgetIds: string[];
  title: string;
  tiers: BrainTier[];
  subtitle: string;
  tools: ToolSpriteId[];
  howItWorksTitle: string;
  howItWorksSummary: string;
  howItWorksSteps: [string, string, string];
  businessOutcome: string;
  top: number;
  centerY: number;
}

export const BRANCH_SPOTLIGHT_SPECS: BranchSpotlightSpec[] = [
  // 01 MARKETING
  {
    id: 'sub-mkt-planner-seo',
    department: 'marketing',
    departmentTitle: '01 Marketing',
    agentId: 'mkt-local-seo',
    widgetIds: ['mkt-widget-the-month', 'mkt-widget-seo-local'],
    title: 'Monthly Content & Google Rank',
    tiers: ['HYD'],
    subtitle: 'Plans 28-day calendar & Google Maps rank',
    tools: ['notion', 'semrush', 'gbusiness'],
    howItWorksTitle: 'Keeps your calendar full and your business near #1 on Google Maps',
    howItWorksSummary:
      'Plans every blog, email, and social post for the next 28 days, while tracking your local Google Maps ranking against nearby competitors.',
    howItWorksSteps: [
      'Builds a balanced 28-day schedule across social, email, and search posts.',
      'Checks local competitor rankings on Google Maps and Search every day.',
      'Flags high-opportunity local keywords so customers find you first.',
    ],
    businessOutcome: 'Steady stream of local search traffic without manual planning',
    top: 18,
    centerY: 44,
  },
  {
    id: 'sub-mkt-content-email',
    department: 'marketing',
    departmentTitle: '01 Marketing',
    agentId: 'mkt-email-writer',
    widgetIds: ['mkt-widget-content-engine', 'mkt-widget-emails'],
    title: 'Blog & Newsletter Sender',
    tiers: ['HYD'],
    subtitle: 'Writes guides & emails 1,240 subscribers',
    tools: ['claude', 'crm'],
    howItWorksTitle: 'Turns your business know-how into helpful guides and customer newsletters',
    howItWorksSummary:
      'Drafts helpful seasonal articles and sends tailored check-in newsletters to your 1,240 past customers so they book with you again.',
    howItWorksSteps: [
      'Picks the right topic from your plan and drafts a clear, helpful guide.',
      'Personalizes email updates for past customers in your contact list.',
      'Broadcasts to 1,240+ subscribers and tracks who opens and replies.',
    ],
    businessOutcome: 'Repeat bookings from past customers every single month',
    top: 75,
    centerY: 101,
  },
  {
    id: 'sub-mkt-social-ads',
    department: 'marketing',
    departmentTitle: '01 Marketing',
    agentId: 'mkt-social-poster',
    widgetIds: ['mkt-widget-social', 'mkt-widget-pipeline'],
    title: 'Social Media & Ad Tracker',
    tiers: ['NEON'],
    subtitle: 'Auto-posts graphics & watches Meta ads',
    tools: ['canva', 'buffer', 'meta'],
    howItWorksTitle: 'Publishes social posts automatically and watches your ad budget',
    howItWorksSummary:
      'Formats Canva visuals into scheduled posts across Facebook and Instagram, while checking that your paid ads bring in leads at a healthy cost.',
    howItWorksSteps: [
      'Pulls fresh job photos and branded Canva templates into your queue.',
      'Publishes scheduled posts to Facebook, Instagram, and Buffer.',
      'Monitors ad lead cost (£41/lead) and shifts budget toward top performers.',
    ],
    businessOutcome: 'Active social presence and zero wasted ad spend',
    top: 132,
    centerY: 158,
  },

  // 02 SALES
  {
    id: 'sub-sales-reply-quote',
    department: 'sales',
    departmentTitle: '02 Sales',
    agentId: 'sales-instant-reply',
    widgetIds: ['sales-widget-instant-reply'],
    title: '24/7 Auto-Reply & Quote Sender',
    tiers: ['NEON'],
    subtitle: 'Replies in 8 sec & sends price quotes',
    tools: ['claude', 'crm', 'pipedrive'],
    howItWorksTitle: 'Replies to every new website inquiry in 8 seconds—day or night',
    howItWorksSummary:
      'Reads the customer’s quote form, writes a warm human-sounding response mentioning their exact job, and prepares a clean quote before competitors even see the email.',
    howItWorksSteps: [
      'Captures new website quote requests the instant a customer hits Submit.',
      'Sends a natural, personalized reply in ~8 seconds with available times.',
      'Logs the quote and job details straight into your sales pipeline.',
    ],
    businessOutcome: 'Win more jobs simply by being the first trusted business to reply',
    top: 204,
    centerY: 230,
  },
  {
    id: 'sub-sales-qualifier',
    department: 'sales',
    departmentTitle: '02 Sales',
    agentId: 'sales-lead-qualifier',
    widgetIds: ['sales-widget-qualify'],
    title: 'Smart Customer Scorer',
    tiers: ['HYD'],
    subtitle: 'Scores lead budget & urgency (Score 92)',
    tools: ['brain', 'crm'],
    howItWorksTitle: 'Weighs job size and urgency so you focus on your best customers first',
    howItWorksSummary:
      'Evaluates each inquiry’s budget range and timeline—like a £2–3K boiler job needed this week—and assigns a clear 0–100 priority score.',
    howItWorksSteps: [
      'Reads job details for estimated budget (£2–3K) and urgency (This Week).',
      'Balances both signals to calculate a clear priority score (Score 92).',
      'Highlights top-priority leads so high-value jobs never wait in line.',
    ],
    businessOutcome: 'Spend time on serious, ready-to-book customers first',
    top: 261,
    centerY: 287,
  },
  {
    id: 'sub-sales-booker-followup',
    department: 'sales',
    departmentTitle: '02 Sales',
    agentId: 'sales-call-booker',
    widgetIds: ['sales-widget-book', 'sales-widget-lifecycle'],
    title: 'Auto-Calendar & Follow-Up',
    tiers: ['NEON'],
    subtitle: 'Books calendar slots & sends Day-3 texts',
    tools: ['calendar', 'twilio'],
    howItWorksTitle: 'Books open calendar times automatically and nudges quiet leads',
    howItWorksSummary:
      'Locks confirmed appointment slots onto your team calendar and tracks every inquiry along a continuous loop so no quote is ever forgotten.',
    howItWorksSteps: [
      'Checks your real-time calendar for open slots and reserves Thursday 10:00.',
      'Tracks every lead through Inquiry -> Reply -> Qualify -> Book -> Follow-Up.',
      'Sends a polite Day-3 check-in text if a customer hasn’t replied yet.',
    ],
    businessOutcome: 'Full weekly schedule without back-and-forth phone tag',
    top: 318,
    centerY: 344,
  },

  // 03 OPERATIONS
  {
    id: 'sub-ops-inbox-briefer',
    department: 'operations',
    departmentTitle: '03 Operations',
    agentId: 'ops-inbox-triage',
    widgetIds: ['ops-widget-inbox', 'ops-widget-morning'],
    title: 'Smart Email Sorter & 8 AM Brief',
    tiers: ['NEON', 'HYD'],
    subtitle: 'Sorts inbox & prepares 8:00 AM briefing',
    tools: ['gmail', 'claude'],
    howItWorksTitle: 'Clears inbox clutter overnight and hands you a 3-item priority list at 8 AM',
    howItWorksSummary:
      'Sorts incoming emails into Needs You, Drafted Replies, and Ignore—then prepares 14 ready-to-send replies before you start your workday.',
    howItWorksSteps: [
      'Diverts every incoming email into Needs You (3), Drafted (14), or Ignore (22).',
      'Writes polite reply drafts overnight for routine scheduling and pricing emails.',
      'Delivers your crisp 8:00 AM morning briefing so you start the day ahead.',
    ],
    businessOutcome: 'Zero morning inbox overwhelm—review 3 urgent items and go',
    top: 390,
    centerY: 416,
  },
  {
    id: 'sub-ops-files-router',
    department: 'operations',
    departmentTitle: '03 Operations',
    agentId: 'ops-file-sorter',
    widgetIds: ['ops-widget-files'],
    title: 'Auto File Organizer & Job Sorter',
    tiers: ['NEON'],
    subtitle: 'Sorts 40 files into Jobs, Quotes & Photos',
    tools: ['drive', 'jobber'],
    howItWorksTitle: 'Automatically files every PDF, quote, and job photo into the right folder',
    howItWorksSummary:
      'Removes duplicate attachments, organizes 40+ incoming documents by job, date, or customer name, and keeps field work orders synced.',
    howItWorksSteps: [
      'Scans incoming PDFs and site photos to catch and skip duplicates.',
      'Files each document neatly into /jobs, /quotes, or /photos folders.',
      'Syncs signed job sheets with your field service schedule automatically.',
    ],
    businessOutcome: 'Every quote, invoice, and site photo is always easy to find',
    top: 447,
    centerY: 473,
  },
  {
    id: 'sub-ops-invoice-kpi',
    department: 'operations',
    departmentTitle: '03 Operations',
    agentId: 'ops-kpi-reporter',
    widgetIds: ['ops-widget-daily-report'],
    title: 'Auto-Invoicing & Daily Profit Summary',
    tiers: ['NEON', 'HYD'],
    subtitle: 'Sends Stripe invoices & daily profit deck',
    tools: ['stripe', 'sheets', 'slack'],
    howItWorksTitle: 'Sends invoices when jobs finish and delivers your daily profit scorecard',
    howItWorksSummary:
      'Triggers Stripe payment links on job completion and compiles leads, completed jobs, money collected (£8,420), and ad performance onto one clear scorecard.',
    howItWorksSteps: [
      'Sends Stripe payment links immediately when field teams mark a job done.',
      'Totals daily Leads (18), Jobs Done (11), Money In (£8,420), and Ad Cost.',
      'Places the visual summary right on your desk via Slack and Sheets.',
    ],
    businessOutcome: 'Faster cash flow and crystal-clear visibility into daily profit',
    top: 504,
    centerY: 530,
  },
];

export function getSpotlightSpecById(
  id: SpotlightBranchId | null | undefined,
): BranchSpotlightSpec | null {
  if (!id) return null;
  return BRANCH_SPOTLIGHT_SPECS.find((spec) => spec.id === id) ?? null;
}

export function getDepartmentSpotlightSpecs(
  department: DepartmentKey,
): BranchSpotlightSpec[] {
  return BRANCH_SPOTLIGHT_SPECS.filter((spec) => spec.department === department);
}
