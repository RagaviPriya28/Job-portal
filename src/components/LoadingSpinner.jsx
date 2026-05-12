import React from 'react';
import './LoadingSpinner.css';

const LoadingSpinner = ({ text = 'Loading...', fullPage = false }) => {
  const content = (
    <div className="spinner-container">
      <div className="spinner"></div>
      {text && <p className="spinner-text">{text}</p>}
    </div>
  );

  if (fullPage) {
    return (
      <div style={{ 
        height: '100vh', 
        width: '100%', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: 'var(--bg-main)'
      }}>
        {content}
      </div>
    );
  }

  return content;
};

export default LoadingSpinner;
