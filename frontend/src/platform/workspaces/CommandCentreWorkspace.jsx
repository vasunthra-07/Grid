import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronRight, AlertTriangle } from 'lucide-react';
import { CorridorMap } from '../CorridorMap';

const LIFECYCLE_STAGES = [
  { key: 'DETECTED', label: 'Detection' },
  { key: 'VERIFIED', label: 'Verification' },
  { key: 'DISPATCHED', label: 'Dispatch' },
  { key: 'ON_SCENE', label: 'Scene Response' },
  { key: 'TRANSPORTING', label: 'Transport' },
  { key: 'HANDED_OVER', label: 'Hospital Handover' },
  { key: 'CLOSED', label: 'Closure' },
];

function computeStageState(incident, stageKey) {
  if (!incident) return 'PENDING';
  const order = {
    DETECTED: 0,
    VERIFYING: 1,
    TRIAGED: 1,
    DISPATCHED: 2,
    EN_ROUTE: 3,
    ON_SCENE: 3,
    TRANSPORTING: 4,
    HANDED_OVER: 5,
    CLOSED: 6,
  };
  const currentIdx = order[incident.status] ?? 0;
  const targetIdx = LIFECYCLE_STAGES.findIndex((s) => s.key === stageKey);

  if (incident.status === 'FALSE_ALERT' || incident.status === 'CANCELLED') {
    return targetIdx === 0 ? 'COMPLETED' : 'BLOCKED';
  }
  if (stageKey === 'VERIFIED' && incident.verified_at) return currentIdx > 1 ? 'COMPLETED' : 'ACTIVE';
  if (targetIdx < currentIdx) return 'COMPLETED';
  if (targetIdx === currentIdx) return 'ACTIVE';
  return 'PENDING';
}

