import React from 'react';

export const StatCard = ({ title, value, icon, trend, color = 'blue' }) => {
  return (
    <div className={`stat-card glass-panel border-top-${color}`}>
      <div className="stat-header">
        <h3 className="stat-title">{title}</h3>
        <div className={`stat-icon bg-${color}-soft text-${color}`}>
          {icon}
        </div>
      </div>
      <div className="stat-body">
        <h2 className="stat-value">{value}</h2>
        {trend && <span className={`stat-trend text-${color}`}>{trend}</span>}
      </div>
    </div>
  );
};
