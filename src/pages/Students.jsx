import React, { useEffect, useState } from 'react';
import { getStudents, createStudent, updateStudent, deleteStudent } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Students = () => {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ department: '', status: '', minCgpa: '', maxCgpa: '' });
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editStudent, setEditStudent] = useState(null);
  const [formData, setFormData] = useState({
    studentId: '', name: '', email: '', department: '', cgpa: '', skills: '', graduationYear: '', phone: '', status: 'active'
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10, search, ...filters };
      const res = await getStudents(params);
      setStudents(res.data.data);
      setPages(res.data.pages);
      setTotal(res.data.total);
    } catch (err) {
      setError('Failed to fetch students');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStudents(); }, [page, search, filters]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setPage(1);
  };

  const handleFormChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const openCreate = () => {
    setEditStudent(null);
    setFormData({ studentId: '', name: '', email: '', department: '', cgpa: '', skills: '', graduationYear: '', phone: '', status: 'active' });
    setShowForm(true);
  };

  const openEdit = (s) => {
    setEditStudent(s);
    setFormData({ ...s, skills: Array.isArray(s.skills) ? s.skills.join(', ') : s.skills });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      const data = { ...formData, skills: formData.skills.split(',').map(s => s.trim()).filter(Boolean), cgpa: parseFloat(formData.cgpa), graduationYear: parseInt(formData.graduationYear) };
      if (editStudent) {
        await updateStudent(editStudent._id, data);
        setSuccess('Student updated successfully');
      } else {
        await createStudent(data);
        setSuccess('Student created successfully');
      }
      setShowForm(false);
      fetchStudents();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this student?')) return;
    try {
      await deleteStudent(id);
      setSuccess('Student deleted');
      fetchStudents();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  const canManage = ['admin', 'placement_officer'].includes(user?.role);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Students</h1>
          <p className="page-subtitle">Total: {total} students</p>
        </div>
        {canManage && (
          <button id="create-student-btn" className="btn-primary" onClick={openCreate}>+ Add Student</button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Filters */}
      <div className="filters-bar">
        <input id="search-students" type="text" placeholder="🔍 Search by name, email, ID..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="search-input" />
        <input name="department" type="text" placeholder="Department" value={filters.department} onChange={handleFilterChange} className="filter-input" />
        <select name="status" value={filters.status} onChange={handleFilterChange} className="filter-select">
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="placed">Placed</option>
          <option value="not_placed">Not Placed</option>
          <option value="opted_out">Opted Out</option>
        </select>
        <input name="minCgpa" type="number" placeholder="Min CGPA" value={filters.minCgpa} onChange={handleFilterChange} className="filter-input small" min="0" max="10" step="0.1" />
        <input name="maxCgpa" type="number" placeholder="Max CGPA" value={filters.maxCgpa} onChange={handleFilterChange} className="filter-input small" min="0" max="10" step="0.1" />
      </div>

      {/* Table */}
      {loading ? (
        <div className="page-loading"><div className="spinner"></div></div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th><th>Name</th><th>Email</th><th>Dept</th><th>CGPA</th><th>Skills</th><th>Year</th><th>Status</th>
                {canManage && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr><td colSpan="9" className="empty-td">No students found</td></tr>
              ) : students.map(s => (
                <tr key={s._id}>
                  <td>{s.studentId}</td>
                  <td><strong>{s.name}</strong></td>
                  <td>{s.email}</td>
                  <td>{s.department}</td>
                  <td><span className={`cgpa ${s.cgpa >= 8 ? 'high' : s.cgpa >= 6 ? 'mid' : 'low'}`}>{s.cgpa}</span></td>
                  <td><div className="skills-wrap">{(s.skills || []).map((sk, i) => <span key={i} className="skill-tag">{sk}</span>)}</div></td>
                  <td>{s.graduationYear}</td>
                  <td><span className={`badge badge-${s.status}`}>{s.status}</span></td>
                  {canManage && (
                    <td className="actions">
                      <button className="btn-edit" onClick={() => openEdit(s)}>✏️</button>
                      {user?.role === 'admin' && <button className="btn-delete" onClick={() => handleDelete(s._id)}>🗑️</button>}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      <div className="pagination">
        <button disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
        <span>Page {page} of {pages}</span>
        <button disabled={page === pages} onClick={() => setPage(p => p + 1)}>Next →</button>
      </div>

      {/* Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editStudent ? 'Edit Student' : 'Add Student'}</h2>
              <button onClick={() => setShowForm(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Student ID</label>
                  <input name="studentId" value={formData.studentId} onChange={handleFormChange} required placeholder="e.g. STU001" />
                </div>
                <div className="form-group">
                  <label>Full Name</label>
                  <input name="name" value={formData.name} onChange={handleFormChange} required placeholder="Full name" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Email</label>
                  <input name="email" type="email" value={formData.email} onChange={handleFormChange} required />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input name="phone" value={formData.phone} onChange={handleFormChange} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Department</label>
                  <input name="department" value={formData.department} onChange={handleFormChange} required />
                </div>
                <div className="form-group">
                  <label>CGPA (0-10)</label>
                  <input name="cgpa" type="number" step="0.01" min="0" max="10" value={formData.cgpa} onChange={handleFormChange} required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Graduation Year</label>
                  <input name="graduationYear" type="number" value={formData.graduationYear} onChange={handleFormChange} required />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select name="status" value={formData.status} onChange={handleFormChange}>
                    <option value="active">Active</option>
                    <option value="placed">Placed</option>
                    <option value="not_placed">Not Placed</option>
                    <option value="opted_out">Opted Out</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Skills (comma-separated)</label>
                <input name="skills" value={formData.skills} onChange={handleFormChange} placeholder="React, Node.js, Python" />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn-primary">{editStudent ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Students;
