import { useEffect, useState, useCallback, useMemo } from 'react';
import { Network, Server, Globe, Boxes } from 'lucide-react';
import api from '../services/api';
import { useUI } from '../contexts/UIContext';
import MermaidBlock from './MermaidBlock';

const sanitizeId = (value) => 'n_' + String(value).replace(/[^a-zA-Z0-9_]/g, '_');
const escapeLabel = (value) => String(value ?? '').replace(/"/g, "'").replace(/[\r\n]+/g, ' ').trim();
const truncateLabel = (value, max = 40) => (value.length > max ? `${value.slice(0, max - 1)}…` : value);

// Turns the raw relationship rows into mermaid flowchart syntax.
// Three node kinds are distinguished visually via classDef:
//   - appNode:            an application that belongs to this group
//   - externalAppNode:    a registered application from another group
//   - externalSystemNode: a non-application external system (DB, queue, storage, ...) or free-text target
function buildMermaidDiagram(groupId, apps, relationships) {
  const nodeLines = [];
  const nodeIds = new Set();
  const groups = { app: [], externalApp: [], externalSystem: [] };

  const addAppNode = (app) => {
    const nid = sanitizeId(app.id);
    if (!nodeIds.has(nid)) {
      nodeIds.add(nid);
      const isMember = app.groupId === groupId;
      nodeLines.push(`  ${nid}["${escapeLabel(app.name)}"]`);
      groups[isMember ? 'app' : 'externalApp'].push(nid);
    }
    return nid;
  };

  const addExternalSystemNode = (rel) => {
    const productOrName = rel.externalSystemProduct || rel.manualSystemName || rel.externalSystemType;
    const key = `${rel.externalSystemType}|${productOrName}`;
    const nid = sanitizeId(key);
    if (!nodeIds.has(nid)) {
      nodeIds.add(nid);
      nodeLines.push(`  ${nid}(["${escapeLabel(productOrName)}"])`);
      groups.externalSystem.push(nid);
    }
    return nid;
  };

  apps.forEach(addAppNode);

  const edgeLines = [];
  relationships.forEach(rel => {
    if (!rel.Application) return;
    const sourceId = addAppNode(rel.Application);
    const targetId = rel.relatedApplication ? addAppNode(rel.relatedApplication) : addExternalSystemNode(rel);
    const label = truncateLabel(escapeLabel(rel.dataDescription || rel.externalSystemType || ''));
    edgeLines.push(label ? `  ${sourceId} -->|${label}| ${targetId}` : `  ${sourceId} --> ${targetId}`);
  });

  const classDefs = [
    'classDef appNode fill:#7c8dff26,stroke:#7c8dff,stroke-width:1.5px;',
    'classDef externalAppNode fill:#a78bfa26,stroke:#a78bfa,stroke-width:1.5px,stroke-dasharray:4 2;',
    'classDef externalSystemNode fill:#34d39926,stroke:#34d399,stroke-width:1.5px;',
  ];
  const classLines = [];
  if (groups.app.length) classLines.push(`class ${groups.app.join(',')} appNode;`);
  if (groups.externalApp.length) classLines.push(`class ${groups.externalApp.join(',')} externalAppNode;`);
  if (groups.externalSystem.length) classLines.push(`class ${groups.externalSystem.join(',')} externalSystemNode;`);

  return {
    code: ['flowchart LR', ...nodeLines, ...edgeLines, ...classDefs, ...classLines].join('\n'),
    hasEdges: edgeLines.length > 0,
  };
}

export default function GroupRelationshipDiagram({ groupId, apps }) {
  const { toast } = useUI();
  const [environments, setEnvironments] = useState([]);
  const [environmentId, setEnvironmentId] = useState(null);
  const [relationships, setRelationships] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/master/environments');
        const envs = res.data || [];
        setEnvironments(envs);
        if (envs.length > 0) {
          const production = envs.find(e => e.name.toLowerCase() === 'production');
          setEnvironmentId((production || envs[0]).id);
        }
      } catch {
        toast('Gagal memuat daftar environment', 'error');
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchRelationships = useCallback(async () => {
    if (!environmentId) return;
    setLoading(true);
    try {
      const res = await api.get(`/app-groups/${groupId}/relationships`, { params: { environmentId } });
      setRelationships(res.data || []);
    } catch {
      toast('Gagal memuat diagram hubungan', 'error');
    } finally {
      setLoading(false);
    }
  }, [groupId, environmentId, toast]);

  useEffect(() => { fetchRelationships(); }, [fetchRelationships]);

  const diagram = useMemo(
    () => buildMermaidDiagram(groupId, apps, relationships),
    [groupId, apps, relationships]
  );

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Network size={16} style={{ color: 'var(--accent-primary)' }} />
          <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            Diagram Hubungan Antar Aplikasi &amp; Sistem Eksternal
          </span>
        </div>

        {/* Environment picker */}
        <div style={{ display: 'flex', gap: 6, padding: 4, background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 10 }}>
          {environments.map(env => (
            <button
              key={env.id}
              className={`btn btn-sm ${environmentId === env.id ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setEnvironmentId(env.id)}
              style={{ padding: '6px 14px', fontSize: '0.8rem' }}
            >
              {env.name}
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginBottom: 14, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Boxes size={13} style={{ color: '#7c8dff' }} /> Aplikasi di grup ini
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Server size={13} style={{ color: '#a78bfa' }} /> Aplikasi dari grup lain
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Globe size={13} style={{ color: '#34d399' }} /> Sistem eksternal
        </span>
      </div>

      <div className="card" style={{ padding: '20px', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', minHeight: 240 }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
            <div className="spinner" />
          </div>
        ) : !diagram.hasEdges ? (
          <div className="empty-state" style={{ padding: '40px 20px' }}>
            <Network size={40} style={{ color: 'var(--text-muted)', marginBottom: 10, opacity: 0.6 }} />
            <div className="empty-state-title" style={{ fontSize: '1rem', fontWeight: 600 }}>Belum ada relasi</div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', maxWidth: 420, margin: '6px auto 0' }}>
              Tidak ada relasi antar aplikasi/sistem eksternal yang terkait deployment pada environment ini.
              Relasi ditambahkan lewat halaman detail deployment tiap aplikasi.
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <MermaidBlock code={diagram.code} />
          </div>
        )}
      </div>
    </div>
  );
}
