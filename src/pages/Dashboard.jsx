import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Title, Text, Card, CardHeader, Button, Slider,
  Table, TableHeaderRow, TableHeaderCell, TableRow, TableCell
} from '@ui5/webcomponents-react';
import { KpiCards } from '../components/KpiCards.jsx';
import { RiskBadge } from '../components/RiskBadge.jsx';
import { getClaims, getKPIs } from '../services/api.js';

export default function Dashboard() {
  const navigate = useNavigate();
  const [kpis,   setKpis]   = useState(null);
  const [claims, setClaims] = useState([]);
  const [recovery, setRecovery] = useState(25);
  const [loading, setLoading]   = useState(true);
  const [error,   setError]     = useState(null);

  useEffect(() => {
    Promise.all([getKPIs(), getClaims({ $top: 5 })])
      .then(([k, c]) => { setKpis(k); setClaims(c); })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const recoverySaving = kpis
    ? new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 })
        .format((kpis.totalExposure || 0) * (recovery / 100))
    : '—';

  if (loading) return <div style={{ padding: '2rem' }}>Loading…</div>;
  if (error)   return <div style={{ padding: '2rem', color: 'red' }}>Error: {error}</div>;

  return (
    <div style={{ padding: '1.5rem', maxWidth: '1400px', margin: '0 auto' }}>
      <Title level="H2" style={{ marginBottom: '1.5rem' }}>Warranty Claims Cockpit</Title>

      <KpiCards kpis={kpis} />

      {/* Financial Impact Calculator */}
      <Card
        header={<CardHeader titleText="Financial Impact Calculator" subtitleText="Estimate recovery potential" />}
        style={{ marginBottom: '1.5rem' }}
      >
        <div style={{ padding: '1.5rem' }}>
          <Text style={{ marginBottom: '12px', display: 'block' }}>
            Recovery Rate: <strong>{recovery}%</strong>
          </Text>
          <Slider
            min={5} max={100} step={5}
            value={recovery}
            onInput={e => setRecovery(e.target.value)}
            style={{ width: '100%', maxWidth: '500px' }}
            labelInterval={5}
            showTickmarks
          />
          <div style={{
            marginTop: '1rem',
            padding: '1rem',
            background: 'var(--sapHighlightColor, #0070f2)',
            borderRadius: '8px',
            color: '#fff',
            display: 'inline-block'
          }}>
            <Text style={{ fontSize: '1rem', color: '#fff' }}>Potential Recovery: </Text>
            <strong style={{ fontSize: '1.5rem', marginLeft: '8px' }}>{recoverySaving}</strong>
          </div>
        </div>
      </Card>

      {/* Top Exceptions */}
      <Card header={
        <CardHeader
          titleText="Top Exception Items by Risk"
          action={
            <Button design="Transparent" onClick={() => navigate('/queue')}>
              View All →
            </Button>
          }
        />
      }>
        <Table>
          <TableHeaderRow slot="headerRow">
            <TableHeaderCell>Risk</TableHeaderCell>
            <TableHeaderCell>Claim No.</TableHeaderCell>
            <TableHeaderCell>Partner</TableHeaderCell>
            <TableHeaderCell>Amount</TableHeaderCell>
            <TableHeaderCell>Days</TableHeaderCell>
            <TableHeaderCell>Exception</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
            <TableHeaderCell></TableHeaderCell>
          </TableHeaderRow>
          {claims.map(c => (
            <TableRow key={c.ID}>
              <TableCell><RiskBadge level={c.riskLevel} /></TableCell>
              <TableCell>{c.claimNumber}</TableCell>
              <TableCell>{c.businessPartnerName}</TableCell>
              <TableCell>
                {new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' })
                  .format(c.claimAmount || 0)}
              </TableCell>
              <TableCell>{c.ageingDays}</TableCell>
              <TableCell>{c.exceptionType}</TableCell>
              <TableCell>{c.status}</TableCell>
              <TableCell>
                <Button design="Transparent" onClick={() => navigate(`/claim/${c.ID}`)}>
                  View
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </Table>
      </Card>
    </div>
  );
}
