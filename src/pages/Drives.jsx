import React, { useEffect, useState } from 'react';
import { getDrives, createDrive, updateDrive, deleteDrive, getCompanies } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Drives = () => {
  const { user } = useAuth();
  const [drives, setDrives] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ status: '', mode: '', upcoming: '' });
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editDrive, setEditDrive] = useState(null);
  const [formData, setFormData] = useState({
    driveId: '', title: '', company: '', mode: 'online', location: '', registrationDeadline: '', rounds: '', status: 'upcoming'
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchDrives = async () => {
    setLoading(true);
    try {
      const res = await getDrives({ page, limit: 10, search, ...filters });
      setDrives(res.data.data);
      setPages(res.data.pages);
      setTotal(res.data.total);
    } catch (err) {
      setError('Failed to fetch drives');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDrives(); }, [page, search, filters]);
  useEffect(() => {
    getCompanies({ limit: 100 }).then(r => setCompanies(r.data.data)).catch(() => {});
  }, []);

  const handleFilterChange = (e) => { setFilters({ ...filters, [e.target.name]: e.target.value }); setPage(1); };
  const handleFormChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const openCreate = () => {
    setEditDrive(null);
    setFormData({ driveId: '', title: '', company: '', mode: 'online', location: '', registrationDeadline: '', rounds: '', status: 'upcoming' });
    setShowForm(true);
  };

  const openEdit = (d) => {
    setEditDrive(d);
    setFormData({
      ...d,
      company: d.company?._id || d.company,
      rounds: Array.isArray(d.rounds) ? d.rounds.join(', ') : d.rounds,
      registrationDeadline: d.registrationDeadline ? d.registrationDeadline.split('T')[0] : ''
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      const data = { ...formData, rounds: formData.rounds.split(',').map(r => r.trim()).filter(Boolean) };
      if (editDrive) {
        await updateDrive(editDrive._id, data);
        setSuccess('Drive updated');
      } else {
        await createDrive(data);
        setSuccess('Drive created');
      }
      setShowForm(false);
      fetchDrives();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this drive?')) return;
    try {
      await deleteDrive(id);
      setSuccess('Drive deleted');
      fetchDrives();
    } catch (err) {
      setError('Delete failed');
    }
  };

  const canManage = ['admin', 'placement_officer'].includes(user?.role);

  const modeColor = { online: 'blue', offline: 'orange', hybrid: 'purple' };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Placement Drives</h1>
          <p className="page-subtitle">Total: {total} drives</p>
        </div>
        {canManage && <button id="create-drive-btn" className="btn-primary" onClick={openCreate}>+ Add Drive</button>}
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="filters-bar">
        <input id="search-drives" type="text" placeholder="🔍 Search drives..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="search-input" />
        <select name="status" value={filters.status} onChange={handleFilterChange} className="filter-select">
          <option value="">All Status</option>
          <option value="upcoming">Upcoming</option>
          <option value="ongoing">Ongoing</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select name="mode" value={filters.mode} onChange={handleFilterChange} className="filter-select">
          <option value="">All Modes</option>
          <option value="online">Online</option>
          <option value="offline">Offline</option>
          <option value="hybrid">Hybrid</option>
        </select>
        <select name="upcoming" value={filters.upcoming} onChange={handleFilterChange} className="filter-select">
          <option value="">All Dates</option>
          <option value="true">Upcoming Only</option>
        </select>
      </div>

      {loading ? <div className="page-loading"><div className="spinner"></div></div> : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Drive ID</th><th>Title</th><th>Company</th><th>Mode</th><th>Location</th><th>Deadline</th><th>Rounds</th><th>Status</th>
                {canManage && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {drives.length === 0 ? (
                <tr><td colSpan="9" className="empty-td">No drives found</td></tr>
              ) : drives.map(d => (
                <tr key={d._id}>
                  <td>{d.driveId}</td>
                  <td><strong>{d.title}</strong></td>
                  <td>{d.company?.name || '-'}</td>
                  <td><span className={`badge badge-mode-${d.mode}`}>{d.mode}</span></td>
                  <td>{d.location || '-'}</td>
                  <td>{new Date(d.registrationDeadline).toLocaleDateString()}</td>
                  <td>{d.rounds?.length || 0} rounds</td>
                  <td><span className={`badge badge-${d.status}`}>{d.status}</span></td>
                  {canManage && (
                    <td className="actions">
                      <button className="btn-edit" onClick={() => openEdit(d)}>✏️</button>
                      {user?.role === 'admin' && <button className="btn-delete" onClick={() => handleDelete(d._id)}>🗑️</button>}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="pagination">
        <button disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
        <span>Page {page} of {pages}</span>
        <button disabled={page === pages} onClick={() => setPage(p => p + 1)}>Next →</button>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editDrive ? 'Edit Drive' : 'Add Drive'}</h2>
              <button onClick={() => setShowForm(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-row">
                <div className="form-group"><label>Drive ID</label><input name="driveId" value={formData.driveId} onChange={handleFormChange} required /></div>
                <div className="form-group"><label>Title</label><input name="title" value={formData.title} onChange={handleFormChange} required /></div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Company</label>
                  <select name="company" value={formData.company} onChange={handleFormChange} required>
                    <option value="">Select Company</option>
                    {companies.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Mode</label>
                  <select name="mode" value={formData.mode} onChange={handleFormChange}>
                    <option value="online">Online</option>
                    <option value="offline">Offline</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Location</label><input name="location" value={formData.location} onChange={handleFormChange} /></div>
                <div className="form-group"><label>Registration Deadline</label><input name="registrationDeadline" type="date" value={formData.registrationDeadline} onChange={handleFormChange} required /></div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Status</label>
                  <select name="status" value={formData.status} onChange={handleFormChange}>
                    <option value="upcoming">Upcoming</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
              <div className="form-group"><label>Rounds (comma-separated)</label><input name="rounds" value={formData.rounds} onChange={handleFormChange} placeholder="Aptitude, Technical, HR" /></div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn-primary">{editDrive ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Drives;
