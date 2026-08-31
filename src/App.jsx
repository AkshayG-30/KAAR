import React, { useState } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import {
  ShellBar, ShellBarItem, Avatar, NavigationLayout,
  SideNavigation, SideNavigationItem, SideNavigationSubItem
} from '@ui5/webcomponents-react';
import '@ui5/webcomponents-icons/dist/home.js';
import '@ui5/webcomponents-icons/dist/filter.js';
import '@ui5/webcomponents-icons/dist/alert.js';
import '@ui5/webcomponents-icons/dist/employee.js';
import '@ui5/webcomponents-icons/dist/log.js';
import Dashboard      from './pages/Dashboard.jsx';
import ExceptionQueue from './pages/ExceptionQueue.jsx';
import ClaimDetail    from './pages/ClaimDetail.jsx';
import { getCurrentUser, setCurrentUser, PERSONAS } from './services/auth.js';

export default function App() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const [user, setUser] = useState(getCurrentUser());

  function switchUser(key) {
    setCurrentUser(key);
    setUser(getCurrentUser());
  }

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <>
      <ShellBar
        primaryTitle="Warranty Claims Cockpit"
        secondaryTitle="Northfield Automotive EM"
        logo={<span style={{ fontWeight: 'bold', color: '#fff', fontSize: '1.2rem' }}>N</span>}
        profile={<Avatar initials={user.name.split(' ').map(n => n[0]).join('')} size="XS" />}
        onProfileClick={() => {
          const keys = Object.keys(PERSONAS);
          const cur  = keys.find(k => PERSONAS[k].id === user.id) || 'manager';
          const next = keys[(keys.indexOf(cur) + 1) % keys.length];
          switchUser(next);
        }}
      />

      <div style={{ display: 'flex', minHeight: 'calc(100vh - 3rem)' }}>
        {/* Side Nav */}
        <SideNavigation
          style={{ width: '220px', minWidth: '220px', borderRight: '1px solid #e5e5e5' }}
          onSelectionChange={e => {
            const path = e.detail.item.getAttribute('data-path');
            if (path) navigate(path);
          }}
        >
          <SideNavigationItem
            text="Dashboard"
            icon="home"
            data-path="/"
            selected={location.pathname === '/'}
          />
          <SideNavigationItem
            text="Exception Queue"
            icon="filter"
            data-path="/queue"
            selected={isActive('/queue')}
          />
        </SideNavigation>

        {/* Main Content */}
        <div style={{ flex: 1, overflowY: 'auto', background: '#fafafa' }}>
          {/* User indicator */}
          <div style={{
            padding: '6px 1.5rem',
            background: '#eaf3ff',
            borderBottom: '1px solid #d0e4ff',
            fontSize: '12px',
            color: '#0070f2'
          }}>
            Logged in as: <strong>{user.name}</strong> ({user.role}) — click avatar to switch persona
          </div>

          <Routes>
            <Route path="/"          element={<Dashboard />} />
            <Route path="/queue"     element={<ExceptionQueue />} />
            <Route path="/claim/:id" element={<ClaimDetail />} />
          </Routes>
        </div>
      </div>
    </>
  );
}
