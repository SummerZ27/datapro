# Data Chat App

A React-based web application that allows you to upload CSV and XLSX data files and query an LLM chatbot about the uploaded data.

## Features

- 📁 **File Upload**: Drag and drop or select CSV and XLSX files
- 📊 **Data Parsing**: Automatic parsing of CSV and Excel files
- 💬 **Chat Interface**: ChatGPT-like interface for querying your data
- 🤖 **OpenAI Integration**: Direct integration with OpenAI API to analyze your data
- 🗂️ **Dataset Management**: View, manage, and activate/deactivate datasets
- ✅ **Active Dataset Indicator**: See which datasets are currently being used for chat
- 💾 **Persistent Storage**: Datasets are saved in localStorage and persist across sessions
- 🎨 **Modern UI**: Clean, modern interface with purple theme

## Getting Started

### Prerequisites

- Node.js (v20.19.0 or >=22.12.0 recommended)
- npm or yarn

### Installation

1. Clone the repository or navigate to the project directory:
```bash
cd data-chat-app
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to the URL shown in the terminal (typically `http://localhost:5173`)

## Configuration

### OpenAI API Setup

The app uses OpenAI API to answer questions about your data. To set it up:

1. **Get an OpenAI API Key**:
   - Sign up or log in at [https://platform.openai.com](https://platform.openai.com)
   - Navigate to API Keys section
   - Create a new API key

2. **Create a `.env` file** in the root directory:
```bash
# Create .env file
touch .env
```

3. **Add your API key to `.env`**:
```env
VITE_OPENAI_API_KEY=your_openai_api_key_here

# Optional: Specify which model to use (default: gpt-4o-mini)
# Options: gpt-4o, gpt-4o-mini, gpt-4-turbo, gpt-3.5-turbo
VITE_OPENAI_MODEL=gpt-4o-mini
```

4. **Restart the development server** for the changes to take effect.

### Mock Mode

If no API key is configured, the app will use mock responses for development. You'll see a warning in the browser console indicating mock mode is active.

**Note**: Make sure to add `.env` to your `.gitignore` file to keep your API key secure!

## Project Structure

```
data-chat-app/
├── src/
│   ├── components/
│   │   ├── Sidebar.jsx          # Left sidebar with navigation
│   │   ├── ChatArea.jsx         # Main chat area
│   │   ├── FileUpload.jsx       # File upload component
│   │   └── ChatMessages.jsx     # Message display component
│   ├── services/
│   │   ├── fileParser.js        # CSV/XLSX parsing logic
│   │   └── llmService.js        # LLM API integration
│   ├── App.jsx                  # Main app component
│   └── main.jsx                 # Entry point
├── public/
└── package.json
```

## Usage

1. **Upload Data**: 
   - Go to the Chat page
   - Click the upload area or drag and drop CSV/XLSX files
   - Files are automatically parsed and made active for chat

2. **Manage Datasets**:
   - Navigate to the "Datasets" page from the sidebar
   - View all uploaded datasets with their metadata
   - Activate/deactivate datasets using the power button
   - Delete datasets you no longer need
   - Export datasets as CSV files

3. **Query Data**: 
   - Active datasets are shown in the indicator above the chat input
   - Type your questions in the chat input
   - The OpenAI API will analyze your active datasets and provide answers
   - You can remove datasets from the current chat session using the X button on each dataset chip

4. **Get Answers**: 
   - The AI will analyze your data and provide detailed answers
   - Answers are based on the structure, columns, and sample data from your active datasets

## Supported File Formats

- CSV (Comma-Separated Values)
- XLSX (Excel files)

## Technologies Used

- React 19
- Vite
- PapaParse (CSV parsing)
- SheetJS (XLSX parsing)
- Lucide React (Icons)
- Axios (HTTP client)

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

## License

MIT
