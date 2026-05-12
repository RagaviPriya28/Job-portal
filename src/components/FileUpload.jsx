import React, { useRef, useState } from 'react';
import { Upload, File, X } from 'lucide-react';
import './FileUpload.css';

const FileUpload = ({ 
  onFileSelect, 
  accept = '.pdf,.doc,.docx', 
  label = 'Upload Resume',
  helperText = 'PDF, DOC, DOCX up to 5MB'
}) => {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      onFileSelect(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      setSelectedFile(file);
      onFileSelect(file);
    }
  };

  const removeFile = (e) => {
    e.stopPropagation();
    setSelectedFile(null);
    onFileSelect(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="file-upload-container">
      <div 
        className={`file-upload-dropzone ${isDragging ? 'active' : ''}`}
        onClick={() => fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input 
          type="file" 
          ref={fileInputRef}
          onChange={handleFileChange}
          accept={accept}
          style={{ display: 'none' }}
        />
        
        <Upload className="file-upload-icon" size={32} />
        <p className="file-upload-text">
          <strong>Click to upload</strong> or drag and drop
        </p>
        <p className="file-upload-helper">{helperText}</p>
      </div>

      {selectedFile && (
        <div className="file-upload-selected">
          <div className="file-info">
            <File size={18} className="gradient-text" />
            <span>{selectedFile.name}</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
              ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
            </span>
          </div>
          <button className="file-remove" onClick={removeFile}>
            <X size={18} />
          </button>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
