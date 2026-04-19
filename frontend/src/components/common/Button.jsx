import React from 'react';

export const Button = ({ children, variant = 'primary', loading, icon, ...props }) => {
  return (
    <button 
      className={`btn btn-${variant} ${loading ? 'loading' : ''}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? (
        <span className="spinner"></span>
      ) : (
        <>
          {icon && <span className="btn-icon">{icon}</span>}
          {children}
        </>
      )}
    </button>
  );
};
