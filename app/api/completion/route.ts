import { openai } from '@ai-sdk/openai';
import { streamText } from 'ai';

export async function POST(req: Request) {
  const { prompt, messages = [] } = await req.json();
  
  console.log('Conversation history:', messages);
  
  // Build the conversation including history + current prompt
  const conversationMessages = [
    ...messages,
    { role: 'user', content: prompt }
  ];
  
  const result = streamText({
    model: openai('gpt-3.5-turbo-0125'),
    messages: conversationMessages,
  });
  
  return result.toTextStreamResponse();
}