import React from 'react';
import './Input.css';

const Input = ({ 
  label, 
  error, 
  icon: Icon, 
  className = '', 
  ...props 
}) => {
  return (
    <div className={`input-container ${className}`}>
      {label && <label className="input-label">{label}</label>}
      <div className={`input-wrapper ${Icon ? 'input-with-icon' : ''}`}>
        {Icon && <Icon className="input-icon" size={18} />}
        <input 
          className={`input-field ${error ? 'error' : ''}`} 
          {...props} 
        />
      </div>
      {error && <span className="input-error-msg">{error}</span>}
    </div>
  );
};

export default Input;
