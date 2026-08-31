import React, { useState } from 'react';
import {
  Card, CardHeader, Button, Select, Option, TextArea, Label, FlexBox
} from '@ui5/webcomponents-react';
import { assignOwner, updateStatus, addComment } from '../services/api.js';
import { getCurrentUser, canAssign, canResolve } from '../services/auth.js';

const TEAM = [
  'Sarah.Mitchell@northfield.com',
  'James.Patel@northfield.com',
  'Rebecca.Chen@northfield.com'
];

const STATUS_OPTIONS = ['Open', 'InProgress', 'Resolved', 'Escalated', 'Closed'];

export function ActionPanel({ claim, onUpdate }) {
  const [owner,   setOwner]   = useState(claim?.owner || '');
  const [status,  setStatus]  = useState(claim?.status || '');
  const [comment, setComment] = useState('');
  const [busy,    setBusy]    = useState(false);
  const [msg,     setMsg]     = useState('');

  async function handleAssign() {
    if (!owner) return;
    setBusy(true);
    try {
      await assignOwner(claim.ID, owner, comment);
      setMsg(`Assigned to ${owner}`);
      setComment('');
      onUpdate?.();
    } catch (e) {
      setMsg(`Error: ${e.message}`);
    } finally {
      setBusy(false);
    }
  }

  async function handleStatusChange() {
    if (!status) return;
    setBusy(true);
    try {
      await updateStatus(claim.ID, status, comment);
      setMsg(`Status updated to ${status}`);
      setComment('');
      onUpdate?.();
    } catch (e) {
      setMsg(`Error: ${e.message}`);
    } finally {
      setBusy(false);
    }
  }

  async function handleComment() {
    if (!comment.trim()) return;
    setBusy(true);
    try {
      await addComment(claim.ID, comment);
      setMsg('Comment added');
      setComment('');
      onUpdate?.();
    } catch (e) {
      setMsg(`Error: ${e.message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card header={<CardHeader titleText="Actions" subtitleText={`Current owner: ${claim?.owner || 'Unassigned'}`} />}>
      <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '12px' }}>

        {canAssign() && (
          <div>
            <Label>Assign Owner</Label>
            <FlexBox style={{ gap: '8px', marginTop: '4px' }}>
              <Select onChange={e => setOwner(e.detail.selectedOption.value)} style={{ flex: 1 }}>
                <Option value="">-- Select --</Option>
                {TEAM.map(t => (
                  <Option key={t} value={t} selected={t === owner}>{t.split('@')[0].replace('.', ' ')}</Option>
                ))}
              </Select>
              <Button design="Emphasized" onClick={handleAssign} disabled={busy || !owner}>
                Assign
              </Button>
            </FlexBox>
          </div>
        )}

        {canResolve() && (
          <div>
            <Label>Update Status</Label>
            <FlexBox style={{ gap: '8px', marginTop: '4px' }}>
              <Select onChange={e => setStatus(e.detail.selectedOption.value)} style={{ flex: 1 }}>
                <Option value="">-- Select --</Option>
                {STATUS_OPTIONS.map(s => (
                  <Option key={s} value={s} selected={s === status}>{s}</Option>
                ))}
              </Select>
              <Button design="Default" onClick={handleStatusChange} disabled={busy || !status}>
                Update
              </Button>
            </FlexBox>
          </div>
        )}

        <div>
          <Label>Comment</Label>
          <TextArea
            value={comment}
            onInput={e => setComment(e.target.value)}
            placeholder="Add a comment or note..."
            rows={3}
            style={{ width: '100%', marginTop: '4px' }}
          />
          <Button
            design="Transparent"
            onClick={handleComment}
            disabled={busy || !comment.trim()}
            style={{ marginTop: '4px' }}
          >
            Add Comment
          </Button>
        </div>

        {msg && (
          <div style={{ padding: '8px', background: '#f0f0f0', borderRadius: '4px', fontSize: '13px', color: '#333' }}>
            {msg}
          </div>
        )}
      </div>
    </Card>
  );
}
