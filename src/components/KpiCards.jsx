import React from 'react';
import { Card, CardHeader, NumericSideIndicator } from '@ui5/webcomponents-react';

function KpiCard({ title, value, unit, color, subtitle }) {
  return (
    <Card
      header={<CardHeader titleText={title} subtitleText={subtitle || ''} />}
      style={{ minWidth: '180px', flex: '1 1 180px' }}
    >
      <div style={{
        padding: '1rem',
        textAlign: 'center',
        fontSize: '2rem',
        fontWeight: 'bold',
        color: color || 'var(--sapBrandColor)'
      }}>
        {value}
        {unit && <span style={{ fontSize: '1rem', marginLeft: '4px', color: '#666' }}>{unit}</span>}
      </div>
    </Card>
  );
}

export function KpiCards({ kpis }) {
  if (!kpis) return null;
  const exposure = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 })
    .format(kpis.totalExposure || 0);
  const overdue  = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 })
    .format(kpis.overdueExposure || 0);

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '1.5rem' }}>
      <KpiCard
        title="Active Exceptions"
        value={kpis.totalExceptions}
        color={kpis.totalExceptions > 5 ? 'var(--sapNegativeColor)' : 'var(--sapBrandColor)'}
        subtitle={`HIGH: ${kpis.highRisk} | MED: ${kpis.mediumRisk} | LOW: ${kpis.lowRisk}`}
      />
      <KpiCard
        title="Total Exposure"
        value={exposure}
        color="#b00020"
        subtitle="Open claims only"
      />
      <KpiCard
        title="Avg Ageing"
        value={kpis.avgAgeingDays}
        unit="days"
        color={kpis.avgAgeingDays > 14 ? 'var(--sapCriticalColor)' : 'var(--sapPositiveColor)'}
        subtitle="Open claims"
      />
      <KpiCard
        title="SLA Adherence"
        value={`${kpis.slaAdherence}%`}
        color={kpis.slaAdherence >= 75 ? 'var(--sapPositiveColor)' : 'var(--sapNegativeColor)'}
        subtitle="Within 14-day window"
      />
      <KpiCard
        title="First-Pass Yield"
        value={`${kpis.firstPassYield}%`}
        color={kpis.firstPassYield >= 80 ? 'var(--sapPositiveColor)' : 'var(--sapCriticalColor)'}
        subtitle="Resolved without escalation"
      />
      <KpiCard
        title="Overdue Exposure"
        value={overdue}
        color="var(--sapNegativeColor)"
        subtitle="Beyond SLA threshold"
      />
    </div>
  );
}
