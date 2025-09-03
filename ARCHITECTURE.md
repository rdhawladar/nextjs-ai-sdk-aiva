# Architecture Decisions

## Complete Rewrite Following Official AI SDK Elements Tutorial

**Decision**: Rebuilt project following the exact official AI SDK Elements chatbot tutorial

**Rationale**: 
- Follows official tutorial step-by-step for guaranteed compatibility
- Uses proper `useChat` hook with `sendMessage` pattern
- Implements `toUIMessageStreamResponse` for advanced features
- Supports reasoning, sources, and multiple content types
- Ensures full feature compatibility with AI Elements ecosystem

## Current Implementation

### Core Components (Following Official Tutorial)
- **useChat from @ai-sdk/react**: Official chat hook with proper message handling
- **sendMessage**: Correct message sending pattern with body parameters
- **message.parts**: Proper handling of different content types (text, reasoning, sources)
- **Conversation**: Container with auto-scroll and scroll button
- **PromptInput**: Full toolbar with model selection and web search toggle
- **Response/Reasoning/Sources**: Complete content type support

### API Structure (Official Pattern + LangChain)
- **Route**: `/api/chat` - Dual mode support
- **AI SDK Mode**: Uses `toUIMessageStreamResponse()` with `streamText`
- **LangChain Mode**: Uses `toUIMessageStream()` adapter for LangChain streaming
- **UIMessage/convertToModelMessages**: Proper message conversion
- **sendSources: true, sendReasoning: true**: Advanced features enabled
- **Model switching**: Configurable OpenAI models

### LangChain Integration
- **@ai-sdk/langchain**: Official adapter for LangChain streaming
- **ChatOpenAI**: LangChain's OpenAI model with streaming support
- **toUIMessageStream**: Converts LangChain streams to UI message format
- **Toggle Mode**: Switch between AI SDK and LangChain with button
- **Message Conversion**: Proper handling of HumanMessage, SystemMessage, AIMessage

### Components Used
- `conversation`: Chat container with scroll management
- `message`: Message display with user/assistant styling  
- `prompt-input`: Input form with submit handling
- `response`: Markdown rendering with syntax highlighting
- `code-block`: Code syntax highlighting

### Key Benefits
- **Automatic state management**: useChat handles all message state
- **Built-in streaming**: Real-time response display
- **Proper styling**: User/assistant message differentiation
- **Markdown support**: Automatic code block and formatting
- **Scroll management**: Auto-scroll to bottom with manual control
- **Accessibility**: Built-in keyboard and screen reader support

## File Structure
```
app/
  chat/page.tsx          # Main chat interface
  api/chat/route.ts      # Chat API endpoint
components/
  conversation.tsx       # AI Elements conversation
  message.tsx           # AI Elements message
  prompt-input.tsx      # AI Elements input
  response.tsx          # AI Elements response  
  code-block.tsx        # AI Elements code display
```