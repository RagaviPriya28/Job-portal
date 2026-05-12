import React from 'react';
import './StatusBadge.css';

const StatusBadge = ({ status, className = '' }) => {
  const getStatusClass = (status) => {
    const s = status?.toLowerCase();
    if (s?.includes('pending')) return 'badge-pending';
    if (s?.includes('applied')) return 'badge-applied';
    if (s?.includes('interview')) return 'badge-interview';
    if (s?.includes('accepted') || s?.includes('hired')) return 'badge-accepted';
    if (s?.includes('rejected')) return 'badge-rejected';
    if (s?.includes('active') || s?.includes('open')) return 'badge-active';
    if (s?.includes('closed')) return 'badge-closed';
    return '';
  };

  return (
    <span className={`badge ${getStatusClass(status)} ${className}`}>
      {status}
    </span>
  );
};

export default StatusBadge;
