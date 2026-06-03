import React, { useEffect, useState } from 'react';
import { getInterviews, scheduleInterview, updateInterviewResult, getApplications } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Interviews = () => {
  const { user } = useAuth();
  const [interviews, setInterviews] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ result: '' });
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [showResultForm, setShowResultForm] = useState(false);
  const [selectedInterview, setSelectedInterview] = useState(null);
  const [formData, setFormData] = useState({ application: '', interviewer: '', round: 1, scheduledAt: '' });
  const [result, setResult] = useState('pending');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchInterviews = async () => {
    setLoading(true);
    try {
      const res = await getInterviews({ page, limit: 10, ...filters });
      setInterviews(res.data.data);
      setPages(res.data.pages);
      setTotal(res.data.total);
    } catch (err) {
      setError('Failed to fetch interviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchInterviews(); }, [page, filters]);
  useEffect(() => {
    getApplications({ limit: 200, status: 'shortlisted' }).then(r => setApplications(r.data.data)).catch(() => {});
  }, []);

  const handleFilterChange = (e) => { setFilters({ ...filters, [e.target.name]: e.target.value }); setPage(1); };
  const handleFormChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSchedule = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      await scheduleInterview(formData);
      setSuccess('Interview scheduled successfully');
      setShowScheduleForm(false);
      fetchInterviews();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to schedule interview');
    }
  };

  const openResultUpdate = (interview) => {
    setSelectedInterview(interview);
    setResult(interview.result);
    setShowResultForm(true);
  };

  const handleUpdateResult = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      await updateInterviewResult(selectedInterview._id, { result });
      setSuccess('Interview result updated');
      setShowResultForm(false);
      fetchInterviews();
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    }
  };

  const canManage = ['admin', 'placement_officer'].includes(user?.role);
  const resultColor = { pending: 'gray', pass: 'green', fail: 'red' };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Interviews</h1>
          <p className="page-subtitle">Total: {total} interviews</p>
        </div>
        {canManage && <button id="schedule-interview-btn" className="btn-primary" onClick={() => setShowScheduleForm(true)}>+ Schedule Interview</button>}
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="filters-bar">
        <select id="filter-interview-result" name="result" value={filters.result} onChange={handleFilterChange} className="filter-select">
          <option value="">All Results</option>
          <option value="pending">Pending</option>
          <option value="pass">Pass</option>
          <option value="fail">Fail</option>
        </select>
      </div>

      {loading ? <div className="page-loading"><div className="spinner"></div></div> : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Interview ID</th><th>Student</th><th>Drive</th><th>Interviewer</th><th>Round</th><th>Scheduled At</th><th>Result</th>
                {canManage && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {interviews.length === 0 ? (
                <tr><td colSpan="8" className="empty-td">No interviews found</td></tr>
              ) : interviews.map(i => (
                <tr key={i._id}>
                  <td>{i.interviewId}</td>
                  <td><strong>{i.application?.student?.name}</strong><br /><small>{i.application?.student?.email}</small></td>
                  <td>{i.application?.drive?.title || '-'}</td>
                  <td>{i.interviewer}</td>
                  <td>Round {i.round}</td>
                  <td>{new Date(i.scheduledAt).toLocaleString()}</td>
                  <td><span className={`badge badge-result-${i.result}`}>{i.result}</span></td>
                  {canManage && (
                    <td className="actions">
                      <button id={`update-result-${i._id}`} className="btn-edit" onClick={() => openResultUpdate(i)}>Update Result</button>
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

      {/* Schedule Modal */}
      {showScheduleForm && (
        <div className="modal-overlay" onClick={() => setShowScheduleForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Schedule Interview</h2>
              <button onClick={() => setShowScheduleForm(false)}>✕</button>
            </div>
            <form onSubmit={handleSchedule} className="modal-form">
              <div className="form-group">
                <label>Application</label>
                <select name="application" value={formData.application} onChange={handleFormChange} required>
                  <option value="">Select Application</option>
                  {applications.map(a => (
                    <option key={a._id} value={a._id}>
                      {a.student?.name} → {a.drive?.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Interviewer Name</label><input name="interviewer" value={formData.interviewer} onChange={handleFormChange} required placeholder="Interviewer name" /></div>
                <div className="form-group"><label>Round</label><input name="round" type="number" min="1" value={formData.round} onChange={handleFormChange} required /></div>
              </div>
              <div className="form-group"><label>Scheduled Date & Time</label><input name="scheduledAt" type="datetime-local" value={formData.scheduledAt} onChange={handleFormChange} required /></div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setShowScheduleForm(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Schedule</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update Result Modal */}
      {showResultForm && selectedInterview && (
        <div className="modal-overlay" onClick={() => setShowResultForm(false)}>
          <div className="modal modal-sm" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Update Interview Result</h2>
              <button onClick={() => setShowResultForm(false)}>✕</button>
            </div>
            <form onSubmit={handleUpdateResult} className="modal-form">
              <p className="modal-subtitle">
                <strong>{selectedInterview.application?.student?.name}</strong> — Round {selectedInterview.round}
              </p>
              <div className="form-group">
                <label>Result</label>
                <div className="result-options">
                  {['pending', 'pass', 'fail'].map(r => (
                    <label key={r} className={`result-option result-${r} ${result === r ? 'selected' : ''}`}>
                      <input type="radio" name="result" value={r} checked={result === r} onChange={(e) => setResult(e.target.value)} />
                      {r.charAt(0).toUpperCase() + r.slice(1)}
                    </label>
                  ))}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setShowResultForm(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Update</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Interviews;
