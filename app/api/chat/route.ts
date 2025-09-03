import { openai } from '@ai-sdk/openai';
import { streamText, UIMessage, convertToModelMessages } from 'ai';
import { ChatOpenAI } from '@langchain/openai';
import { toUIMessageStream } from '@ai-sdk/langchain';
import { HumanMessage, SystemMessage, AIMessage } from '@langchain/core/messages';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  console.log('Received request:......2', req);

  const {
    messages,
    model = 'gpt-3.5-turbo-0125',
    useLangChain = false, // Add option to toggle between LangChain and direct OpenAI
  }: { messages: UIMessage[]; model: string; useLangChain?: boolean } =
    await req.json();

  // Option 1: Use LangChain with streaming
  if (useLangChain) {
    console.log('Using LangChain mode for model:', model);
    console.log('Received messages:', JSON.stringify(messages, null, 2));
    
    try {
      // Initialize LangChain model
      const langchainModel = new ChatOpenAI({
        modelName: model,
        temperature: 0.7,
        streaming: true,
        openAIApiKey: process.env.OPENAI_API_KEY,
      });

      // Extract text from the messages with parts structure
      const langchainMessages: any[] = [];
      
      // Add system message
      langchainMessages.push(
        new SystemMessage('You are a helpful assistant that can answer questions and help with tasks')
      );
      
      // Convert each message
      for (const msg of messages) {
        let content = '';
        
        // Handle messages with parts array (useChat format)
        if ((msg as any).parts && Array.isArray((msg as any).parts)) {
          content = (msg as any).parts
            .filter((part: any) => part.type === 'text')
            .map((part: any) => part.text)
            .join(' ');
        } 
        // Handle messages with direct content
        else if (typeof (msg as any).content === 'string') {
          content = (msg as any).content;
        }
        // Handle messages with content array
        else if ((msg as any).content && Array.isArray((msg as any).content)) {
          content = (msg as any).content
            .filter((part: any) => part.type === 'text')
            .map((part: any) => part.text)
            .join(' ');
        }

        if (content) {
          if (msg.role === 'user') {
            langchainMessages.push(new HumanMessage(content));
          } else if (msg.role === 'assistant') {
            langchainMessages.push(new AIMessage(content));
          }
        }
      }

      console.log('LangChain messages:', langchainMessages.map(m => ({ 
        type: m._getType(), 
        content: m.content 
      })));

      // Stream the response
      const stream = await langchainModel.stream(langchainMessages);
      console.log('Stream created successfully');

      // Convert LangChain stream to UI stream
      const uiStream = toUIMessageStream(stream);
      console.log('UI stream created successfully');
      
      return new Response(uiStream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        },
      });
    } catch (error) {
      console.error('LangChain error details:', error);
      // Fallback to regular OpenAI on error
      console.log('Falling back to regular OpenAI');
      const result = streamText({
        model: openai(model),
        messages: convertToModelMessages(messages),
        system: 'You are a helpful assistant that can answer questions and help with tasks',
      });
      return result.toUIMessageStreamResponse({
        sendSources: true,
        sendReasoning: true,
      });
    }
  }

  // Option 2: Use direct OpenAI (default)
  const result = streamText({
    model: openai(model),
    messages: convertToModelMessages(messages),
    system:
      'You are a helpful assistant that can answer questions and help with tasks',
  });

  // send sources and reasoning back to the client
  return result.toUIMessageStreamResponse({
    sendSources: true,
    sendReasoning: true,
  });
}