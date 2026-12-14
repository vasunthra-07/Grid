import React from 'react';

export function SettingsWorkspace({ state, simulatedRole, onChangeRole, onNavigate }) {
  return (
    <div>
      <div className="ops-ws-header">
        <div>
          <h1 className="ops-ws-title">Settings &amp; Environment</h1>
          <p className="ops-ws-sub">
            Prototype boundaries, role switching convenience and operational disclosures.
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gap: 16, maxWidth: 780 }}>
        <div className="ops-surface" style={{ padding: 20, display: 'grid', gap: 10 }}>
          <h2 className="ops-section-h">Demonstration Role Convenience</h2>
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ops-text-secondary)' }}>
            Switching roles here demonstrates role-scoped visibility (such as blocking Emergency Medical
            Passport access for Bystander roles on the backend). It is an evaluation convenience, not
            production identity authentication.
          </p>
          <div>
            <select
              aria-label="Active demonstration role"
              value={simulatedRole}
              onChange={(e) => onChangeRole(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: 6, border: '1px solid var(--ops-divider-strong)', fontWeight: 600 }}
            >
              <option value="DISPATCHER">DISPATCHER</option>
              <option value="FIRST_RESPONDER">FIRST_RESPONDER</option>
              <option value="AMBULANCE">AMBULANCE</option>
              <option value="HOSPITAL">HOSPITAL</option>
              <option value="TRAFFIC">TRAFFIC</option>
              <option value="BYSTANDER">BYSTANDER (Restricted)</option>
            </select>
          </div>
        </div>

        <div className="ops-surface" style={{ padding: 20, display: 'grid', gap: 8 }}>
          <h2 className="ops-section-h">Emergency Services &amp; Synthetic Data Boundary</h2>
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ops-text-secondary)' }}>
            {state?.safety_boundary} All GPS telemetry, NH-48 corridor geometry, hospital readiness
            statuses, SMS fallback packets and patient episode records are synthetic.
          </p>
          <div style={{ paddingTop: 6 }}>
            <button type="button" className="gg-btn gg-btn--secondary gg-btn--sm" onClick={() => onNavigate('/')}>
              Return to Public Website
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
