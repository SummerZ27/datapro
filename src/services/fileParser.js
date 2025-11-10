import Papa from 'papaparse';
import * as XLSX from 'xlsx';

export const parseFile = async (file) => {
  const extension = file.name.split('.').pop().toLowerCase();

  if (extension === 'csv') {
    return parseCSV(file);
  } else if (extension === 'xlsx') {
    return parseXLSX(file);
  } else {
    throw new Error('Unsupported file type');
  }
};

const parseCSV = (file) => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        resolve({
          file: file,
          data: results.data,
          columns: results.meta.fields || [],
          errors: results.errors
        });
      },
      error: (error) => {
        reject(error);
      }
    });
  });
};

const parseXLSX = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        
        if (jsonData.length === 0) {
          reject(new Error('Empty file'));
          return;
        }

        const headers = jsonData[0];
        const rows = jsonData.slice(1).map(row => {
          const obj = {};
          headers.forEach((header, index) => {
            obj[header] = row[index] || '';
          });
          return obj;
        });

        resolve({
          file: file,
          data: rows,
          columns: headers,
          errors: []
        });
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = (error) => {
      reject(error);
    };

    reader.readAsArrayBuffer(file);
  });
};

export const formatDataForLLM = (parsedFiles) => {
  if (!parsedFiles || parsedFiles.length === 0) {
    return 'No datasets are currently active. Please upload or activate datasets to analyze.';
  }

  let summary = `DATASETS OVERVIEW\n`;
  summary += `================\n\n`;
  summary += `Total datasets: ${parsedFiles.length}\n\n`;
  
  parsedFiles.forEach((parsed, index) => {
    const fileName = parsed.file?.name || 'Unknown file';
    const rowCount = parsed.data?.length || 0;
    const columns = parsed.columns || [];
    
    summary += `\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    summary += `DATASET ${index + 1}: ${fileName}\n`;
    summary += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;
    
    summary += `Metadata:\n`;
    summary += `  - Total rows: ${rowCount}\n`;
    summary += `  - Total columns: ${columns.length}\n`;
    summary += `  - Column names: ${columns.join(', ')}\n\n`;
    
    if (rowCount > 0) {
      // Show more sample data for better context (up to 10 rows or all if less)
      const sampleSize = Math.min(10, rowCount);
      const sampleData = parsed.data.slice(0, sampleSize);
      
      summary += `Sample Data (first ${sampleSize} of ${rowCount} rows):\n`;
      summary += `┌${'─'.repeat(60)}┐\n`;
      
      sampleData.forEach((row, rowIndex) => {
        // Format row data in a readable way
        const rowData = columns.map(col => {
          const value = row[col];
          if (value === null || value === undefined || value === '') {
            return 'N/A';
          }
          return String(value);
        }).join(' | ');
        
        summary += `│ Row ${rowIndex + 1}: ${rowData.substring(0, 58).padEnd(58)} │\n`;
      });
      
      summary += `└${'─'.repeat(60)}┘\n`;
      
      // Include data statistics if available
      if (rowCount > sampleSize) {
        summary += `\nNote: This dataset has ${rowCount} total rows. Only the first ${sampleSize} rows are shown above.\n`;
      }
      
      // Try to detect data types for numeric columns
      if (sampleData.length > 0) {
        const numericColumns = [];
        columns.forEach(col => {
          const sampleValues = sampleData
            .map(row => row[col])
            .filter(val => val !== null && val !== undefined && val !== '');
          
          if (sampleValues.length > 0) {
            const firstVal = sampleValues[0];
            // Check if it's a number
            if (!isNaN(firstVal) && !isNaN(parseFloat(firstVal))) {
              numericColumns.push(col);
            }
          }
        });
        
        if (numericColumns.length > 0) {
          summary += `\nNumeric columns detected: ${numericColumns.join(', ')}\n`;
        }
      }
    } else {
      summary += `⚠️ Warning: This dataset appears to be empty (0 rows).\n`;
    }
    
    summary += '\n';
  });

  return summary;
};

