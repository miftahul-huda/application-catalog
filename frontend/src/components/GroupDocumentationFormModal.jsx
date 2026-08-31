import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, GitFork } from 'lucide-react';
import MarkdownEditor from './MarkdownEditor';
import api from '../services/api';
import { useUI } from '../contexts/UIContext';
import MermaidDesignerModal from './MermaidDesignerModal';

export default function GroupDocumentationFormModal({ groupId, doc, onClose, onSuccess }) {
  const { toast } = useUI();
  const [loading, setLoading] = useState(false);
  const [showDiagramDesigner, setShowDiagramDesigner] = useState(false);
  const [docTypes, setDocTypes] = useState([]);

  const [form, setForm] = useState({
    type: doc?.type || '',
    title: doc?.title || '',
    shortDescription: doc?.shortDescription || '',
    content: doc?.content || '',
  });

  useEffect(() => {
    api.get('/master/doc-types')
      .then(res => {
        const types = res.data || [];
        setDocTypes(types);
        setForm(f => (f.type ? f : { ...f, type: types[0]?.name || '' }));
      })
      .catch(() => {});
  }, []);

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const handleEditorChange = (content) => setForm(f => ({ ...f, content }));

  const handleInsertDiagram = (mermaidCode) => {
    const fence = `\n\n\`\`\`mermaid\n${mermaidCode}\n\`\`\`\n\n`;
    setForm(f => ({ ...f, content: (f.content || '') + fence }));
    setShowDiagramDesigner(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast('Title wajib diisi', 'error');
      return;
    }
    setLoading(true);
    try {
      if (doc) {
        await api.put(`/group-documentations/${doc.id}`, form);
        toast('Documentation berhasil diperbarui', 'success');
      } else {
        await api.post('/group-documentations', { ...form, groupId });
        toast('Documentation berhasil ditambahkan', 'success');
      }
      onSuccess();
    } catch (err) {
      toast(err.response?.data?.message || 'Operasi gagal', 'error');
    }
    setLoading(false);
  };

  return createPortal(
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">{doc ? 'Edit Documentation' : 'Tambah Documentation'}</span>
          <button className="btn btn-ghost btn-icon btn-sm" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label form-required">Jenis Documentation</label>
              <select name="type" className="form-select" value={form.type} onChange={handleChange}>
                {docTypes.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
                {form.type && !docTypes.some(t => t.name === form.type) && (
                  <option value={form.type}>{form.type} (tidak terdaftar)</option>
                )}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label form-required">Title</label>
              <input
                type="text"
                name="title"
                className="form-input"
                placeholder="Judul dokumen..."
                value={form.title}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Short Description</label>
              <textarea
                name="shortDescription"
                className="form-input"
                rows={2}
                style={{ resize: 'vertical' }}
                placeholder="Ringkasan singkat isi dokumen..."
                value={form.shortDescription}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label className="form-label" style={{ margin: 0 }}>Content</label>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.78rem' }}
                  onClick={() => setShowDiagramDesigner(true)}
                >
                  <GitFork size={13} /> Add Diagram
                </button>
              </div>
              <MarkdownEditor
                value={form.content}
                onChange={handleEditorChange}
                height={320}
                placeholder="Tulis isi dokumentasi di sini (mendukung Markdown)..."
              />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Batal</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <><div className="spinner" style={{ width: 14, height: 14 }} /> Menyimpan...</> : (doc ? 'Simpan Perubahan' : 'Tambah Documentation')}
            </button>
          </div>
        </form>
      </div>

      {showDiagramDesigner && (
        <MermaidDesignerModal
          onClose={() => setShowDiagramDesigner(false)}
          onInsert={handleInsertDiagram}
        />
      )}
    </div>,
    document.getElementById('modal-root') || document.body
  );
}
