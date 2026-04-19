import React from 'react';

export const StockBadge = ({ level, reorderPoint }) => {
  let status = 'ok';
  let label = 'In Stock';

  if (level === 0) {
    status = 'danger';
    label = 'Out of Stock';
  } else if (level <= reorderPoint) {
    status = 'warning';
    label = 'Low Stock';
  }

  return (
    <div className="stock-badge-container">
      <span className={`badge badge-${status}`}>
        {label}
      </span>
      <span className="stock-count">{level} units</span>
    </div>
  );
};
