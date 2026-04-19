import React from 'react';
import { X, AlertTriangle } from 'lucide-react';
import './AlertBanner.css';

export const AlertBanner = ({ type = 'info', message, items = [] }) => {
  return (
    <div className={`alert-banner alert-${type}`}>
      <div className="alert-content">
        <AlertTriangle size={24} className="alert-icon" />
        <div className="alert-text">
          <h4>{message}</h4>
          {items.length > 0 && (
            <ul className="alert-items">
              {items.map((item, idx) => (
                <li key={idx}>{item.name} ({item.stockLevel} left)</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
