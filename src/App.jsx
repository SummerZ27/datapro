import { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';
import Datasets from './components/Datasets';
import { parseFile, formatDataForLLM } from './services/fileParser';
import { sendMessageToLLM } from './services/llmService';
import './App.css';

// Helper function to serialize file objects for localStorage
const serializeDataset = (dataset) => {
  return {
    ...dataset,
    file: {
      name: dataset.file.name,
      size: dataset.file.size,
      type: dataset.file.type,
      lastModified: dataset.file.lastModified
    }
  };
};

// Helper function to load datasets from localStorage
const loadDatasetsFromStorage = () => {
  try {
    const stored = localStorage.getItem('datasets');
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error loading datasets from localStorage:', error);
  }
  return [];
};

// Helper function to save datasets to localStorage
const saveDatasetsToStorage = (datasets) => {
  try {
    if (datasets.length === 0) {
      localStorage.removeItem('datasets');
    } else {
      const serialized = datasets.map(serializeDataset);
      localStorage.setItem('datasets', JSON.stringify(serialized));
    }
  } catch (error) {
    console.error('Error saving datasets to localStorage:', error);
  }
};

function App() {
  const [uploadedData, setUploadedData] = useState([]);
  const [messages, setMessages] = useState([]);
  const [allDatasets, setAllDatasets] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();
  
  const [recentChats] = useState([
    'Sample Chat',
    'Sample Chat',
    'Sample Chat'
  ]);

  // Load datasets from localStorage on mount
  useEffect(() => {
    const storedDatasets = loadDatasetsFromStorage();
    setAllDatasets(storedDatasets);
    // Also set uploadedData from stored datasets for chat context
    setUploadedData(storedDatasets);
  }, []);

  // Save datasets to localStorage whenever they change
  useEffect(() => {
    saveDatasetsToStorage(allDatasets);
  }, [allDatasets]);

  const handleFileUpload = async (files) => {
    try {
      const parsedFiles = await Promise.all(
        files.map(file => parseFile(file))
      );

      // Update both uploadedData (for current chat) and allDatasets (persistent storage)
      setUploadedData(prev => [...prev, ...parsedFiles]);
      setAllDatasets(prev => {
        // Avoid duplicates by checking file name and size
        const newDatasets = [...prev];
        parsedFiles.forEach(parsed => {
          const exists = newDatasets.some(
            ds => ds.file.name === parsed.file.name && ds.file.size === parsed.file.size
          );
          if (!exists) {
            newDatasets.push(parsed);
          }
        });
        return newDatasets;
      });
    } catch (error) {
      console.error('Error parsing files:', error);
      alert('Error parsing files. Please make sure the files are valid CSV or XLSX files.');
    }
  };

  const handleDeleteDataset = (index) => {
    if (window.confirm('Are you sure you want to delete this dataset?')) {
      const datasetToDelete = allDatasets[index];
      
      setAllDatasets(prev => prev.filter((_, i) => i !== index));
      
      // Also remove from uploadedData if it was active
      setUploadedData(prev => 
        prev.filter(
          active => !(active.file?.name === datasetToDelete.file?.name && 
                     active.file?.size === datasetToDelete.file?.size)
        )
      );
    }
  };

  const handleRemoveDatasetFromChat = (index) => {
    // Remove dataset from current chat session only, not from persistent storage
    setUploadedData(prev => prev.filter((_, i) => i !== index));
  };

  // Helper function to check if a dataset is active (in uploadedData)
  const isDatasetActive = (dataset) => {
    return uploadedData.some(
      active => active.file?.name === dataset.file?.name && 
                active.file?.size === dataset.file?.size
    );
  };

  // Toggle dataset active/inactive status
  const handleToggleDatasetActive = (dataset) => {
    const isActive = isDatasetActive(dataset);
    
    if (isActive) {
      // Remove from uploadedData
      setUploadedData(prev => 
        prev.filter(
          active => !(active.file?.name === dataset.file?.name && 
                     active.file?.size === dataset.file?.size)
        )
      );
    } else {
      // Add to uploadedData
      setUploadedData(prev => [...prev, dataset]);
    }
  };

  const handleSendMessage = async (userMessage) => {
    // Add user message to chat
    const newUserMessage = {
      role: 'user',
      content: userMessage
    };
    
    setMessages(prev => [...prev, newUserMessage]);

    try {
      // Format data for LLM context
      const dataSummary = formatDataForLLM(uploadedData);
      
      // Get LLM response
      const llmResponse = await sendMessageToLLM(userMessage, dataSummary);
      
      // Add assistant message to chat
      const newAssistantMessage = {
        role: 'assistant',
        content: llmResponse
      };
      
      setMessages(prev => [...prev, newAssistantMessage]);
    } catch (error) {
      console.error('Error getting LLM response:', error);
      
      // Add error message
      const errorMessage = {
        role: 'assistant',
        content: `Sorry, I encountered an error: ${error.message}. Please try again or check your API configuration.`
      };
      
      setMessages(prev => [...prev, errorMessage]);
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    navigate('/');
    // Optionally clear uploaded data or keep it for new chat
    // setUploadedData([]);
  };

  const handleNavigation = (path) => {
    navigate(path);
  };

  return (
    <div className="app-container">
      <Sidebar 
        onNewChat={handleNewChat} 
        recentChats={recentChats}
        onNavigate={handleNavigation}
        currentPath={location.pathname}
      />
      <div className="main-content">
        <Routes>
          <Route 
            path="/" 
            element={
              <ChatArea
                uploadedData={uploadedData}
                onFileUpload={handleFileUpload}
                onSendMessage={handleSendMessage}
                messages={messages}
                onRemoveDataset={handleRemoveDatasetFromChat}
              />
            } 
          />
          <Route 
            path="/datasets" 
            element={
              <Datasets 
                datasets={allDatasets}
                onDeleteDataset={handleDeleteDataset}
                isDatasetActive={isDatasetActive}
                onToggleDatasetActive={handleToggleDatasetActive}
              />
            } 
          />
        </Routes>
      </div>
    </div>
  );
}

export default App;
