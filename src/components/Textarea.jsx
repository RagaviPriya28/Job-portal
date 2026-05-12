import React from 'react';
import './Textarea.css';

const Textarea = ({ label, error, required, ...props }) => {
  return (
    <div className="input-group">
      {label && (
        <label className="input-label">
          {label} {required && <span className="text-error">*</span>}
        </label>
      )}
      <textarea
        className={`textarea-field ${error ? 'error' : ''}`}
        {...props}
      />
      {error && <span className="input-error">{error}</span>}
    </div>
  );
};

export default Textarea;
