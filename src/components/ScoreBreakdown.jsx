import React from 'react';
import { Card, CardHeader, ProgressIndicator, Text } from '@ui5/webcomponents-react';

function ScoreRow({ label, value, max, color }) {
  const pct = Math.round((value / max) * 100);
  return (
    <div style={{ marginBottom: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
        <Text style={{ fontSize: '13px' }}>{label}</Text>
        <Text style={{ fontSize: '13px', fontWeight: 'bold' }}>{value} / {max}</Text>
      </div>
      <ProgressIndicator value={pct} valueState={color} />
    </div>
  );
}

export function ScoreBreakdown({ claim }) {
  if (!claim) return null;

  const days    = claim.ageingDays || 0;
  const amount  = parseFloat(claim.claimAmount) || 0;

  // Derive breakdown from stored score fields
  const ageScore  = days >= 30 ? 40 : days >= 21 ? 30 : days >= 14 ? 20 : days >= 7 ? 10 : 0;
  const valScore  = amount >= 100000 ? 30 : amount >= 50000 ? 20 : amount >= 20000 ? 10 : 5;
  const excScore  = {
    TransactionMismatch: 20, DuplicateClaim: 20, SLABreach: 20,
    PricingDispute: 15, MissingMasterData: 10, DocumentError: 10, Unowned: 10
  }[claim.exceptionType] || 0;
  const penalty   = (!claim.owner ? 5 : 0) + (!claim.businessPartner ? 5 : 0) +
                    (!claim.orderNumber ? 5 : 0) + (!claim.materialNumber ? 5 : 0);

  const stateFor = (v, max) => {
    const p = v / max;
    if (p >= 0.75) return 'Negative';
    if (p >= 0.4)  return 'Critical';
    return 'Positive';
  };

  return (
    <Card header={<CardHeader titleText="Risk Score Breakdown" subtitleText={`Total: ${claim.riskScore} / 100`} />}>
      <div style={{ padding: '1rem' }}>
        <ScoreRow label="Ageing Risk"      value={ageScore}  max={40} color={stateFor(ageScore, 40)} />
        <ScoreRow label="Financial Exposure" value={valScore} max={30} color={stateFor(valScore, 30)} />
        <ScoreRow label="Exception Type"   value={excScore}  max={20} color={stateFor(excScore, 20)} />
        <ScoreRow label="Data Completeness Penalty" value={penalty} max={20} color={penalty > 0 ? 'Critical' : 'Positive'} />
        <div style={{ marginTop: '8px', padding: '8px', background: '#f5f5f5', borderRadius: '4px' }}>
          <Text style={{ fontSize: '12px', color: '#666' }}>
            SLA: {days} / 14 days — {claim.slaBreached ? '⚠️ Breached' : '✅ Within SLA'}
          </Text>
        </div>
      </div>
    </Card>
  );
}
