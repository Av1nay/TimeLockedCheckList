import React from "react";

export default function DashboardPage() {
  return (
    <div className="page dashboard-page">
      <h1>📊 Dashboard</h1>
      <div className="dashboard-container">
        <div className="stats-grid">
          <div className="stat-card">
            <h3>Today's Progress</h3>
            <p className="stat-value">0%</p>
          </div>
          <div className="stat-card">
            <h3>Current Streak</h3>
            <p className="stat-value">0 days</p>
          </div>
          <div className="stat-card">
            <h3>Tasks Completed</h3>
            <p className="stat-value">0</p>
          </div>
        </div>
      </div>
    </div>
  );
}
