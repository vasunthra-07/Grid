import React, { useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Crosshair, Maximize2, Minimize2, Layers } from 'lucide-react';

function kmToPoint(km) {
  // Deterministic corridor curve along NH-48 (KM 35..58)
  const t = Math.max(0, Math.min(1, (km - 35) / 23));
  const x = 44 + t * 532;
  const y = 228 - Math.sin(t * Math.PI * 0.85) * 42 - t * 116;
  return { x, y };
}

export function CorridorMap({ state }) {
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [layers, setLayers] = useState({
    facilities: true,
    junctions: true,
    routes: true,
    secondaryRoads: true,
  });

  const incident = state?.incident;
  const resources = state?.resources || [];
  const facilities = state?.facilities || [];
  const junctions = state?.junctions || [];
  const rankings = state?.hospital_rankings || [];

  const recHospId = incident?.selected_hospital_id || rankings.find((h) => h.recommended)?.hospital_id || 'HOSP-2';
  const incPt = incident ? kmToPoint(incident.location.km_marker) : kmToPoint(40.5);

  const hospPos = {
    'HOSP-1': { x: 325, y: 248 },
    'HOSP-2': { x: 512, y: 74 },
    'HOSP-3': { x: 422, y: 218 },
  };

  const resetView = () => {
    setZoom(1);
    setPanX(0);
  };

  const fitIncident = () => {
    setZoom(1.35);
    setPanX(70);
  };

  const vbW = 620 / zoom;
  const vbH = 300 / zoom;
  const vbX = Math.max(0, Math.min(620 - vbW, (620 - vbW) / 2 - panX));
  const vbY = Math.max(0, (300 - vbH) / 2);

  return (
    <div
      className="ops-surface"
      style={{
        overflow: 'hidden',
        gridColumn: expanded ? '1 / -1' : undefined,
      }}
    >
      {/* Map Control Strip */}
      <div
        style={{
          padding: '10px 14px',
          borderBottom: '1px solid var(--ops-divider)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
          flexWrap: 'wrap',
          background: '#FFFFFF',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <strong className="ops-sub-h">Synthetic Corridor Digital Twin</strong>
          <span className="gg-mono" style={{ fontSize: '0.72rem', color: 'var(--ops-text-muted)' }}>
            NH-48 KM 35–58 (Illustrative geometry — not real-world navigation)
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <button
            type="button"
            aria-label="Zoom in map"
            onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.25).toFixed(2))))}
            style={ctrlBtnStyle}
          >
            <ZoomIn size={14} />
          </button>
          <button
            type="button"
            aria-label="Zoom out map"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
            style={ctrlBtnStyle}
          >
            <ZoomOut size={14} />
          </button>
          <button type="button" onClick={fitIncident} style={ctrlBtnStyle} title="Focus active incident">
            <Crosshair size={14} /> Fit
          </button>
          <button type="button" onClick={resetView} style={ctrlBtnStyle} title="Reset map view">
            <RotateCcw size={14} /> Reset
          </button>
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            style={ctrlBtnStyle}
            aria-label={expanded ? 'Collapse map' : 'Expand map'}
          >
            {expanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        </div>
      </div>

      {/* Layer Toggles */}
      <div
        style={{
          padding: '7px 14px',
          borderBottom: '1px solid var(--ops-divider)',
          background: 'var(--ops-surface-alt)',
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          flexWrap: 'wrap',
          fontSize: '0.78rem',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 600, color: 'var(--ops-text-secondary)' }}>
          <Layers size={13} /> Layers:
        </span>
        {[
          ['facilities', 'Hospitals'],
          ['junctions', 'Junctions'],
          ['routes', 'Active Routes'],
          ['secondaryRoads', 'Feeder Roads'],
        ].map(([k, lbl]) => (
          <label key={k} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer', color: 'var(--ops-text-primary)' }}>
            <input
              type="checkbox"
              checked={layers[k]}
              onChange={(e) => setLayers((prev) => ({ ...prev, [k]: e.target.checked }))}
            />
            {lbl}
          </label>
        ))}
      </div>

      {/* Geospatial Vector Canvas */}
      <div style={{ background: '#E9F0EC', position: 'relative' }}>
        <svg
          viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
          role="img"
          aria-label="Synthetic highway corridor map showing NH-48 highway, feeder roads, five junctions, three hospitals and live responder positions"
          style={{ width: '100%', height: expanded ? 460 : 330, display: 'block' }}
        >
          {/* Topographic Grid */}
          <path d="M0 75 H620 M0 150 H620 M0 225 H620 M155 0 V300 M310 0 V300 M465 0 V300" stroke="#D5E0DB" strokeWidth="1" />

          {/* River Channel */}
          <path d="M 192 0 Q 225 140 184 300" fill="none" stroke="#B7D7D4" strokeWidth="14" opacity="0.65" />

          {/* Secondary Connecting Roads */}
          {layers.secondaryRoads && (
            <g>
              <path d="M 244 148 Q 272 212 325 248" fill="none" stroke="#8C9C97" strokeWidth="9" strokeLinecap="round" />
              <path d="M 244 148 Q 272 212 325 248" fill="none" stroke="#4D5F66" strokeWidth="6" strokeLinecap="round" />
              <path d="M 382 110 Q 398 178 422 218" fill="none" stroke="#8C9C97" strokeWidth="9" strokeLinecap="round" />
              <path d="M 382 110 Q 398 178 422 218" fill="none" stroke="#4D5F66" strokeWidth="6" strokeLinecap="round" />
              <path d="M 484 85 L 512 74" fill="none" stroke="#4D5F66" strokeWidth="10" strokeLinecap="round" />
            </g>
          )}

          {/* Main NH-48 Divided Highway Corridor */}
          <path d="M 44 228 Q 245 148 576 70" fill="none" stroke="#A6B7B1" strokeWidth="26" strokeLinecap="round" />
          <path d="M 44 228 Q 245 148 576 70" fill="none" stroke="#2F3F45" strokeWidth="20" strokeLinecap="round" />
          <path d="M 44 228 Q 245 148 576 70" fill="none" stroke="#E3B65B" strokeWidth="2" strokeLinecap="round" />
          <path d="M 44 223 Q 245 143 576 65" fill="none" stroke="#FFFFFF" strokeWidth="0.9" strokeDasharray="8 7" opacity="0.7" />
          <path d="M 44 233 Q 245 153 576 75" fill="none" stroke="#FFFFFF" strokeWidth="0.9" strokeDasharray="8 7" opacity="0.7" />

          {/* KM Milestones */}
          {[35, 40, 45, 50, 55].map((km) => {
            const pt = kmToPoint(km);
            return (
              <text key={km} x={pt.x} y={pt.y + 24} textAnchor="middle" fontSize="8.5" fontFamily="IBM Plex Mono" fontWeight="600" fill="#536B75">
                KM {km}
              </text>
            );
          })}

          {/* Active Transport / Corridor Priority Route */}
          {layers.routes && incident && (
            <g>
              {recHospId === 'HOSP-2' && (
                <path d={`M ${incPt.x} ${incPt.y} Q 340 118 512 74`} fill="none" stroke="#39998E" strokeWidth="4.5" strokeLinecap="round" />
              )}
              {recHospId === 'HOSP-1' && (
                <path d={`M ${incPt.x} ${incPt.y} L 244 148 Q 272 212 325 248`} fill="none" stroke="#39998E" strokeWidth="4.5" strokeLinecap="round" />
              )}
              {recHospId === 'HOSP-3' && (
                <path d={`M ${incPt.x} ${incPt.y} Q 305 130 382 110 Q 398 178 422 218`} fill="none" stroke="#39998E" strokeWidth="4.5" strokeLinecap="round" />
              )}
            </g>
          )}

          {/* Traffic Junctions */}
          {layers.junctions &&
            junctions.map((j) => {
              const pt = kmToPoint(j.km_marker);
              const isGreen = j.state === 'GREEN_CORRIDOR';
              const isReq = j.state === 'PRE_ALERT' || j.state === 'ACKNOWLEDGED';
              const isRel = j.state === 'RELEASED';
              return (
                <g key={j.id}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="6.5"
                    fill={isGreen ? '#39998E' : isReq ? '#FFDC7C' : isRel ? '#EAF3F0' : '#FFFFFF'}
                    stroke={isGreen ? '#1F685F' : '#2B4D59'}
                    strokeWidth="1.8"
                  />
                  <text x={pt.x} y={pt.y - 11} textAnchor="middle" fontSize="8" fontFamily="IBM Plex Mono" fontWeight="700" fill={isGreen ? '#1F685F' : '#536B75'}>
                    {j.id.replace('JUNC-', 'J')}
                  </text>
                </g>
              );
            })}

          {/* Hospital Destinations */}
          {layers.facilities &&
            facilities.map((fac) => {
              const pos = hospPos[fac.id] || { x: 450, y: 120 };
              const isTarget = Boolean(incident) && fac.id === recHospId;
              const hasUnknown = Object.values(fac.capabilities || {}).some((c) => c.status === 'UNKNOWN');
              return (
                <g key={fac.id}>
                  <rect
                    x={pos.x - 12}
                    y={pos.y - 12}
                    width="24"
                    height="24"
                    rx="5"
                    fill={isTarget ? '#1F685F' : hasUnknown ? '#FFF4EA' : '#FFFFFF'}
                    stroke={isTarget ? '#1F685F' : hasUnknown ? '#9A4809' : '#2B4D59'}
                    strokeWidth="2"
                  />
                  <text x={pos.x} y={pos.y + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill={isTarget ? '#FFFFFF' : '#182D36'}>
                    {fac.id.replace('HOSP-', 'H')}
                  </text>
                  <text x={pos.x} y={pos.y + 23} textAnchor="middle" fontSize="8.5" fontWeight="600" fontFamily="Inter" fill="#182D36">
                    {fac.name.split('—')[0].trim()}
                  </text>
                </g>
              );
            })}

          {/* Active Incident Marker */}
          {incident && (
            <g>
              <circle cx={incPt.x} cy={incPt.y} r="14" fill="#DA674A" opacity="0.22" />
              <circle cx={incPt.x} cy={incPt.y} r="7" fill="#DA674A" stroke="#FFFFFF" strokeWidth="2" />
              <rect x={incPt.x - 42} y={incPt.y - 28} width="84" height="16" rx="4" fill="#203D48" />
              <text x={incPt.x} y={incPt.y - 17} textAnchor="middle" fontSize="8.5" fontFamily="IBM Plex Mono" fontWeight="700" fill="#FFDC7C">
                {incident.code} · {incident.confidence_score}%
              </text>
            </g>
          )}

          {/* Fleet & First Responder Markers (Driven strictly by server state) */}
          {resources.map((res, i) => {
            const pt = kmToPoint(res.location.km_marker);
            const isResp = res.resource_type === 'COMMUNITY_RESPONDER';
            const yOff = isResp ? -16 : i === 0 ? 0 : 12;
            const isActive = incident && (res.id === incident.assigned_ambulance_id || res.id === incident.assigned_responder_id);
            return (
              <g key={res.id}>
                {isResp ? (
                  <polygon
                    points={`${pt.x},${pt.y + yOff - 7} ${pt.x + 7},${pt.y + yOff + 5} ${pt.x - 7},${pt.y + yOff + 5}`}
                    fill="#FFAA67"
                    stroke="#182D36"
                    strokeWidth={isActive ? 2 : 1.3}
                  />
                ) : (
                  <g transform={`translate(${pt.x}, ${pt.y + yOff}) rotate(-14)`}>
                    <rect x="-12" y="-7" width="24" height="14" rx="3" fill="#FFFFFF" stroke="#182D36" strokeWidth={isActive ? 2 : 1.4} />
                    <rect x="-10" y="-5" width="8" height="10" rx="1.5" fill="#FFDC7C" />
                  </g>
                )}
                <text x={pt.x} y={pt.y + yOff + (isResp ? -11 : 18)} textAnchor="middle" fontSize="8" fontFamily="IBM Plex Mono" fontWeight="700" fill="#182D36">
                  {res.callsign}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Accessible Legend */}
      <div
        style={{
          padding: '8px 14px',
          borderTop: '1px solid var(--ops-divider)',
          background: '#FFFFFF',
          display: 'flex',
          gap: 16,
          flexWrap: 'wrap',
          fontSize: '0.75rem',
          color: 'var(--ops-text-secondary)',
        }}
      >
        <span>● Red circle: Incident</span>
        <span>■ White/Gold rectangle: Ambulance</span>
        <span>▲ Amber triangle: First Responder</span>
        <span>■ H1–H3: Hospitals</span>
        <span>● Teal node: Green Corridor Active</span>
      </div>
    </div>
  );
}

const ctrlBtnStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 4,
  padding: '4px 9px',
  borderRadius: 6,
  border: '1px solid var(--ops-divider)',
  background: '#FFFFFF',
  color: 'var(--ops-text-primary)',
  fontSize: '0.76rem',
  fontWeight: 600,
  cursor: 'pointer',
};
