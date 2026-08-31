import { createPortal } from 'react-dom';
import { X, Clock, Edit2, BookOpen } from 'lucide-react';
import MarkdownRenderer from './MarkdownRenderer';

const DOC_TYPE_COLORS = {
  'SRS': 'badge-primary',
  'Architecture & Topology': 'badge-info',
  'ERD': 'badge-info',
  'Setup & Onboarding': 'badge-success',
  'Code Standard & Convention': 'badge-neutral',
  'Testing': 'badge-warning',
  'CI/CD': 'badge-warning',
  'Runbook & Incident Management': 'badge-danger',
  'Disaster Recovery Plan': 'badge-danger',
  'User Manual/FAQ': 'badge-success',
  'Other': 'badge-neutral',
};

export default function GroupDocumentationDetailModal({ doc, onClose, onEdit }) {
  if (!doc) return null;

  return createPortal(
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal modal-lg"
        onClick={e => e.stopPropagation()}
        style={{ maxWidth: 1100, width: '96vw', maxHeight: '92vh', display: 'flex', flexDirection: 'column' }}
      >
        {/* Header */}
        <div className="modal-header" style={{ flexShrink: 0 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0, flex: 1 }}>
            <span
              className={`badge ${DOC_TYPE_COLORS[doc.type] || 'badge-neutral'}`}
              style={{ width: 'fit-content', fontSize: '0.72rem' }}
            >
              {doc.type}
            </span>
            <span className="modal-title" style={{ fontSize: '1.1rem', lineHeight: 1.3 }}>
              {doc.title}
            </span>
          </div>
          <div style={{ display: 'flex', gap: '6px', flexShrink: 0, alignItems: 'flex-start' }}>
            {onEdit && (
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => { onClose(); onEdit(doc); }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <Edit2 size={13} /> Edit
              </button>
            )}
            <button className="btn btn-ghost btn-icon btn-sm" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Meta info */}
        <div style={{
          padding: '10px 24px',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          gap: '24px',
          flexWrap: 'wrap',
          fontSize: '0.8rem',
          color: 'var(--text-muted)',
          flexShrink: 0,
          background: 'var(--bg-hover)',
        }}>
          {doc.creator?.name && (
            <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <BookOpen size={12} />
              <span>Dibuat oleh: <strong style={{ color: 'var(--text-secondary)' }}>{doc.creator.name}</strong></span>
            </span>
          )}
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Clock size={12} />
            <span>Diperbarui: <strong style={{ color: 'var(--text-secondary)' }}>
              {new Date(doc.updatedAt || doc.createdAt).toLocaleDateString('id-ID', {
                day: 'numeric', month: 'long', year: 'numeric'
              })}
            </strong></span>
          </span>
        </div>

        {/* Short description */}
        {doc.shortDescription && (
          <div style={{
            padding: '12px 24px',
            borderBottom: '1px solid var(--border-subtle)',
            background: 'var(--bg-hover)',
            flexShrink: 0,
          }}>
            <p style={{
              margin: 0,
              fontSize: '0.9rem',
              color: 'var(--text-secondary)',
              lineHeight: 1.6,
              fontStyle: 'italic',
            }}>
              {doc.shortDescription}
            </p>
          </div>
        )}

        {/* Content body */}
        <div
          className="modal-body"
          style={{ flex: 1, overflowY: 'auto', padding: '32px 40px' }}
        >
          {doc.content ? (
            <MarkdownRenderer content={doc.content} style={{ fontSize: '0.975rem' }} />
          ) : (
            <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-muted)' }}>
              <BookOpen size={36} style={{ marginBottom: '0.75rem', opacity: 0.4 }} />
              <p style={{ margin: 0, fontSize: '0.9rem' }}>Belum ada konten yang ditulis untuk dokumentasi ini.</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="modal-footer" style={{ flexShrink: 0 }}>
          <button className="btn btn-secondary" onClick={onClose}>Tutup</button>
        </div>
      </div>
    </div>,
    document.getElementById('modal-root') || document.body
  );
}
