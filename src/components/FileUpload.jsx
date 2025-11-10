import { useState, useRef } from 'react';
import { Upload } from 'lucide-react';
import './FileUpload.css';

const FileUpload = ({ onFileUpload, uploadedFiles = [] }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  };

  const handleFileInput = (e) => {
    const files = Array.from(e.target.files);
    handleFiles(files);
  };

  const handleFiles = (files) => {
    const validFiles = files.filter(file => {
      const extension = file.name.split('.').pop().toLowerCase();
      return extension === 'csv' || extension === 'xlsx';
    });

    if (validFiles.length > 0) {
      onFileUpload(validFiles);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="file-upload-container">
      <div
        className={`upload-area ${isDragging ? 'dragging' : ''}`}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="upload-content">
          <div className="upload-text">Drag and drop data to upload</div>
          <div className="upload-subtext">Allowed file types: CSV, XLSX</div>
          <button className="upload-button" onClick={handleUploadClick}>
            <Upload size={18} />
            Upload Data
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".csv,.xlsx"
          onChange={handleFileInput}
          style={{ display: 'none' }}
        />
      </div>

    </div>
  );
};

export default FileUpload;

