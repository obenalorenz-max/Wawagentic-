import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BRANCH_SPOTLIGHT_SPECS,
  getDepartmentSpotlightSpecs,
  getSpotlightSpecById,
} from './spotlightBranches';
import { getTierDisplayLabel } from '../components/AgentBadge';
import {
  buildActivityFeedInspectorItem,
  buildBusinessMetricInspectorItem,
  buildOwnerApprovalInspectorItem,
  BUSINESS_SUMMARY_METRICS,
  BUSINESS_SUMMARY_PERIODS,
  ECOSYSTEM_INSPECTOR_ITEMS,
} from './ecosystemData';

test('getTierDisplayLabel translates technical tier codes into plain-English owner roles', () => {
  assert.equal(getTierDisplayLabel('ORCH'), 'AI MANAGER');
  assert.equal(getTierDisplayLabel('ENGINE'), 'MAIN WORKER');
  assert.equal(getTierDisplayLabel('HYD'), 'STRATEGY');
  assert.equal(getTierDisplayLabel('NEON'), 'AUTO-TASK');
});

test('BRANCH_SPOTLIGHT_SPECS covers all 9 branches in exact business order (Marketing -> Sales -> Operations)', () => {
  assert.equal(BRANCH_SPOTLIGHT_SPECS.length, 9);

  const mkt = getDepartmentSpotlightSpecs('marketing');
  const sales = getDepartmentSpotlightSpecs('sales');
  const ops = getDepartmentSpotlightSpecs('operations');

  assert.equal(mkt.length, 3);
  assert.equal(sales.length, 3);
  assert.equal(ops.length, 3);

  assert.deepEqual(
    mkt.map((s) => s.title),
    [
      'Monthly Content & Google Rank',
      'Blog & Newsletter Sender',
      'Social Media & Ad Tracker',
    ],
  );
  assert.deepEqual(
    sales.map((s) => s.title),
    [
      '24/7 Auto-Reply & Quote Sender',
      'Smart Customer Scorer',
      'Auto-Calendar & Follow-Up',
    ],
  );
  assert.deepEqual(
    ops.map((s) => s.title),
    [
      'Smart Email Sorter & 8 AM Brief',
      'Auto File Organizer & Job Sorter',
      'Auto-Invoicing & Daily Profit Summary',
    ],
  );
});

test('every spotlight branch maps to non-empty widgetIds and plain-English How It Works guidance', () => {
  for (const spec of BRANCH_SPOTLIGHT_SPECS) {
    const lookedUp = getSpotlightSpecById(spec.id);
    assert.ok(lookedUp);
    assert.equal(lookedUp.id, spec.id);
    assert.ok(spec.widgetIds.length >= 1 && spec.widgetIds.length <= 2);
    assert.equal(spec.howItWorksSteps.length, 3);
    assert.ok(spec.howItWorksTitle.length > 10);
    assert.ok(spec.businessOutcome.length > 10);
  }

  assert.equal(getSpotlightSpecById(null), null);
  assert.equal(getSpotlightSpecById(undefined), null);
});

test('spotlight widget pairings match exact single-animation specification', () => {
  assert.deepEqual(getSpotlightSpecById('sub-mkt-planner-seo')?.widgetIds, [
    'mkt-widget-the-month',
    'mkt-widget-seo-local',
  ]);
  assert.deepEqual(getSpotlightSpecById('sub-mkt-content-email')?.widgetIds, [
    'mkt-widget-content-engine',
    'mkt-widget-emails',
  ]);
  assert.deepEqual(getSpotlightSpecById('sub-mkt-social-ads')?.widgetIds, [
    'mkt-widget-social',
    'mkt-widget-pipeline',
  ]);
  assert.deepEqual(getSpotlightSpecById('sub-sales-reply-quote')?.widgetIds, [
    'sales-widget-instant-reply',
  ]);
  assert.deepEqual(getSpotlightSpecById('sub-sales-qualifier')?.widgetIds, [
    'sales-widget-qualify',
  ]);
  assert.deepEqual(getSpotlightSpecById('sub-sales-booker-followup')?.widgetIds, [
    'sales-widget-book',
    'sales-widget-lifecycle',
  ]);
  assert.deepEqual(getSpotlightSpecById('sub-ops-inbox-briefer')?.widgetIds, [
    'ops-widget-inbox',
    'ops-widget-morning',
  ]);
  assert.deepEqual(getSpotlightSpecById('sub-ops-files-router')?.widgetIds, [
    'ops-widget-files',
  ]);
  assert.deepEqual(getSpotlightSpecById('sub-ops-invoice-kpi')?.widgetIds, [
    'ops-widget-daily-report',
  ]);
});

test('macro inspector items expose plain-English titles for non-technical owners', () => {
  assert.equal(ECOSYSTEM_INSPECTOR_ITEMS['macro-waw-orch']?.title, 'WAW · ANTIGRAVITY (AI MANAGER)');
  assert.equal(ECOSYSTEM_INSPECTOR_ITEMS['macro-core']?.title, 'CLAUDE · MAIN WORKER');
  assert.equal(ECOSYSTEM_INSPECTOR_ITEMS['macro-customer-record']?.title, 'CLIENT PROFILE BOOK');
  assert.equal(ECOSYSTEM_INSPECTOR_ITEMS['macro-daily-report']?.title, 'Business Summary (Last 30 Days)');
});

test('BUSINESS_SUMMARY_METRICS defines direct plain-English money earned figures', () => {
  assert.deepEqual(
    BUSINESS_SUMMARY_METRICS.map((m) => ({ label: m.label, value: m.value, caption: m.caption })),
    [
      { label: 'Sales', value: '$18,450', caption: 'Total sales' },
      { label: 'Gross', value: '$14,600', caption: 'Gross before expenses' },
      { label: 'Churn', value: '2.4%', caption: 'Customer churn' },
    ],
  );
});

test('BUSINESS_SUMMARY_PERIODS and inspector builders generate distinct customer breakdowns', () => {
  assert.equal(BUSINESS_SUMMARY_PERIODS.today.metrics[0].value, '$1,280');
  assert.equal(BUSINESS_SUMMARY_PERIODS['7d'].metrics[0].value, '$4,820');
  assert.equal(BUSINESS_SUMMARY_PERIODS['30d'].metrics[0].value, '$18,450');

  const salesDrawer = buildBusinessMetricInspectorItem('30d', 'sales');
  assert.ok(salesDrawer.title.includes('$18,450'));
  assert.equal(salesDrawer.highlights?.length, 4);

  const grossDrawer = buildBusinessMetricInspectorItem('30d', 'gross');
  assert.ok(grossDrawer.title.includes('$14,600'));

  const churnDrawer = buildBusinessMetricInspectorItem('30d', 'churn');
  assert.ok(churnDrawer.title.includes('2.4%'));

  const pendingGate = buildOwnerApprovalInspectorItem(true);
  assert.equal(pendingGate.canApproveGate, true);
  assert.equal(pendingGate.status, 'pending');

  const clearGate = buildOwnerApprovalInspectorItem(false);
  assert.equal(clearGate.canApproveGate, false);
  assert.equal(clearGate.status, 'done');

  const feed = buildActivityFeedInspectorItem(['> 16:05 invoice.send ok']);
  assert.equal(feed.highlights?.[0].value, '> 16:05 invoice.send ok');
});
