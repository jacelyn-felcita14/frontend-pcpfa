import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getPlacementAnalytics, getDepartmentAnalytics, getCompanyAnalytics, getDrives, getApplications, getInterviews } from '../services/api';

const StatCard = ({ title, value, icon, color, subtitle }) => (
  <div className={`stat-card stat-${color}`}>
    <div className="stat-icon">{icon}</div>
    <div className="stat-content">
      <h3 className="stat-value">{value ?? '-'}</h3>
      <p className="stat-title">{title}</p>
      {subtitle && <span className="stat-subtitle">{subtitle}</span>}
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [placement, setPlacement] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [upcomingDrives, setUpcomingDrives] = useState([]);
  const [recentInterviews, setRecentInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [pRes, dRes, cRes, drivesRes, intRes] = await Promise.all([
          getPlacementAnalytics(),
          getDepartmentAnalytics(),
          getCompanyAnalytics(),
          getDrives({ upcoming: true, limit: 5 }),
          getInterviews({ limit: 5 })
        ]);
        setPlacement(pRes.data.data);
        setDepartments(dRes.data.data);
        setCompanies(cRes.data.data);
        setUpcomingDrives(drivesRes.data.data);
        setRecentInterviews(intRes.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  if (loading) return <div className="page-loading"><div className="spinner"></div></div>;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Welcome back, <strong>{user?.name}</strong>!</p>
        </div>
        <span className={`role-badge role-${user?.role}`}>{user?.role?.replace('_', ' ')}</span>
      </div>

      {/* Placement Stats */}
      <div className="stats-grid">
        <StatCard title="Total Applications" value={placement?.totalApplications} icon="📝" color="blue" />
        <StatCard title="Shortlisted" value={placement?.shortlisted} icon="⭐" color="yellow" />
        <StatCard title="Selected" value={placement?.selected} icon="✅" color="green" />
        <StatCard title="Rejected" value={placement?.rejected} icon="❌" color="red" />
      </div>

      <div className="dashboard-grid">
        {/* Upcoming Drives */}
        <div className="card">
          <div className="card-header">
            <h2>🚀 Upcoming Drives</h2>
          </div>
          <div className="card-body">
            {upcomingDrives.length === 0 ? (
              <p className="empty-state">No upcoming drives</p>
            ) : (
              upcomingDrives.map(drive => (
                <div key={drive._id} className="list-item">
                  <div className="list-item-main">
                    <strong>{drive.title}</strong>
                    <span className={`badge badge-${drive.status}`}>{drive.status}</span>
                  </div>
                  <p className="list-item-sub">
                    {drive.company?.name} • {drive.mode} •
                    Deadline: {new Date(drive.registrationDeadline).toLocaleDateString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Interviews */}
        <div className="card">
          <div className="card-header">
            <h2>🎙️ Recent Interviews</h2>
          </div>
          <div className="card-body">
            {recentInterviews.length === 0 ? (
              <p className="empty-state">No interviews scheduled</p>
            ) : (
              recentInterviews.map(interview => (
                <div key={interview._id} className="list-item">
                  <div className="list-item-main">
                    <strong>{interview.application?.student?.name}</strong>
                    <span className={`badge badge-result-${interview.result}`}>{interview.result}</span>
                  </div>
                  <p className="list-item-sub">
                    Round {interview.round} • {interview.interviewer} •
                    {new Date(interview.scheduledAt).toLocaleDateString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Department Analytics */}
        <div className="card card-full">
          <div className="card-header">
            <h2>📊 Department Placement Rate</h2>
          </div>
          <div className="card-body">
            {departments.length === 0 ? (
              <p className="empty-state">No department data available</p>
            ) : (
              <div className="dept-table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Department</th>
                      <th>Total Students</th>
                      <th>Placed</th>
                      <th>Placement %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {departments.map((dept, i) => (
                      <tr key={i}>
                        <td>{dept.department}</td>
                        <td>{dept.totalStudents}</td>
                        <td>{dept.placedCount}</td>
                        <td>
                          <div className="progress-bar">
                            <div className="progress-fill" style={{ width: `${dept.placementPercentage}%` }}></div>
                            <span>{dept.placementPercentage}%</span>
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

        {/* Company Analytics */}
        <div className="card card-full">
          <div className="card-header">
            <h2>🏢 Company Analytics</h2>
          </div>
          <div className="card-body">
            {companies.length === 0 ? (
              <p className="empty-state">No company analytics available</p>
            ) : (
              <div className="dept-table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Company</th>
                      <th>Package (LPA)</th>
                      <th>Selected Students</th>
                      <th>Drive Participation</th>
                      <th>Total Applications</th>
                    </tr>
                  </thead>
                  <tbody>
                    {companies.map((c, i) => (
                      <tr key={i}>
                        <td><strong>{c.companyName}</strong></td>
                        <td className="text-green">₹{c.highestPackage} LPA</td>
                        <td>{c.selectedStudents}</td>
                        <td>{c.driveParticipationCount}</td>
                        <td>{c.totalApplications}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
