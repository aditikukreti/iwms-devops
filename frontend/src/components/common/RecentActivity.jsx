import React from 'react';
import './RecentActivity.css';

export const RecentActivity = ({ activities = [] }) => {
  return (
    <div className="recent-activity-card glass-panel">
      <div className="card-header">
        <h3>Recent Activity</h3>
      </div>
      <div className="activity-list">
        {activities.length === 0 ? (
          <p className="empty-state">No recent activity.</p>
        ) : (
          activities.map((activity, idx) => (
            <div key={idx} className="activity-item">
              <div className="activity-dot"></div>
              <div className="activity-details">
                <span className="activity-text">
                  <strong>{activity.performedBy}</strong> recorded <strong>{activity.movementType}</strong> of <strong>{activity.quantity}</strong> for <em>{activity.productName}</em>
                </span>
                <span className="activity-time">{new Date(activity.createdAt).toLocaleString()}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
