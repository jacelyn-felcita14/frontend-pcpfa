import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
  const { user, dispatch } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch({ type: 'LOGOUT' });
    navigate('/login');
  };

  const roleLabel = { admin: '🛡️ Admin', placement_officer: '🎓 Placement Officer', student: '📚 Student' };

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Profile</h1>
      </div>

      <div className="profile-container">
        <div className="profile-card">
          <div className="profile-avatar-large">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <h2 className="profile-name">{user?.name}</h2>
          <span className={`role-badge-large role-${user?.role}`}>
            {roleLabel[user?.role] || user?.role}
          </span>

          <div className="profile-details">
            <div className="profile-detail-row">
              <span className="detail-label">Email</span>
              <span className="detail-value">{user?.email}</span>
            </div>
            <div className="profile-detail-row">
              <span className="detail-label">Role</span>
              <span className="detail-value">{user?.role?.replace('_', ' ')}</span>
            </div>
            <div className="profile-detail-row">
              <span className="detail-label">User ID</span>
              <span className="detail-value mono">{user?.id}</span>
            </div>
          </div>

          <div className="profile-permissions">
            <h3>Access Permissions</h3>
            <div className="permissions-grid">
              {user?.role === 'admin' && (
                <>
                  <div className="permission granted">✅ Manage Students</div>
                  <div className="permission granted">✅ Manage Companies</div>
                  <div className="permission granted">✅ Manage Drives</div>
                  <div className="permission granted">✅ Schedule Interviews</div>
                  <div className="permission granted">✅ Update Results</div>
                  <div className="permission granted">✅ View Analytics</div>
                  <div className="permission granted">✅ Delete Records</div>
                  <div className="permission granted">✅ Sync Data</div>
                </>
              )}
              {user?.role === 'placement_officer' && (
                <>
                  <div className="permission granted">✅ Manage Students</div>
                  <div className="permission granted">✅ Manage Drives</div>
                  <div className="permission granted">✅ Schedule Interviews</div>
                  <div className="permission granted">✅ Update Results</div>
                  <div className="permission granted">✅ View Analytics</div>
                  <div className="permission denied">❌ Delete Records</div>
                </>
              )}
              {user?.role === 'student' && (
                <>
                  <div className="permission granted">✅ View Companies</div>
                  <div className="permission granted">✅ Apply for Drives</div>
                  <div className="permission granted">✅ Track Applications</div>
                  <div className="permission denied">❌ Manage Students</div>
                  <div className="permission denied">❌ Schedule Interviews</div>
                  <div className="permission denied">❌ View Analytics</div>
                </>
              )}
            </div>
          </div>

          <button className="btn-logout-profile" onClick={handleLogout}>
            🚪 Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
