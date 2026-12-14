import React, { useState } from 'react';
import { Bell, Menu, Search, UserCheck } from 'lucide-react';
import { ConnectionIndicator } from './ConnectionIndicator';

export function ContextToolbar({
  groupLabel,
  workspaceLabel,
  wsConnected,
  networkMode,
  simulatedRole,
  onChangeRole,
  onOpenMobileMenu,
  onOpenPalette,
  timelineEvents = [],
  onOpenSettings,
}) {
  const [notifOpen, setNotifOpen] = useState(false);

  return (
    <header className="ops-toolbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
        <button
          type="button"
          className="ops-mobile-menu-btn"
          aria-label="Open navigation drawer"
          onClick={onOpenMobileMenu}
          style={{
            background: 'var(--ops-surface-alt)',
            border: '1px solid var(--ops-divider)',
            borderRadius: 6,
            padding: 7,
            cursor: 'pointer',
            color: 'var(--ops-text-primary)',
          }}
        >
          <Menu size={17} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, overflow: 'hidden' }}>
          <span className="gg-mono" style={{ fontSize: '0.74rem', color: 'var(--ops-text-muted)', whiteSpace: 'nowrap' }}>
            {groupLabel}
          </span>
          <span style={{ color: 'var(--ops-divider-strong)' }}>/</span>
          <span style={{ fontWeight: 700, fontSize: '0.94rem', color: 'var(--ops-text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {workspaceLabel}
          </span>
        </div>

        <span
          className="gg-mono"
          style={{
            fontSize: '0.68rem',
            padding: '2px 7px',
            borderRadius: 4,
            background: '#FFF7DF',
            border: '1px solid #EED488',
            color: '#805A00',
            fontWeight: 600,
            whiteSpace: 'nowrap',
          }}
        >
          SYNTHETIC PROTOTYPE
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 14, position: 'relative' }}>
        <button
          type="button"
          onClick={onOpenPalette}
          aria-label="Quick workspace search"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '5px 10px',
            borderRadius: 6,
            border: '1px solid var(--ops-divider)',
            background: 'var(--ops-surface-alt)',
            color: 'var(--ops-text-secondary)',
            fontSize: '0.8rem',
            cursor: 'pointer',
          }}
        >
          <Search size={14} />
          <span>Jump</span>
          <kbd className="gg-mono" style={{ fontSize: '0.7rem', color: 'var(--ops-text-muted)' }}>⌘K</kbd>
        </button>

        <ConnectionIndicator wsConnected={wsConnected} networkMode={networkMode} />

        {/* Notification Centre */}
        <button
          type="button"
          aria-label="Open incident notifications"
          aria-expanded={notifOpen}
          onClick={() => setNotifOpen((v) => !v)}
          style={{
            position: 'relative',
            background: 'transparent',
            border: '1px solid var(--ops-divider)',
            borderRadius: 6,
            padding: 6,
            cursor: 'pointer',
            color: 'var(--ops-text-primary)',
            display: 'inline-flex',
          }}
        >
          <Bell size={16} />
          {timelineEvents.length > 0 && (
            <span
              className="gg-mono"
              style={{
                position: 'absolute',
                top: -5,
                right: -5,
                minWidth: 16,
                height: 16,
                borderRadius: 99,
                background: 'var(--ops-critical)',
                color: '#FFFFFF',
                fontSize: '0.65rem',
                fontWeight: 700,
                display: 'grid',
                placeItems: 'center',
                padding: '0 4px',
              }}
            >
              {Math.min(99, timelineEvents.length)}
            </span>
          )}
        </button>

        {notifOpen && (
          <div
            role="dialog"
            aria-label="Recent incident notifications"
            className="ops-surface"
            style={{
              position: 'absolute',
              top: 44,
              right: 0,
              width: 340,
              maxWidth: '90vw',
              boxShadow: 'var(--shadow-md)',
              zIndex: 100,
              padding: 12,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <strong style={{ fontSize: '0.84rem' }}>Recent Operational Events</strong>
              <button
                type="button"
                onClick={() => setNotifOpen(false)}
                style={{ background: 'none', border: 'none', fontSize: '0.78rem', color: 'var(--ops-text-secondary)', cursor: 'pointer' }}
              >
                Close
              </button>
            </div>
            {timelineEvents.length === 0 ? (
              <div style={{ fontSize: '0.82rem', color: 'var(--ops-text-secondary)', padding: '8px 0' }}>
                No active incident events.
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 6, maxHeight: 260, overflowY: 'auto' }}>
                {timelineEvents.slice(0, 6).map((ev) => (
                  <div key={ev.id} style={{ padding: '7px 8px', borderRadius: 6, background: 'var(--ops-surface-alt)', fontSize: '0.78rem' }}>
                    <div className="gg-mono" style={{ fontSize: '0.68rem', color: 'var(--ops-text-muted)' }}>
                      {ev.stage} · {new Date(ev.timestamp).toLocaleTimeString()}
                    </div>
                    <div style={{ color: 'var(--ops-text-primary)', fontWeight: 500 }}>{ev.details}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Simulated Role Context Selector (clearly labelled convenience, not security boundary) */}
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', color: 'var(--ops-text-secondary)' }}>
          <UserCheck size={14} aria-hidden="true" />
          <select
            aria-label="Simulated operator role"
            value={simulatedRole}
            onChange={(e) => onChangeRole(e.target.value)}
            style={{
              border: '1px solid var(--ops-divider)',
              borderRadius: 6,
              padding: '4px 8px',
              background: '#FFFFFF',
              color: 'var(--ops-text-primary)',
              fontSize: '0.8rem',
              fontWeight: 600,
            }}
          >
            <option value="DISPATCHER">Role: Dispatcher</option>
            <option value="FIRST_RESPONDER">Role: First Responder</option>
            <option value="AMBULANCE">Role: Ambulance Crew</option>
            <option value="HOSPITAL">Role: Hospital ED</option>
            <option value="TRAFFIC">Role: Traffic Control</option>
            <option value="BYSTANDER">Role: Bystander (Restricted)</option>
          </select>
        </label>

        <button
          type="button"
          onClick={onOpenSettings}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--ops-text-secondary)',
            fontSize: '0.78rem',
            cursor: 'pointer',
            padding: '4px 6px',
          }}
        >
          Env
        </button>
      </div>
    </header>
  );
}
