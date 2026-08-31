import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Title, Text, Card, CardHeader, Button, ObjectStatus, Link,
  Table, TableHeaderRow, TableHeaderCell, TableRow, TableCell,
  FlexBox, Label
} from '@ui5/webcomponents-react';
import { RiskBadge } from '../components/RiskBadge.jsx';
import { ProcessTimeline } from '../components/ProcessTimeline.jsx';
import { ActionPanel } from '../components/ActionPanel.jsx';
import { ScoreBreakdown } from '../components/ScoreBreakdown.jsx';
import { getClaimById } from '../services/api.js';

function DetailRow({ label, value }) {
  return (
    <div style={{ display: 'flex', gap: '8px', padding: '6px 0', borderBottom: '1px solid #eee' }}>
      <Label style={{ minWidth: '160px', color: '#666', fontSize: '13px' }}>{label}</Label>
      <Text style={{ fontSize: '13px' }}>{value || '—'}</Text>
    </div>
  );
}

const SEVERITY_STATE = {
  Critical: 'Negative', High: 'Negative', Medium: 'Critical', Low: 'Information', Info: 'Positive'
};

export default function ClaimDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [claim,   setClaim]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    getClaimById(id)
      .then(setClaim)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <div style={{ padding: '2rem' }}>Loading…</div>;
  if (error)   return <div style={{ padding: '2rem', color: 'red' }}>Error: {error}</div>;
  if (!claim)  return <div style={{ padding: '2rem' }}>Claim not found.</div>;

  const fmt = v => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(v || 0);
  const logs = claim.exceptions || [];

  return (
    <div style={{ padding: '1.5rem', maxWidth: '1400px', margin: '0 auto' }}>

      {/* Header */}
      <FlexBox alignItems="Center" style={{ marginBottom: '1.5rem', gap: '12px', flexWrap: 'wrap' }}>
        <Button design="Transparent" onClick={() => navigate(-1)}>← Back</Button>
        <Title level="H2">{claim.claimNumber}</Title>
        <RiskBadge level={claim.riskLevel} />
        <ObjectStatus state={
          claim.status === 'Resolved' ? 'Positive' :
          claim.status === 'Escalated' ? 'Negative' :
          claim.status === 'InProgress' ? 'Information' : 'None'
        }>
          {claim.status}
        </ObjectStatus>
        {claim.slaBreached && <ObjectStatus state="Negative" showDefaultIcon>SLA Breached</ObjectStatus>}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
          {claim.sapGuiLink && (
            <Button design="Default" onClick={() => window.open(claim.sapGuiLink, '_blank')}>
              Open in SAP GUI
            </Button>
          )}
          {claim.fioriClaimLink && (
            <Button design="Default" onClick={() => window.open(claim.fioriClaimLink, '_blank')}>
              Open in Fiori
            </Button>
          )}
        </div>
      </FlexBox>

      {/* Process Timeline */}
      <Card header={<CardHeader titleText="Process Stage" />} style={{ marginBottom: '1.5rem' }}>
        <div style={{ padding: '0 1rem' }}>
          <ProcessTimeline currentStage={claim.processStage} />
        </div>
      </Card>

      {/* Two-column layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>

        {/* Claim Details */}
        <Card header={<CardHeader titleText="Claim Details" />}>
          <div style={{ padding: '1rem' }}>
            <DetailRow label="Claim Number"     value={claim.claimNumber} />
            <DetailRow label="Claim Date"       value={claim.claimDate} />
            <DetailRow label="Warranty End"     value={claim.warrantyEndDate} />
            <DetailRow label="Amount"           value={fmt(claim.claimAmount)} />
            <DetailRow label="Currency"         value={claim.currency} />
            <DetailRow label="Company Code"     value={claim.companyCode} />
            <DetailRow label="Plant"            value={claim.plant} />
            <DetailRow label="Sales Org"        value={claim.salesOrg} />
            <DetailRow label="Business Partner" value={`${claim.businessPartner} – ${claim.businessPartnerName}`} />
            <DetailRow label="Material"         value={`${claim.materialNumber} – ${claim.materialDescription}`} />
            <DetailRow label="Order Number"     value={claim.orderNumber} />
            <DetailRow label="Exception Type"   value={claim.exceptionType} />
            <DetailRow label="Exception Note"   value={claim.exceptionNote} />
            <DetailRow label="Owner"            value={claim.owner} />
            <DetailRow label="Risk Score"       value={`${claim.riskScore} / 100`} />
            <DetailRow label="Ageing"           value={`${claim.ageingDays} days`} />
          </div>
        </Card>

        {/* Actions + Score */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <ActionPanel claim={claim} onUpdate={load} />
          <ScoreBreakdown claim={claim} />
        </div>
      </div>

      {/* Audit Log */}
      <Card header={<CardHeader titleText="Audit Log" subtitleText={`${logs.length} entries`} />}>
        <Table>
          <TableHeaderRow slot="headerRow">
            <TableHeaderCell>Date / Time</TableHeaderCell>
            <TableHeaderCell>Event</TableHeaderCell>
            <TableHeaderCell>Severity</TableHeaderCell>
            <TableHeaderCell>From → To</TableHeaderCell>
            <TableHeaderCell>Performed By</TableHeaderCell>
            <TableHeaderCell>Description</TableHeaderCell>
          </TableHeaderRow>
          {logs.map(log => (
            <TableRow key={log.ID}>
              <TableCell>
                {log.performedAt
                  ? new Date(log.performedAt).toLocaleString('en-GB')
                  : '—'}
              </TableCell>
              <TableCell>{log.eventType}</TableCell>
              <TableCell>
                <ObjectStatus state={SEVERITY_STATE[log.severity] || 'None'}>
                  {log.severity}
                </ObjectStatus>
              </TableCell>
              <TableCell>
                {log.oldStatus && log.newStatus
                  ? `${log.oldStatus} → ${log.newStatus}`
                  : log.newStatus || '—'}
              </TableCell>
              <TableCell>{log.performedBy}</TableCell>
              <TableCell style={{ maxWidth: '400px', whiteSpace: 'normal' }}>{log.description}</TableCell>
            </TableRow>
          ))}
        </Table>
      </Card>
    </div>
  );
}
