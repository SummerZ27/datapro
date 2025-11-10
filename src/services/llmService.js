import axios from 'axios';

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
const OPENAI_MODEL = import.meta.env.VITE_OPENAI_MODEL || 'gpt-4o-mini';
const USE_MOCK = !OPENAI_API_KEY;

// Mock LLM response for development (when API key is not configured)
const mockLLMResponse = async (userMessage, dataSummary) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Simple mock response based on the question
  const lowerMessage = userMessage.toLowerCase();
  
  if (lowerMessage.includes('row') || lowerMessage.includes('record')) {
    return `Based on the uploaded data, I can help you analyze the records. The data contains information across multiple columns. Would you like me to analyze specific rows or provide a summary of the data?`;
  } else if (lowerMessage.includes('column') || lowerMessage.includes('field')) {
    return `The uploaded data files contain the following columns: ${dataSummary.match(/Columns: (.+)/g)?.[0] || 'Various columns'}. I can help you analyze any specific column or provide insights about the data structure.`;
  } else if (lowerMessage.includes('summary') || lowerMessage.includes('overview')) {
    return `Here's a summary of your uploaded data: ${dataSummary.substring(0, 200)}... I can provide more detailed analysis if you have specific questions.`;
  } else {
    return `I understand you're asking about your data: "${userMessage}". Based on the uploaded files, I can help you analyze the data. Could you be more specific about what you'd like to know? For example, you could ask about specific columns, rows, trends, or calculations.`;
  }
};

export const sendMessageToLLM = async (userMessage, dataSummary) => {
  // Use mock if API key is not configured
  if (USE_MOCK) {
    console.warn('OpenAI API key not configured. Using mock responses. Set VITE_OPENAI_API_KEY in your .env file to use OpenAI.');
    return await mockLLMResponse(userMessage, dataSummary);
  }

  try {
    // Create system message with data context
    const systemMessage = `You are a helpful data analyst assistant. The user has uploaded one or more datasets, and you have access to the following information about the data:

${dataSummary}

Your role is to:
1. Answer questions about the data accurately and helpfully
2. Provide insights, summaries, and analysis based on the available data
3. Perform calculations when requested (averages, totals, counts, etc.)
4. Identify patterns, trends, or anomalies in the data
5. Explain your reasoning clearly

When answering:
- Be specific and reference actual data points when possible
- If asked about data that isn't in the provided sample, explain what you can infer from the available information
- Use clear, concise language
- If a calculation is needed, show your work or explain the approach
- If the question is ambiguous, ask for clarification or make reasonable assumptions and state them

Remember: You only have access to the data structure, columns, and sample rows provided above. Use this information to answer questions about the datasets.`;

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: OPENAI_MODEL,
        messages: [
          {
            role: 'system',
            content: systemMessage
          },
          {
            role: 'user',
            content: userMessage
          }
        ],
        temperature: 0.7,
        max_tokens: 2000
      },
      {
        headers: {
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const content = response.data.choices[0]?.message?.content;
    
    if (!content) {
      throw new Error('No response content from OpenAI');
    }

    return content;
  } catch (error) {
    console.error('OpenAI API error:', error);
    
    // Provide helpful error messages
    if (error.response) {
      const status = error.response.status;
      const errorData = error.response.data;
      
      if (status === 401) {
        throw new Error('Invalid OpenAI API key. Please check your VITE_OPENAI_API_KEY environment variable.');
      } else if (status === 429) {
        throw new Error('OpenAI API rate limit exceeded. Please try again later.');
      } else if (status === 500) {
        throw new Error('OpenAI API server error. Please try again later.');
      } else {
        throw new Error(`OpenAI API error: ${status} - ${errorData?.error?.message || 'Unknown error'}`);
      }
    } else if (error.request) {
      throw new Error('Failed to connect to OpenAI API. Please check your internet connection.');
    } else {
      throw new Error(`Error: ${error.message}`);
    }
  }
};