export function CommandCentreWorkspace({ state, busy, onAction, api, onNavigate }) {
  const [showEvidence, setShowEvidence] = useState(false);
  const [ambOverrideId, setAmbOverrideId] = useState('');
  const [ambOverrideReason, setAmbOverrideReason] = useState('');
  const [hospOverrideId, setHospOverrideId] = useState('');
  const [hospOverrideReason, setHospOverrideReason] = useState('');

  const incident = state?.incident;
  const resources = state?.resources || [];
  const facilities = state?.facilities || [];
  const junctions = state?.junctions || [];
  const ambRanks = state?.ambulance_rankings || [];
  const hospRanks = state?.hospital_rankings || [];

  const availableUnits = resources.filter((r) => r.status === 'AVAILABLE').length;
  const confirmedHospResources = facilities.reduce(
    (acc, f) => acc + Object.values(f.capabilities || {}).filter((c) => c.status === 'READY').length,
    0
  );
  const priorityRequests = junctions.filter((j) =>
    ['PRE_ALERT', 'ACKNOWLEDGED', 'GREEN_CORRIDOR'].includes(j.state)
  ).length;

  const elapsedStr = incident
    ? `${Math.max(0, Math.floor((new Date(state.server_time).getTime() - new Date(incident.created_at).getTime()) / 1000))}s`
    : '—';

  const recAmb = ambRanks.find((a) => a.recommended) || ambRanks[0];
  const recHosp = hospRanks.find((h) => h.recommended && h.eligible) || hospRanks[0];
  const isTerminal = incident && ['FALSE_ALERT', 'CANCELLED', 'CLOSED'].includes(incident.status);

  return (
    <div>
      {/* Workspace Header */}
      <div className="ops-ws-header">
        <div>
          <h1 className="ops-ws-title">Corridor Operations</h1>
          <p className="ops-ws-sub">
            NH-48 · Monitored Corridor KM 35–58 ·{' '}
            {incident ? `Active Incident ${incident.code} (${incident.status})` : 'Corridor monitored. No active incidents.'}
          </p>
        </div>

        <div className="gg-mono" style={{ fontSize: '0.78rem', color: 'var(--ops-text-secondary)', textAlign: 'right' }}>
          <div>Sim Clock: {new Date(state.server_time).toLocaleTimeString()}</div>
          <div>Last Sync: {new Date(state.last_sync_at || state.server_time).toLocaleTimeString()}</div>
        </div>
      </div>

      {/* Horizontal Metric Strip (All Derived Strictly From State) */}
      <div className="ops-metric-strip">
        <div className="ops-metric-cell">
          <div className="ops-metric-val">{incident && !isTerminal ? 1 : 0}</div>
          <div className="ops-metric-lbl">Active Incidents</div>
        </div>
        <div className="ops-metric-cell">
          <div className="ops-metric-val">{availableUnits} / {resources.length}</div>
          <div className="ops-metric-lbl">Available Response Units</div>
        </div>
        <div className="ops-metric-cell">
          <div className="ops-metric-val">{confirmedHospResources}</div>
          <div className="ops-metric-lbl">Confirmed Hospital Resources</div>
        </div>
        <div className="ops-metric-cell">
          <div className="ops-metric-val">{priorityRequests}</div>
          <div className="ops-metric-lbl">Traffic Priority Requests</div>
        </div>
        <div className="ops-metric-cell">
          <div className="ops-metric-val">{elapsedStr}</div>
          <div className="ops-metric-lbl">Response Elapsed (Sim)</div>
        </div>
      </div>

      {/* Horizontal Lifecycle Timeline */}
      {incident && (
        <div className="ops-surface" style={{ padding: '12px 16px', marginBottom: 18, overflowX: 'auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(110px, 1fr))', gap: 8 }}>
            {LIFECYCLE_STAGES.map((st) => {
              const sState = computeStageState(incident, st.key);
              const col =
                sState === 'COMPLETED'
                  ? 'var(--ops-confirmed)'
                  : sState === 'ACTIVE'
                  ? 'var(--color-deep-ocean)'
                  : sState === 'BLOCKED'
                  ? 'var(--ops-critical)'
                  : 'var(--ops-text-muted)';
              return (
                <div
                  key={st.key}
                  style={{
                    padding: '6px 8px',
                    borderTop: `3px solid ${
                      sState === 'COMPLETED' ? '#39998E' : sState === 'ACTIVE' ? '#FFDC7C' : '#DDE5E3'
                    }`,
                  }}
                >
                  <div className="gg-mono" style={{ fontSize: '0.68rem', fontWeight: 700, color: col }}>
                    {sState}
                  </div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ops-text-primary)' }}>
                    {st.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Map-First Layout + Contextual Right-Side Incident Inspector */}
      <div className="ops-command-layout">
        <div style={{ display: 'grid', gap: 18 }}>
          <CorridorMap state={state} />

          {/* Operational Readiness & Fleet Strip Below Map in Standby or Active */}
          <div className="ops-surface" style={{ padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h2 className="ops-sub-h">Corridor Fleet &amp; Facility Summary</h2>
              <span className="gg-mono" style={{ fontSize: '0.74rem', color: 'var(--ops-text-muted)' }}>
                Network: {state.network_mode}
              </span>
            </div>

            <table className="ops-table">
              <thead>
                <tr>
                  <th>Unit</th>
                  <th>Capabilities</th>
                  <th>Position</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {resources.map((r) => (
                  <tr key={r.id}>
                    <td><strong>{r.callsign}</strong></td>
                    <td style={{ color: 'var(--ops-text-secondary)' }}>{r.capabilities.slice(0, 3).join(', ')}</td>
                    <td className="gg-mono">KM {r.location.km_marker}</td>
                    <td className="gg-mono" style={{ fontWeight: 600 }}>{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Contextual Incident Inspector */}
        <aside className="ops-surface" style={{ padding: 18 }}>
          {!incident ? (
            <div style={{ display: 'grid', gap: 14 }}>
              <div>
                <h2 className="ops-section-h">Corridor monitored. No active incidents.</h2>
                <p style={{ margin: '6px 0 0', fontSize: '0.88rem', color: 'var(--ops-text-secondary)' }}>
                  All units and facility heartbeats are visible on the corridor map. Run a scenario in
                  Simulation Lab to observe live verification, matching and dispatch.
                </p>
              </div>

              <div style={{ borderTop: '1px solid var(--ops-divider)', paddingTop: 12 }}>
                <div className="ops-sub-h" style={{ marginBottom: 8 }}>Recent Events</div>
                {(state.audit_log || []).slice(0, 4).map((a) => (
                  <div key={a.id} style={{ padding: '6px 0', borderBottom: '1px solid var(--ops-divider)', fontSize: '0.82rem' }}>
                    <span className="gg-mono" style={{ color: 'var(--ops-text-muted)', marginRight: 6 }}>
                      {new Date(a.timestamp).toLocaleTimeString()}
                    </span>
                    <span>{a.action}: {a.details}</span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                className="gg-btn gg-btn--primary"
                onClick={() => onNavigate('/simulation')}
              >
                Open Simulation Lab
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 14 }}>
              <div style={{ borderBottom: '1px solid var(--ops-divider)', paddingBottom: 12 }}>
                <div className="gg-mono" style={{ fontSize: '0.72rem', color: 'var(--ops-text-muted)' }}>
                  INCIDENT INSPECTOR · {incident.code}
                </div>
                <h2 className="ops-section-h" style={{ marginTop: 2 }}>{incident.title}</h2>
                <div style={{ fontSize: '0.84rem', color: 'var(--ops-text-secondary)', marginTop: 4 }}>
                  {incident.location.label} · Updated {new Date(incident.updated_at).toLocaleTimeString()}
                </div>
              </div>

              {/* Structured Key-Value Operational Facts */}
              <div style={{ display: 'grid', gap: 8, fontSize: '0.86rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--ops-text-secondary)' }}>Verification State</span>
                  <strong className="gg-mono">{incident.verification_level} ({incident.confidence_score}%)</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--ops-text-secondary)' }}>Linked Reports</span>
                  <strong className="gg-mono">{incident.sources.length} source(s)</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--ops-text-secondary)' }}>Reported Observations</span>
                  <strong>{incident.triage.victim_count} victim(s) · {incident.triage.conscious === false ? 'Unconscious' : 'Conscious/Unk'}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--ops-text-secondary)' }}>Assigned Responder</span>
                  <strong className="gg-mono">{incident.assigned_responder_id || 'Unassigned'}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--ops-text-secondary)' }}>Assigned Ambulance</span>
                  <strong className="gg-mono">{incident.assigned_ambulance_id || 'Unassigned'}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--ops-text-secondary)' }}>Selected Hospital</span>
                  <strong className="gg-mono">{incident.selected_hospital_id || 'Pending'} ({incident.hospital_acceptance})</strong>
                </div>
              </div>

              {/* Expandable Evidence Details */}
              <div style={{ borderTop: '1px solid var(--ops-divider)', paddingTop: 10 }}>
                <button
                  type="button"
                  onClick={() => setShowEvidence((v) => !v)}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontWeight: 600,
                    fontSize: '0.84rem',
                    color: 'var(--ops-text-primary)',
                    cursor: 'pointer',
                  }}
                >
                  {showEvidence ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                  Evidence Factors &amp; Missing Data ({incident.confidence_factors.length})
                </button>

                {showEvidence && (
                  <div style={{ marginTop: 8, display: 'grid', gap: 6, fontSize: '0.8rem' }}>
                    {incident.confidence_factors.map((f) => (
                      <div key={f.name} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 8px', background: 'var(--ops-surface-alt)', borderRadius: 4 }}>
                        <span>{f.name}: {f.value}</span>
                        <strong className="gg-mono">{f.contribution > 0 ? `+${f.contribution}` : f.contribution}</strong>
                      </div>
                    ))}
                    {incident.missing_data?.length > 0 && (
                      <div style={{ color: 'var(--ops-warning)', paddingTop: 4 }}>
                        <AlertTriangle size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                        Missing: {incident.missing_data.join('; ')}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Authorized Dispatcher Actions (Lifecycle Gated) */}
              {!isTerminal && (
                <div style={{ borderTop: '1px solid var(--ops-divider)', paddingTop: 12, display: 'grid', gap: 12 }}>
                  {/* Dispatch Action */}
                  {recAmb && !incident.assigned_ambulance_id && (
                    <div style={{ display: 'grid', gap: 8 }}>
                      <div className="ops-sub-h">Dispatch Decision ({recAmb.callsign} Recommended)</div>
                      <button
                        type="button"
                        className="gg-btn gg-btn--primary"
                        disabled={busy || (incident.verification_level === 'UNVERIFIED' && incident.confidence_score < 55)}
                        onClick={() =>
                          onAction(() =>
                            api.confirmDispatch({
                              ambulance_id: recAmb.resource_id,
                              responder_id: 'RESP-07',
                              is_override: false,
                            })
                          )
                        }
                      >
                        <CheckCircle2 size={15} /> Confirm {recAmb.callsign} + RESP-07
                      </button>

                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <select
                          aria-label="Override ambulance unit"
                          value={ambOverrideId}
                          onChange={(e) => setAmbOverrideId(e.target.value)}
                          style={{ padding: 6, borderRadius: 6, border: '1px solid var(--ops-divider-strong)', flex: '1 1 110px', fontSize: '0.82rem' }}
                        >
                          <option value="">Override unit...</option>
                          {ambRanks.map((a) => (
                            <option key={a.resource_id} value={a.resource_id}>{a.callsign}</option>
                          ))}
                        </select>
                        <input
                          type="text"
                          aria-label="Ambulance override reason"
                          placeholder="Required reason"
                          value={ambOverrideReason}
                          onChange={(e) => setAmbOverrideReason(e.target.value)}
                          style={{ padding: 6, borderRadius: 6, border: '1px solid var(--ops-divider-strong)', flex: '2 1 130px', fontSize: '0.82rem' }}
                        />
                        <button
                          type="button"
                          className="gg-btn gg-btn--secondary gg-btn--sm"
                          disabled={busy || !ambOverrideId || !ambOverrideReason.trim()}
                          onClick={() =>
                            onAction(() =>
                              api.confirmDispatch({
                                ambulance_id: ambOverrideId,
                                responder_id: 'RESP-07',
                                is_override: true,
                                override_reason: ambOverrideReason.trim(),
                              })
                            )
                          }
                        >
                          Override
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Hospital Selection Action */}
                  {recHosp && !incident.selected_hospital_id && (
                    <div style={{ display: 'grid', gap: 8 }}>
                      <div className="ops-sub-h">Hospital Match ({recHosp.hospital_name.split('—')[0]} · {recHosp.total_treatment_delay_min}m)</div>
                      <button
                        type="button"
                        className="gg-btn gg-btn--primary"
                        disabled={busy}
                        onClick={() =>
                          onAction(() =>
                            api.selectHospital({
                              hospital_id: recHosp.hospital_id,
                              is_override: false,
                            })
                          )
                        }
                      >
                        Pre-Alert {recHosp.hospital_name.split('—')[0]}
                      </button>

                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <select
                          aria-label="Override hospital selection"
                          value={hospOverrideId}
                          onChange={(e) => setHospOverrideId(e.target.value)}
                          style={{ padding: 6, borderRadius: 6, border: '1px solid var(--ops-divider-strong)', flex: '1 1 110px', fontSize: '0.82rem' }}
                        >
                          <option value="">Override hospital...</option>
                          {hospRanks.map((h) => (
                            <option key={h.hospital_id} value={h.hospital_id}>{h.hospital_name}</option>
                          ))}
                        </select>
                        <input
                          type="text"
                          aria-label="Hospital override reason"
                          placeholder="Required reason"
                          value={hospOverrideReason}
                          onChange={(e) => setHospOverrideReason(e.target.value)}
                          style={{ padding: 6, borderRadius: 6, border: '1px solid var(--ops-divider-strong)', flex: '2 1 130px', fontSize: '0.82rem' }}
                        />
                        <button
                          type="button"
                          className="gg-btn gg-btn--secondary gg-btn--sm"
                          disabled={busy || !hospOverrideId || !hospOverrideReason.trim()}
                          onClick={() =>
                            onAction(() =>
                              api.selectHospital({
                                hospital_id: hospOverrideId,
                                is_override: true,
                                override_reason: hospOverrideReason.trim(),
                              })
                            )
                          }
                        >
                          Override
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Incident Closure */}
                  {incident.status === 'HANDED_OVER' && (
                    <button
                      type="button"
                      className="gg-btn gg-btn--gold"
                      disabled={busy}
                      onClick={() => onAction(() => api.closeIncident())}
                    >
                      Complete &amp; Close Incident
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
