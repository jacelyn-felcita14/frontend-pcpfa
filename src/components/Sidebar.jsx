import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: '📊', roles: ['admin', 'placement_officer', 'student'] },
  { path: '/students', label: 'Students', icon: '🎓', roles: ['admin', 'placement_officer'] },
  { path: '/companies', label: 'Companies', icon: '🏢', roles: ['admin', 'placement_officer', 'student'] },
  { path: '/drives', label: 'Drives', icon: '🚀', roles: ['admin', 'placement_officer', 'student'] },
  { path: '/applications', label: 'Applications', icon: '📝', roles: ['admin', 'placement_officer', 'student'] },
  { path: '/interviews', label: 'Interviews', icon: '🎙️', roles: ['admin', 'placement_officer'] },
  { path: '/profile', label: 'Profile', icon: '👤', roles: ['admin', 'placement_officer', 'student'] }
];

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, dispatch } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    dispatch({ type: 'LOGOUT' });
    navigate('/login');
  };

  const filteredItems = navItems.filter(item => item.roles.includes(user?.role));

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <div className="logo">
          {!collapsed && <span className="logo-text">PlacementPro</span>}
          <span className="logo-icon">🎯</span>
        </div>
        <button className="collapse-btn" onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? '→' : '←'}
        </button>
      </div>

      <div className="user-card">
        <div className="avatar">{user?.name?.charAt(0)?.toUpperCase() || 'U'}</div>
        {!collapsed && (
          <div className="user-info">
            <p className="user-name">{user?.name}</p>
            <span className={`role-badge role-${user?.role}`}>
              {user?.role?.replace('_', ' ')}
            </span>
          </div>
        )}
      </div>

      <nav className="sidebar-nav">
        {filteredItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
            title={collapsed ? item.label : ''}
          >
            <span className="nav-icon">{item.icon}</span>
            {!collapsed && <span className="nav-label">{item.label}</span>}
          </Link>
        ))}
      </nav>

      <button className="logout-btn" onClick={handleLogout}>
        <span>🚪</span>
        {!collapsed && <span>Logout</span>}
      </button>
    </aside>
  );
};

export default Sidebar;
