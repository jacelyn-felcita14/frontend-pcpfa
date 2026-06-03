import React, { useEffect, useState } from 'react';
import { getCompanies, createCompany, updateCompany, deleteCompany } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Companies = () => {
  const { user } = useAuth();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ status: '', minPackage: '', maxPackage: '' });
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editCompany, setEditCompany] = useState(null);
  const [formData, setFormData] = useState({
    companyId: '', name: '', role: '', package: '', eligibleDepartments: '', minimumCgpa: '', driveDate: '', status: 'upcoming'
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const res = await getCompanies({ page, limit: 10, search, ...filters });
      setCompanies(res.data.data);
      setPages(res.data.pages);
      setTotal(res.data.total);
    } catch (err) {
      setError('Failed to fetch companies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCompanies(); }, [page, search, filters]);

  const handleFilterChange = (e) => { setFilters({ ...filters, [e.target.name]: e.target.value }); setPage(1); };
  const handleFormChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const openCreate = () => {
    setEditCompany(null);
    setFormData({ companyId: '', name: '', role: '', package: '', eligibleDepartments: '', minimumCgpa: '', driveDate: '', status: 'upcoming' });
    setShowForm(true);
  };

  const openEdit = (c) => {
    setEditCompany(c);
    setFormData({ ...c, eligibleDepartments: Array.isArray(c.eligibleDepartments) ? c.eligibleDepartments.join(', ') : '', driveDate: c.driveDate ? c.driveDate.split('T')[0] : '' });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      const data = { ...formData, package: parseFloat(formData.package), minimumCgpa: parseFloat(formData.minimumCgpa), eligibleDepartments: formData.eligibleDepartments.split(',').map(d => d.trim()).filter(Boolean) };
      if (editCompany) {
        await updateCompany(editCompany._id, data);
        setSuccess('Company updated');
      } else {
        await createCompany(data);
        setSuccess('Company created');
      }
      setShowForm(false);
      fetchCompanies();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this company?')) return;
    try {
      await deleteCompany(id);
      setSuccess('Company deleted');
      fetchCompanies();
    } catch (err) {
      setError('Delete failed');
    }
  };

  const canManage = ['admin', 'placement_officer'].includes(user?.role);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Companies</h1>
          <p className="page-subtitle">Total: {total} companies</p>
        </div>
        {canManage && <button id="create-company-btn" className="btn-primary" onClick={openCreate}>+ Add Company</button>}
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="filters-bar">
        <input id="search-companies" type="text" placeholder="🔍 Search company or role..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="search-input" />
        <select name="status" value={filters.status} onChange={handleFilterChange} className="filter-select">
          <option value="">All Status</option>
          <option value="upcoming">Upcoming</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <input name="minPackage" type="number" placeholder="Min Package (LPA)" value={filters.minPackage} onChange={handleFilterChange} className="filter-input" />
        <input name="maxPackage" type="number" placeholder="Max Package (LPA)" value={filters.maxPackage} onChange={handleFilterChange} className="filter-input" />
      </div>

      {loading ? <div className="page-loading"><div className="spinner"></div></div> : (
        <div className="cards-grid">
          {companies.length === 0 ? <p className="empty-state">No companies found</p> : companies.map(c => (
            <div key={c._id} className="company-card">
              <div className="company-card-header">
                <div className="company-avatar">{c.name.charAt(0)}</div>
                <div>
                  <h3>{c.name}</h3>
                  <p>{c.role}</p>
                </div>
                <span className={`badge badge-${c.status}`}>{c.status}</span>
              </div>
              <div className="company-card-body">
                <div className="company-stat">
                  <span className="label">Package</span>
                  <span className="value text-green">₹{c.package} LPA</span>
                </div>
                <div className="company-stat">
                  <span className="label">Min CGPA</span>
                  <span className="value">{c.minimumCgpa}</span>
                </div>
                <div className="company-stat">
                  <span className="label">Drive Date</span>
                  <span className="value">{c.driveDate ? new Date(c.driveDate).toLocaleDateString() : 'TBD'}</span>
                </div>
              </div>
              <div className="dept-tags">
                {(c.eligibleDepartments || []).map((d, i) => <span key={i} className="dept-tag">{d}</span>)}
              </div>
              {canManage && (
                <div className="card-actions">
                  <button className="btn-edit" onClick={() => openEdit(c)}>✏️ Edit</button>
                  {user?.role === 'admin' && <button className="btn-delete" onClick={() => handleDelete(c._id)}>🗑️ Delete</button>}
                </div>
              )}
            </div>
          ))}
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
              <h2>{editCompany ? 'Edit Company' : 'Add Company'}</h2>
              <button onClick={() => setShowForm(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-row">
                <div className="form-group"><label>Company ID</label><input name="companyId" value={formData.companyId} onChange={handleFormChange} required /></div>
                <div className="form-group"><label>Company Name</label><input name="name" value={formData.name} onChange={handleFormChange} required /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Role/Position</label><input name="role" value={formData.role} onChange={handleFormChange} required /></div>
                <div className="form-group"><label>Package (LPA)</label><input name="package" type="number" step="0.1" value={formData.package} onChange={handleFormChange} required /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Min CGPA</label><input name="minimumCgpa" type="number" step="0.1" min="0" max="10" value={formData.minimumCgpa} onChange={handleFormChange} required /></div>
                <div className="form-group"><label>Drive Date</label><input name="driveDate" type="date" value={formData.driveDate} onChange={handleFormChange} /></div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Status</label>
                  <select name="status" value={formData.status} onChange={handleFormChange}>
                    <option value="upcoming">Upcoming</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
              <div className="form-group"><label>Eligible Departments (comma-separated)</label><input name="eligibleDepartments" value={formData.eligibleDepartments} onChange={handleFormChange} placeholder="CSE, ECE, IT" /></div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn-primary">{editCompany ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Companies;
