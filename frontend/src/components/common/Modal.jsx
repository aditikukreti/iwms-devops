import React from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';
import './Modal.css';

export const Modal = ({ open, title, children, onClose, onConfirm, confirmText = 'Confirm', confirmVariant = 'primary' }) => {
  if (!open) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-container glass-panel">
        <div className="modal-header">
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>
        <div className="modal-body">
          {children}
        </div>
        <div className="modal-footer">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          {onConfirm && (
            <Button variant={confirmVariant} onClick={onConfirm}>
              {confirmText}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
