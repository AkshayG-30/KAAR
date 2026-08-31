import React from 'react';
import { ObjectStatus } from '@ui5/webcomponents-react';

const CONFIG = {
  HIGH:   { state: 'Negative',  text: 'HIGH',   icon: 'alert' },
  MEDIUM: { state: 'Critical',  text: 'MEDIUM', icon: 'warning' },
  LOW:    { state: 'Positive',  text: 'LOW',    icon: 'sys-enter-2' }
};

export function RiskBadge({ level }) {
  const cfg = CONFIG[level] || CONFIG.LOW;
  return (
    <ObjectStatus state={cfg.state} icon={cfg.icon} showDefaultIcon>
      {cfg.text}
    </ObjectStatus>
  );
}
