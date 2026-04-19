import React from 'react';
import './DataTable.css';

export const DataTable = ({ data, columns, loading, onRowClick }) => {
  if (loading) {
    return (
      <div className="table-loader">
        <div className="spinner"></div>
        <span>Loading data...</span>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return <div className="table-empty">No records found.</div>;
  }

  return (
    <div className="table-container glass-panel">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col, index) => (
              <th key={index}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIndex) => (
            <tr 
              key={row.id || rowIndex} 
              onClick={() => onRowClick && onRowClick(row)}
              className={onRowClick ? 'clickable-row' : ''}
            >
              {columns.map((col, colIndex) => (
                <td key={colIndex}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
