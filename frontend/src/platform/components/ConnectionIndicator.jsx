import React from 'react';
import { Wifi, WifiLow, WifiOff, RefreshCw } from 'lucide-react';

export function ConnectionIndicator({ wsConnected, networkMode }) {
  if (!wsConnected) {
    return (
      <span className="ops-status-text" style={{ color: 'var(--ops-warning)' }} title="WebSocket stream reconnecting">
        <RefreshCw size={14} aria-hidden="true" />
        <span>Reconnecting</span>
      </span>
    );
  }

  if (networkMode === 'OFFLINE') {
    return (
      <span className="ops-status-text" style={{ color: 'var(--ops-offline)' }} title="Simulated offline condition — local queue active">
        <WifiOff size={14} aria-hidden="true" />
        <span>Simulated Offline</span>
      </span>
    );
  }

  if (networkMode === 'DEGRADED') {
    return (
      <span className="ops-status-text" style={{ color: 'var(--ops-warning)' }} title="Simulated 2G degraded mode — SMS fallback packets active">
        <WifiLow size={14} aria-hidden="true" />
        <span>Simulated SMS 2G</span>
      </span>
    );
  }

  return (
    <span className="ops-status-text" style={{ color: 'var(--ops-confirmed)' }} title="WebSocket connected to server state">
      <Wifi size={14} aria-hidden="true" />
      <span>Connected</span>
    </span>
  );
}
