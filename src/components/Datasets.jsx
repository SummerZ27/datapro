import { useState, useEffect } from 'react';
import { Trash2, Download, Eye, EyeOff, Power, PowerOff } from 'lucide-react';
import './Datasets.css';

const Datasets = ({ datasets, onDeleteDataset, isDatasetActive, onToggleDatasetActive }) => {
  const [expandedDataset, setExpandedDataset] = useState(null);
  const [visibleRows, setVisibleRows] = useState({});

  useEffect(() => {
    // Initialize visible rows for all datasets
    const initialVisibleRows = {};
    datasets.forEach((dataset, index) => {
      initialVisibleRows[index] = 10; // Show first 10 rows by default
    });
    setVisibleRows(initialVisibleRows);
  }, [datasets]);

  const toggleDataset = (index) => {
    setExpandedDataset(expandedDataset === index ? null : index);
  };

  const showMoreRows = (index) => {
    setVisibleRows(prev => ({
      ...prev,
      [index]: (prev[index] || 10) + 20
    }));
  };

  const exportDataset = (dataset) => {
    const csvContent = [
      dataset.columns.join(','),
      ...dataset.data.map(row =>
        dataset.columns.map(col => {
          const value = row[col];
          // Escape commas and quotes in CSV
          if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return value || '';
        }).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    // Use the original filename or generate one if not available
    const filename = dataset.file?.name || `dataset-${Date.now()}.csv`;
    link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (datasets.length === 0) {
    return (
      <div className="datasets-container">
        <div className="datasets-header">
          <h1>Datasets</h1>
          <p className="datasets-subtitle">Upload data files to see them here</p>
        </div>
        <div className="empty-datasets">
          <div className="empty-message">
            <p>No datasets uploaded yet.</p>
            <p>Go to the chat page and upload CSV or XLSX files to get started.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="datasets-container">
      <div className="datasets-header">
        <h1>Datasets</h1>
        <p className="datasets-subtitle">{datasets.length} dataset{datasets.length !== 1 ? 's' : ''} available</p>
      </div>

      <div className="datasets-list">
        {datasets.map((dataset, index) => (
          <div key={index} className="dataset-card">
            <div className="dataset-card-header">
              <div className="dataset-info">
                <div className="dataset-name-row">
                  <h3 className="dataset-name">{dataset.file.name}</h3>
                  {isDatasetActive && onToggleDatasetActive && isDatasetActive(dataset) && (
                    <span className="active-badge">Active</span>
                  )}
                </div>
                <div className="dataset-meta">
                  <span>{dataset.data.length} rows</span>
                  <span>•</span>
                  <span>{dataset.columns.length} columns</span>
                  {dataset.file?.size && (
                    <>
                      <span>•</span>
                      <span>{formatFileSize(dataset.file.size)}</span>
                    </>
                  )}
                </div>
              </div>
              <div className="dataset-actions">
                {isDatasetActive && onToggleDatasetActive && (
                  <button
                    className={`action-button ${isDatasetActive(dataset) ? 'active-button' : ''}`}
                    onClick={() => onToggleDatasetActive(dataset)}
                    title={isDatasetActive(dataset) ? 'Deactivate dataset' : 'Activate dataset'}
                  >
                    {isDatasetActive(dataset) ? <Power size={18} /> : <PowerOff size={18} />}
                  </button>
                )}
                <button
                  className="action-button"
                  onClick={() => exportDataset(dataset)}
                  title="Download dataset"
                >
                  <Download size={18} />
                </button>
                <button
                  className="action-button"
                  onClick={() => onDeleteDataset(index)}
                  title="Delete dataset"
                >
                  <Trash2 size={18} />
                </button>
                <button
                  className="action-button toggle-button"
                  onClick={() => toggleDataset(index)}
                  title={expandedDataset === index ? 'Collapse' : 'Expand'}
                >
                  {expandedDataset === index ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {expandedDataset === index && (
              <div className="dataset-content">
                <div className="dataset-columns">
                  <strong>Columns:</strong>
                  <div className="columns-list">
                    {dataset.columns.map((col, colIndex) => (
                      <span key={colIndex} className="column-tag">{col}</span>
                    ))}
                  </div>
                </div>

                <div className="dataset-table-container">
                  <table className="dataset-table">
                    <thead>
                      <tr>
                        {dataset.columns.map((col, colIndex) => (
                          <th key={colIndex}>{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {dataset.data.slice(0, visibleRows[index] || 10).map((row, rowIndex) => (
                        <tr key={rowIndex}>
                          {dataset.columns.map((col, colIndex) => (
                            <td key={colIndex}>
                              {row[col] !== undefined && row[col] !== null
                                ? String(row[col])
                                : ''}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {dataset.data.length > (visibleRows[index] || 10) && (
                  <div className="load-more-container">
                    <button
                      className="load-more-button"
                      onClick={() => showMoreRows(index)}
                    >
                      Show more ({dataset.data.length - (visibleRows[index] || 10)} remaining)
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

const formatFileSize = (bytes) => {
  if (!bytes || bytes === 0) return 'Unknown size';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

export default Datasets;

