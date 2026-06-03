import React, { useEffect, useState } from 'react';
import { getApplications, createApplication, updateApplication, deleteApplication, getStudents, getDrives } from '../services/api';
import { useAuth } from '../context/AuthContext';

const statusColors = { applied: 'blue', shortlisted: 'yellow', selected: 'green', rejected: 'red', withdrawn: 'gray' };

const Applications = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [students, setStudents] = useState([]);
  const [drives, setDrives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '' });
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editApp, setEditApp] = useState(null);
  const [formData, setFormData] = useState({ student: '', drive: '', status: 'applied', currentRound: 1 });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const res = await getApplications({ page, limit: 10, ...filters });
      setApplications(res.data.data);
      setPages(res.data.pages);
      setTotal(res.data.total);
    } catch (err) {
      setError('Failed to fetch applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchApplications(); }, [page, filters]);
  useEffect(() => {
    getStudents({ limit: 200 }).then(r => setStudents(r.data.data)).catch(() => {});
    getDrives({ limit: 200 }).then(r => setDrives(r.data.data)).catch(() => {});
  }, []);

  const handleFilterChange = (e) => { setFilters({ ...filters, [e.target.name]: e.target.value }); setPage(1); };
  const handleFormChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const openCreate = () => {
    setEditApp(null);
    setFormData({ student: '', drive: '', status: 'applied', currentRound: 1 });
    setShowForm(true);
  };

  const openEdit = (a) => {
    setEditApp(a);
    setFormData({ student: a.student?._id || a.student, drive: a.drive?._id || a.drive, status: a.status, currentRound: a.currentRound });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      const data = { ...formData, applicationId: 'APP-' + Date.now() };
      if (editApp) {
        await updateApplication(editApp._id, formData);
        setSuccess('Application updated');
      } else {
        await createApplication(data);
        setSuccess('Application created');
      }
      setShowForm(false);
      fetchApplications();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this application?')) return;
    try {
      await deleteApplication(id);
      setSuccess('Application deleted');
      fetchApplications();
    } catch (err) {
      setError('Delete failed');
    }
  };

  const canManage = ['admin', 'placement_officer'].includes(user?.role);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Applications</h1>
          <p className="page-subtitle">Total: {total} applications</p>
        </div>
        <button id="create-application-btn" className="btn-primary" onClick={openCreate}>+ Apply</button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="filters-bar">
        <select id="filter-app-status" name="status" value={filters.status} onChange={handleFilterChange} className="filter-select">
          <option value="">All Status</option>
          <option value="applied">Applied</option>
          <option value="shortlisted">Shortlisted</option>
          <option value="selected">Selected</option>
          <option value="rejected">Rejected</option>
          <option value="withdrawn">Withdrawn</option>
        </select>
      </div>

      {loading ? <div className="page-loading"><div className="spinner"></div></div> : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>App ID</th><th>Student</th><th>Drive</th><th>Company</th><th>Round</th><th>Status</th><th>Applied At</th>
                {canManage && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {applications.length === 0 ? (
                <tr><td colSpan="8" className="empty-td">No applications found</td></tr>
              ) : applications.map(a => (
                <tr key={a._id}>
                  <td>{a.applicationId}</td>
                  <td>
                    <div className="student-cell">
                      <strong>{a.student?.name}</strong>
                      <span>{a.student?.department}</span>
                    </div>
                  </td>
                  <td>{a.drive?.title || '-'}</td>
                  <td>{a.drive?.company?.name || '-'}</td>
                  <td>Round {a.currentRound}</td>
                  <td><span className={`badge badge-status-${a.status}`}>{a.status}</span></td>
                  <td>{new Date(a.appliedAt).toLocaleDateString()}</td>
                  {canManage && (
                    <td className="actions">
                      <button className="btn-edit" onClick={() => openEdit(a)}>✏️</button>
                      {user?.role === 'admin' && <button className="btn-delete" onClick={() => handleDelete(a._id)}>🗑️</button>}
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
              <h2>{editApp ? 'Update Application' : 'New Application'}</h2>
              <button onClick={() => setShowForm(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              {!editApp && (
                <>
                  <div className="form-group">
                    <label>Student</label>
                    <select name="student" value={formData.student} onChange={handleFormChange} required>
                      <option value="">Select Student</option>
                      {students.map(s => <option key={s._id} value={s._id}>{s.name} ({s.studentId})</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Drive</label>
                    <select name="drive" value={formData.drive} onChange={handleFormChange} required>
                      <option value="">Select Drive</option>
                      {drives.map(d => <option key={d._id} value={d._id}>{d.title} - {d.company?.name}</option>)}
                    </select>
                  </div>
                </>
              )}
              {editApp && (
                <div className="form-row">
                  <div className="form-group">
                    <label>Status</label>
                    <select name="status" value={formData.status} onChange={handleFormChange}>
                      <option value="applied">Applied</option>
                      <option value="shortlisted">Shortlisted</option>
                      <option value="selected">Selected</option>
                      <option value="rejected">Rejected</option>
                      <option value="withdrawn">Withdrawn</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Current Round</label>
                    <input name="currentRound" type="number" min="1" value={formData.currentRound} onChange={handleFormChange} />
                  </div>
                </div>
              )}
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn-primary">{editApp ? 'Update' : 'Apply'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Applications;
