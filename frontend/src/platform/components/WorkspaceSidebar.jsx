import React from 'react';
import {
  Map,
  PhoneIncoming,
  Shield,
  Ambulance,
  Building2,
  TrafficCone,
  BarChart2,
  ScrollText,
  FlaskConical,
  Radio,
  Settings,
  Smartphone,
  ExternalLink,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { BrandMark } from '../../components/BrandMark';

export const NAV_GROUPS = [
  {
    label: 'OPERATIONS',
    items: [
      { id: 'command', label: 'Command Centre', path: '/command-centre', icon: Map },
      { id: 'intake', label: 'Emergency Intake', path: '/intake', icon: PhoneIncoming },
      { id: 'responder', label: 'First Response', path: '/responder', icon: Shield },
      { id: 'fleet', label: 'Fleet Operations', path: '/ambulance', icon: Ambulance },
      { id: 'hospital', label: 'Hospital Network', path: '/hospital', icon: Building2 },
      { id: 'traffic', label: 'Traffic Coordination', path: '/traffic-control', icon: TrafficCone },
    ],
  },
  {
    label: 'INTELLIGENCE',
    items: [
      { id: 'intelligence', label: 'Response Intelligence', path: '/intelligence', icon: BarChart2 },
      { id: 'audit', label: 'Audit Explorer', path: '/audit', icon: ScrollText },
    ],
  },
  {
    label: 'SYSTEM',
    items: [
      { id: 'simulation', label: 'Simulation Lab', path: '/simulation', icon: FlaskConical },
      { id: 'network', label: 'Network Diagnostics', path: '/network', icon: Radio },
      { id: 'settings', label: 'Settings', path: '/settings', icon: Settings },
    ],
  },
];

export function WorkspaceSidebar({
  activeId,
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onSelect,
  onCloseMobile,
  onNavigate,
}) {
  return (
    <aside
      className={`ops-sidebar ${mobileOpen ? 'ops-sidebar--mobile-open' : ''}`}
      aria-label="Operational Workspaces"
    >
      <div>
        {/* Brand Header */}
        <div
          style={{
            height: 56,
            padding: collapsed ? '0 10px' : '0 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'space-between',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          {!collapsed && <BrandMark size={26} darkText={false} />}
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'rgba(255,255,255,0.78)',
              padding: 6,
              borderRadius: 6,
              cursor: 'pointer',
              display: 'inline-flex',
            }}
          >
            {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>
        </div>

        {/* Navigation Groups */}
        <nav>
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              {!collapsed && <div className="ops-sidebar__group-label">{group.label}</div>}
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activeId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`ops-nav-item ${active ? 'ops-nav-item--active' : ''}`}
                    title={collapsed ? item.label : undefined}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => {
                      onSelect(item);
                      onCloseMobile();
                    }}
                    style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}
                  >
                    <Icon size={17} aria-hidden="true" style={{ flexShrink: 0 }} />
                    {!collapsed && <span>{item.label}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* Footer Utilities */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', padding: '8px 0' }}>
        <button
          type="button"
          className="ops-nav-item"
          title="Open standalone mobile-first Victim view"
          onClick={() => {
            onNavigate('/victim');
            onCloseMobile();
          }}
          style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}
        >
          <Smartphone size={16} aria-hidden="true" />
          {!collapsed && <span>Victim Mobile Route</span>}
        </button>
        <button
          type="button"
          className="ops-nav-item"
          title="Return to GoldenGrid public site"
          onClick={() => {
            onNavigate('/');
            onCloseMobile();
          }}
          style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}
        >
          <ExternalLink size={16} aria-hidden="true" />
          {!collapsed && <span>Public Website</span>}
        </button>
      </div>
    </aside>
  );
}
