import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Title, Select, Option, Button, Input, Label, FlexBox,
  Table, TableHeaderRow, TableHeaderCell, TableRow, TableCell,
  ObjectStatus
} from '@ui5/webcomponents-react';
import { RiskBadge } from '../components/RiskBadge.jsx';
import { getClaims } from '../services/api.js';

const RISK_LEVELS    = ['ALL', 'HIGH', 'MEDIUM', 'LOW'];
const STATUS_OPTIONS = ['ALL', 'Open', 'InProgress', 'Escalated', 'Resolved', 'Closed'];
const EXCEPTION_TYPES = [
  'ALL', 'TransactionMismatch', 'DuplicateClaim', 'SLABreach',
  'PricingDispute', 'MissingMasterData', 'DocumentError', 'Unowned'
];

export default function ExceptionQueue() {
  const navigate = useNavigate();
  const [claims,    setClaims]    = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState(null);
  const [filterRisk,     setFilterRisk]     = useState('ALL');
  const [filterStatus,   setFilterStatus]   = useState('ALL');
  const [filterException, setFilterException] = useState('ALL');
  const [filterOwner,    setFilterOwner]    = useState('');
  const [search,         setSearch]         = useState('');

  useEffect(() => {
    getClaims()
      .then(setClaims)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return claims.filter(c => {
      if (filterRisk !== 'ALL'      && c.riskLevel     !== filterRisk)     return false;
      if (filterStatus !== 'ALL'    && c.status         !== filterStatus)   return false;
      if (filterException !== 'ALL' && c.exceptionType  !== filterException) return false;
      if (filterOwner && !(c.owner || '').toLowerCase().includes(filterOwner.toLowerCase())) return false;
      if (search) {
        const q = search.toLowerCase();
        if (!(c.claimNumber || '').toLowerCase().includes(q) &&
            !(c.businessPartnerName || '').toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [claims, filterRisk, filterStatus, filterException, filterOwner, search]);

  const fmt = v => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(v || 0);

  if (loading) return <div style={{ padding: '2rem' }}>Loading…</div>;
  if (error)   return <div style={{ padding: '2rem', color: 'red' }}>Error: {error}</div>;

  return (
    <div style={{ padding: '1.5rem', maxWidth: '1400px', margin: '0 auto' }}>
      <Title level="H2" style={{ marginBottom: '1rem' }}>Exception Queue</Title>

      {/* Filter Bar */}
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: '12px',
        padding: '1rem', background: '#f5f5f5', borderRadius: '8px', marginBottom: '1rem'
      }}>
        <div>
          <Label>Search</Label>
          <Input
            placeholder="Claim no. or partner…"
            value={search}
            onInput={e => setSearch(e.target.value)}
            style={{ width: '200px', marginTop: '2px' }}
          />
        </div>
        <div>
          <Label>Risk Level</Label>
          <Select onChange={e => setFilterRisk(e.detail.selectedOption.value)} style={{ marginTop: '2px' }}>
            {RISK_LEVELS.map(r => <Option key={r} value={r}>{r}</Option>)}
          </Select>
        </div>
        <div>
          <Label>Status</Label>
          <Select onChange={e => setFilterStatus(e.detail.selectedOption.value)} style={{ marginTop: '2px' }}>
            {STATUS_OPTIONS.map(s => <Option key={s} value={s}>{s}</Option>)}
          </Select>
        </div>
        <div>
          <Label>Exception Type</Label>
          <Select onChange={e => setFilterException(e.detail.selectedOption.value)} style={{ marginTop: '2px' }}>
            {EXCEPTION_TYPES.map(t => <Option key={t} value={t}>{t}</Option>)}
          </Select>
        </div>
        <div>
          <Label>Owner</Label>
          <Input
            placeholder="Filter by owner…"
            value={filterOwner}
            onInput={e => setFilterOwner(e.target.value)}
            style={{ width: '160px', marginTop: '2px' }}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          <Button design="Transparent" onClick={() => {
            setFilterRisk('ALL'); setFilterStatus('ALL');
            setFilterException('ALL'); setFilterOwner(''); setSearch('');
          }}>
            Clear Filters
          </Button>
        </div>
      </div>

      <div style={{ marginBottom: '8px', color: '#666', fontSize: '13px' }}>
        Showing {filtered.length} of {claims.length} claims
      </div>

      <Table>
        <TableHeaderRow slot="headerRow">
          <TableHeaderCell minWidth="80px">Risk</TableHeaderCell>
          <TableHeaderCell>Claim No.</TableHeaderCell>
          <TableHeaderCell>Business Partner</TableHeaderCell>
          <TableHeaderCell>Amount (GBP)</TableHeaderCell>
          <TableHeaderCell>Age (days)</TableHeaderCell>
          <TableHeaderCell>Exception</TableHeaderCell>
          <TableHeaderCell>Owner</TableHeaderCell>
          <TableHeaderCell>Status</TableHeaderCell>
          <TableHeaderCell>SLA</TableHeaderCell>
          <TableHeaderCell></TableHeaderCell>
        </TableHeaderRow>
        {filtered.map(c => (
          <TableRow key={c.ID}>
            <TableCell><RiskBadge level={c.riskLevel} /></TableCell>
            <TableCell><strong>{c.claimNumber}</strong></TableCell>
            <TableCell>{c.businessPartnerName}</TableCell>
            <TableCell>{fmt(c.claimAmount)}</TableCell>
            <TableCell>
              <span style={{ color: c.ageingDays > 14 ? 'var(--sapNegativeColor)' : 'inherit', fontWeight: c.ageingDays > 14 ? 'bold' : 'normal' }}>
                {c.ageingDays}
              </span>
            </TableCell>
            <TableCell>{c.exceptionType}</TableCell>
            <TableCell>{c.owner ? c.owner.split('@')[0].replace('.', ' ') : <em style={{ color: '#999' }}>Unassigned</em>}</TableCell>
            <TableCell>
              <ObjectStatus state={
                c.status === 'Resolved' ? 'Positive' :
                c.status === 'Escalated' ? 'Negative' :
                c.status === 'InProgress' ? 'Information' : 'None'
              }>
                {c.status}
              </ObjectStatus>
            </TableCell>
            <TableCell>
              {c.slaBreached
                ? <ObjectStatus state="Negative" showDefaultIcon>Breached</ObjectStatus>
                : <ObjectStatus state="Positive" showDefaultIcon>OK</ObjectStatus>
              }
            </TableCell>
            <TableCell>
              <Button design="Emphasized" onClick={() => navigate(`/claim/${c.ID}`)}>
                Open
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </Table>
    </div>
  );
}
