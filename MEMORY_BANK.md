# AI Chatbot Memory Bank - AI SDK with LangChain & OpenAI

## Core Dependencies
```bash
npm install ai @ai-sdk/react @ai-sdk/langchain @langchain/openai
```

## Architecture Overview
- **AI SDK**: Core framework for building AI applications
- **LangChain Adapter**: Bridge between LangChain and AI SDK (`@ai-sdk/langchain`)
- **OpenAI Provider**: LangChain's OpenAI integration (`@langchain/openai`)
- **React Hooks**: Client-side streaming UI (`@ai-sdk/react`)

## Implementation Pattern

### 1. Server-Side API Route
```typescript
// app/api/completion/route.ts
import { ChatOpenAI } from '@langchain/openai';
import { toDataStreamResponse } from '@ai-sdk/langchain';

export async function POST(req: Request) {
  const { prompt } = await req.json();
  
  // Initialize LangChain OpenAI model
  const model = new ChatOpenAI({
    model: 'gpt-3.5-turbo-0125',  // or 'gpt-4', 'gpt-4-turbo-preview'
    temperature: 0,                // 0-1: creativity level
    apiKey: process.env.OPENAI_API_KEY
  });
  
  // Stream the response
  const stream = await model.stream(prompt);
  
  // Convert LangChain stream to AI SDK response
  return toDataStreamResponse(stream);
}
```

### 2. Client-Side Component
```typescript
// app/chat/page.tsx
'use client';
import { useCompletion } from '@ai-sdk/react';

export default function Chat() {
  const { 
    completion,         // Current completion text
    input,             // Input field value
    handleInputChange, // Input change handler
    handleSubmit,      // Form submit handler
    isLoading,        // Loading state
    error            // Error state
  } = useCompletion({
    api: '/api/completion'  // API endpoint
  });
  
  return (
    <div>
      {/* Display streamed completion */}
      <div>{completion}</div>
      
      {/* Input form */}
      <form onSubmit={handleSubmit}>
        <input 
          value={input} 
          onChange={handleInputChange}
          disabled={isLoading}
        />
        <button type="submit" disabled={isLoading}>
          Send
        </button>
      </form>
      
      {/* Error handling */}
      {error && <div>Error: {error.message}</div>}
    </div>
  );
}
```

## Key Functions & Methods

### Server Functions
- `toDataStreamResponse(stream)`: Converts LangChain stream to AI SDK data stream response
- `model.stream(prompt)`: Streams LangChain model output

### Client Hooks
- `useCompletion()`: React hook for completion streaming
  - Returns: `{ completion, input, handleInputChange, handleSubmit, isLoading, error }`
  - Options: `{ api, initialInput, onFinish, onError }`

## Configuration Options

### ChatOpenAI Model Options
```typescript
{
  model: string,           // Model name
  temperature: number,     // 0-1, randomness
  maxTokens?: number,      // Max response length
  topP?: number,          // Nucleus sampling
  frequencyPenalty?: number, // -2.0 to 2.0
  presencePenalty?: number,  // -2.0 to 2.0
  apiKey: string,         // OpenAI API key
  streaming?: boolean     // Enable streaming (default: true)
}
```

### useCompletion Hook Options
```typescript
{
  api: string,             // API endpoint URL
  initialInput?: string,   // Default input value
  onFinish?: (completion: string) => void,
  onError?: (error: Error) => void,
  headers?: Record<string, string>,
  body?: object           // Additional body params
}
```

## Environment Variables
```env
OPENAI_API_KEY=your_openai_api_key_here
```

## Advanced Features

### 1. Chat with Memory
```typescript
import { ChatOpenAI } from '@langchain/openai';
import { BufferMemory } from 'langchain/memory';
import { ConversationChain } from 'langchain/chains';

const memory = new BufferMemory();
const model = new ChatOpenAI({ temperature: 0 });

const chain = new ConversationChain({
  llm: model,
  memory: memory
});
```

### 2. Custom Prompts
```typescript
import { PromptTemplate } from '@langchain/core/prompts';

const template = `You are a helpful assistant.
Human: {input}
Assistant:`;

const prompt = PromptTemplate.fromTemplate(template);
```

### 3. Streaming with Callbacks
```typescript
const stream = await model.stream(prompt, {
  callbacks: [{
    handleLLMStart: () => console.log('Started'),
    handleLLMEnd: () => console.log('Finished')
  }]
});
```

## Best Practices
1. **Error Handling**: Always implement error boundaries and fallbacks
2. **Rate Limiting**: Implement rate limiting for API calls
3. **Caching**: Consider caching responses for repeated queries
4. **Security**: Never expose API keys on client-side
5. **Streaming**: Use streaming for better UX with long responses
6. **Token Management**: Monitor and limit token usage

## Common Patterns

### Simple Completion
```typescript
const response = await model.invoke(prompt);
```

### Streaming Completion
```typescript
const stream = await model.stream(prompt);
for await (const chunk of stream) {
  console.log(chunk.content);
}
```

### Batch Processing
```typescript
const responses = await model.batch([prompt1, prompt2, prompt3]);
```

## Troubleshooting
- **CORS Issues**: Ensure API routes are properly configured
- **Streaming Not Working**: Check that model supports streaming
- **Authentication Errors**: Verify API key and permissions
- **Rate Limits**: Implement exponential backoff for retries