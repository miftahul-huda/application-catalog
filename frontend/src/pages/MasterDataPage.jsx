import { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { useUI } from '../contexts/UIContext';
import {
  Folder as FolderIcon,
  Tag as TagIcon,
  List as ListBulletIcon,
  Users as UserGroupIcon,
  BadgeCheck as CheckBadgeIcon,
  Server as ServerIcon,
  Globe as GlobeIcon,
  BookOpen as BookOpenIcon,
  Network as NetworkIcon,
  Package as PackageIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Plus as PlusIcon,
  Pencil as PencilIcon,
  Trash as TrashIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const TABS = [
  { id: 'projects', label: 'Projects', icon: FolderIcon, endpoint: '/master/projects' },
  { id: 'categories', label: 'Categories', icon: TagIcon, endpoint: '/master/categories' },
  { id: 'functions', label: 'Functions', icon: ListBulletIcon, endpoint: '/master/functions' },
  { id: 'roles', label: 'Developer Roles', icon: UserGroupIcon, endpoint: '/master/roles' },
  { id: 'statuses', label: 'Backlog Statuses', icon: CheckBadgeIcon, endpoint: '/master/statuses' },
  { id: 'platforms', label: 'Deployment Platforms', icon: ServerIcon, endpoint: '/master/platforms' },
  { id: 'environments', label: 'Environments', icon: GlobeIcon, endpoint: '/master/environments' },
  { id: 'docTypes', label: 'Documentation Types', icon: BookOpenIcon, endpoint: '/master/doc-types' },
  { id: 'externalSystemTypes', label: 'External System Types', icon: NetworkIcon, endpoint: '/master/external-system-types', hasAppLikeFlag: true },
  { id: 'externalSystemProducts', label: 'External System Products', icon: PackageIcon, endpoint: '/master/external-system-products', hasType: true, typeEndpoint: '/master/external-system-types' },
];

export default function MasterDataPage() {
  const [activeTab, setActiveTab] = useState(TABS[0].id);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast, confirm } = useUI();

  // Tabs scroll state
  const tabsScrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateTabsScrollState = () => {
    const el = tabsScrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateTabsScrollState();
    const el = tabsScrollRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateTabsScrollState);
    window.addEventListener('resize', updateTabsScrollState);
    return () => {
      el.removeEventListener('scroll', updateTabsScrollState);
      window.removeEventListener('resize', updateTabsScrollState);
    };
  }, []);

  const scrollTabs = (direction) => {
    tabsScrollRef.current?.scrollBy({ left: direction * 240, behavior: 'smooth' });
  };

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [typeOptions, setTypeOptions] = useState([]);

  const activeTabConfig = TABS.find(t => t.id === activeTab);

  useEffect(() => {
    fetchData();
    if (activeTabConfig.hasType) {
      api.get(activeTabConfig.typeEndpoint).then(res => setTypeOptions(res.data)).catch(() => setTypeOptions([]));
    }
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get(activeTabConfig.endpoint);
      setData(res.data);
    } catch (err) {
      showToast('error', 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        name: item.name,
        description: item.description || '',
        ...(activeTabConfig.hasAppLikeFlag && { isAppLike: !!item.isAppLike }),
        ...(activeTabConfig.hasType && { typeId: item.typeId || '' }),
      });
    } else {
      setEditingItem(null);
      setFormData({
        name: '',
        description: '',
        ...(activeTabConfig.hasAppLikeFlag && { isAppLike: false }),
        ...(activeTabConfig.hasType && { typeId: '' }),
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (activeTabConfig.hasType && !formData.typeId) {
      showToast('error', 'External System Type is required');
      return;
    }
    try {
      if (editingItem) {
        await api.put(`${activeTabConfig.endpoint}/${editingItem.id}`, formData);
        showToast('success', 'Item updated successfully');
      } else {
        await api.post(activeTabConfig.endpoint, formData);
        showToast('success', 'Item created successfully');
      }
      handleCloseModal();
      fetchData();
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    const ok = await confirm('Delete Item', 'Are you sure you want to delete this item? This action is irreversible.');
    if (!ok) return;
    try {
      await api.delete(`${activeTabConfig.endpoint}/${id}`);
      showToast('success', 'Item deleted successfully');
      fetchData();
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to delete item');
    }
  };

  return (
    <div className="page-container" style={{ animation: 'fadeIn 0.5s ease-out' }}>
      <div className="page-header" style={{ marginBottom: '24px' }}>
        <h1 className="page-title">Master Data Management</h1>
        <p className="page-subtitle">Configure dropdown options and system classifications</p>
      </div>

      <div className="tabs-scroll-wrap" style={{ marginBottom: 'var(--space-6)' }}>
        {canScrollLeft && (
          <button className="tabs-scroll-btn" onClick={() => scrollTabs(-1)} aria-label="Scroll tabs left">
            <ChevronLeftIcon style={{ width: '16px', height: '16px' }} />
          </button>
        )}
        <div className="tabs" ref={tabsScrollRef} style={{ marginBottom: 0 }}>
          {TABS.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`tab-btn ${isActive ? 'active' : ''}`}
                style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  padding: '12px 20px', border: 'none', borderBottom: isActive ? '2px solid var(--accent-primary)' : '2px solid transparent',
                  background: 'transparent',
                  color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
                  fontWeight: isActive ? 600 : 500,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onMouseOver={(e) => { if (!isActive) e.currentTarget.style.color = 'var(--text-secondary)'; }}
                onMouseOut={(e) => { if (!isActive) e.currentTarget.style.color = 'var(--text-muted)'; }}
              >
                <Icon style={{ width: '18px', height: '18px' }} />
                {tab.label}
              </button>
            );
          })}
        </div>
        {canScrollRight && (
          <button className="tabs-scroll-btn" onClick={() => scrollTabs(1)} aria-label="Scroll tabs right">
            <ChevronRightIcon style={{ width: '16px', height: '16px' }} />
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {activeTabConfig && <activeTabConfig.icon style={{ width: '24px', height: '24px', color: 'var(--primary)' }} />}
              <h2 style={{ margin: 0, fontSize: '1.25rem' }}>{activeTabConfig?.label}</h2>
            </div>
            <button className="btn btn-primary" onClick={() => handleOpenModal()}>
              <PlusIcon style={{ width: '20px' }} />
              Add Item
            </button>
          </div>

          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            {loading ? (
              <div style={{ padding: '48px', textAlign: 'center' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
            ) : data.length === 0 ? (
              <div className="empty-state">
                <p>No items found in this category.</p>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}>
                    <th style={{ padding: '16px 24px', fontWeight: 600 }}>Name</th>
                    {activeTabConfig.hasType && <th style={{ padding: '16px 24px', fontWeight: 600 }}>Type</th>}
                    {activeTabConfig.hasAppLikeFlag && <th style={{ padding: '16px 24px', fontWeight: 600 }}>App-like</th>}
                    <th style={{ padding: '16px 24px', fontWeight: 600 }}>Description</th>
                    <th style={{ padding: '16px 24px', fontWeight: 600, width: '120px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map(item => (
                    <tr key={item.id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '16px 24px' }}>{item.name}</td>
                      {activeTabConfig.hasType && <td style={{ padding: '16px 24px', color: 'var(--text-secondary)' }}>{item.type?.name || '-'}</td>}
                      {activeTabConfig.hasAppLikeFlag && <td style={{ padding: '16px 24px', color: 'var(--text-secondary)' }}>{item.isAppLike ? 'Yes' : 'No'}</td>}
                      <td style={{ padding: '16px 24px', color: 'var(--text-secondary)' }}>{item.description || '-'}</td>
                      <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                          <button className="icon-btn" onClick={() => handleOpenModal(item)}>
                            <PencilIcon style={{ width: '16px' }} />
                          </button>
                          <button className="icon-btn" onClick={() => handleDelete(item.id)} style={{ color: 'var(--accent-danger)' }}>
                            <TrashIcon style={{ width: '16px' }} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            )}
          </div>
        </div>


      <AnimatePresence>
      {isModalOpen && (
        <motion.div 
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{ zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <motion.div 
            className="modal" 
            style={{ maxWidth: '400px', background: 'var(--bg-surface)' }}
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
          >
            <div className="modal-header">
              <h3>{editingItem ? 'Edit Item' : 'New Item'}</h3>
              <button className="icon-btn" onClick={handleCloseModal}><PlusIcon style={{ transform: 'rotate(45deg)', width: '20px' }} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Name</label>
                  <input
                    type="text"
                    className="input"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    required
                    placeholder="e.g. Finance"
                    autoFocus
                  />
                </div>
                {activeTabConfig.hasType && (
                  <div className="form-group">
                    <label>External System Type</label>
                    <select
                      className="input"
                      value={formData.typeId}
                      onChange={e => setFormData({ ...formData, typeId: e.target.value })}
                      required
                    >
                      <option value="">— Select type —</option>
                      {typeOptions.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  </div>
                )}
                {activeTabConfig.hasAppLikeFlag && (
                  <div className="form-group">
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={formData.isAppLike}
                        onChange={e => setFormData({ ...formData, isAppLike: e.target.checked })}
                      />
                      App-like (uses application/deployment picker instead of a product list)
                    </label>
                  </div>
                )}
                <div className="form-group">
                  <label>Description (Optional)</label>
                  <textarea
                    className="input"
                    rows="3"
                    value={formData.description}
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer" style={{ padding: '16px 24px', background: 'rgba(0,0,0,0.2)', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button type="button" className="btn btn-outline" onClick={handleCloseModal}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Changes</button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}
