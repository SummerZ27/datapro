import { Database, X } from 'lucide-react';
import './DatasetIndicator.css';

const DatasetIndicator = ({ datasets = [], onRemoveDataset }) => {
  if (datasets.length === 0) {
    return null;
  }

  return (
    <div className="dataset-indicator">
      <div className="dataset-indicator-content">
        <Database size={16} className="dataset-icon" />
        <span className="dataset-count">
          {datasets.length} dataset{datasets.length !== 1 ? 's' : ''} active
        </span>
        <div className="dataset-chips">
          {datasets.map((dataset, index) => (
            <div key={index} className="dataset-chip">
              <span className="dataset-chip-name">{dataset.file?.name || 'Unknown'}</span>
              {onRemoveDataset && (
                <button
                  className="dataset-chip-remove"
                  onClick={() => onRemoveDataset(index)}
                  title="Remove dataset"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DatasetIndicator;

