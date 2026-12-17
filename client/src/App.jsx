import { useCallback, useEffect, useState } from 'react';
import Section from './components/Section.jsx';
import { deployments, incidents } from './services/api.js';

const opts = (arr) => arr.map((v) => ({ value: v, label: v.replace('_', ' ') }));
const Badge = ({ kind, children }) => <span className={`badge ${kind}`}>{String(children).replace('_', ' ')}</span>;

const deploymentFields = [
  { name: 'service', label: 'Service', required: true },
  { name: 'version', label: 'Version', required: true },
  { name: 'environment', label: 'Environment', options: opts(['dev', 'staging', 'production']) },
  { name: 'status', label: 'Status', options: opts(['success', 'failed', 'rolled_back']) },
  { name: 'notes', label: 'Notes', type: 'textarea' },
];

const incidentFields = (deps = []) => [
  { name: 'title', label: 'Title', required: true },
  { name: 'severity', label: 'Severity', options: opts(['low', 'medium', 'high', 'critical']) },
  { name: 'status', label: 'Status', options: opts(['open', 'investigating', 'resolved']) },
  { name: 'deployment', label: 'Related deployment', options: [{ value: '', label: 'None' }, ...deps.map((d) => ({ value: d._id, label: `${d.service} ${d.version} (${d.environment})` }))] },
  { name: 'resolution', label: 'Resolution', type: 'textarea' },
];

export default function App() {
  const [stats, setStats] = useState(null);
  const [deps, setDeps] = useState([]);
  const [tab, setTab] = useState('deployments');

  const refresh = useCallback(async () => {
    try {
      const [s, d] = await Promise.all([incidents.stats(), deployments.list()]);
      setStats(s);
      setDeps(d);
    } catch { /* section panels show their own errors */ }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);

  const n = (obj, k) => obj?.[k] ?? 0;

  return (
    <main>
      <h1>DeployTrack</h1>
      <p className="muted lead">Log releases, and tie every incident back to the deployment that caused it.</p>

      <div className="summary">
        <div><b>{n(stats?.incidentsByStatus, 'open') + n(stats?.incidentsByStatus, 'investigating')}</b> active incidents</div>
        <div><b>{n(stats?.incidentsBySeverity, 'critical')}</b> critical</div>
        <div><b>{n(stats?.deploymentsByStatus, 'failed')}</b> failed deploys</div>
        <div><b>{n(stats?.deploymentsByStatus, 'rolled_back')}</b> rollbacks</div>
      </div>

      <nav className="tabs" role="tablist">
        {['deployments', 'incidents'].map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>
        ))}
      </nav>

      {tab === 'deployments' ? (
        <Section
          title="Deployments" noun="deployment" api={deployments} onChange={refresh}
          fields={deploymentFields} blank={{ service: '', version: '', environment: 'dev', status: 'success', notes: '' }}
          filters={[{ name: 'environment', label: 'Environment', options: ['dev', 'staging', 'production'] }, { name: 'status', label: 'Status', options: ['success', 'failed', 'rolled_back'] }]}
          columns={(d) => (<><strong>{d.service}</strong> <code>{d.version}</code> <Badge kind="env">{d.environment}</Badge> <Badge kind={d.status}>{d.status}</Badge>{d.notes && <p className="muted">{d.notes}</p>}</>)}
        />
      ) : (
        <Section
          title="Incidents" noun="incident" api={incidents} onChange={refresh} extraOptions={deps}
          fields={incidentFields} blank={{ title: '', severity: 'medium', status: 'open', deployment: '', resolution: '' }}
          filters={[{ name: 'severity', label: 'Severity', options: ['low', 'medium', 'high', 'critical'] }, { name: 'status', label: 'Status', options: ['open', 'investigating', 'resolved'] }]}
          columns={(i) => (<><strong>{i.title}</strong> <Badge kind={i.severity}>{i.severity}</Badge> <Badge kind={i.status}>{i.status}</Badge>{i.deployment && <p className="muted">Caused by {i.deployment.service} {i.deployment.version} ({i.deployment.environment})</p>}{i.resolution && <p className="muted">Fix: {i.resolution}</p>}</>)}
        />
      )}
    </main>
  );
}
