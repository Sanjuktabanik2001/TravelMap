import axios from 'axios';
import { env } from '../../config/env.js';
import { OLLAMA_OPTIONS } from '../../config/constants.js';

export interface OllamaMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export async function generateText(
  prompt: string,
  model = env.OLLAMA_INTENT_MODEL,
  optionsKey: keyof typeof OLLAMA_OPTIONS = 'intent'
): Promise<string> {
  const response = await axios.post(
    `${env.OLLAMA_BASE_URL}/api/generate`,
    {
      model,
      prompt,
      stream: false,
      options: OLLAMA_OPTIONS[optionsKey],
    },
    { timeout: 60000 }
  );
  return response.data.response as string;
}

export async function generateStream(
  messages: OllamaMessage[],
  model = env.OLLAMA_DEFAULT_MODEL,
  onChunk: (token: string) => void,
  onDone: (fullText: string) => void,
  onError: (err: Error) => void
): Promise<void> {
  try {
    const response = await axios.post(
      `${env.OLLAMA_BASE_URL}/api/chat`,
      {
        model,
        messages,
        stream: true,
        options: OLLAMA_OPTIONS.chat,
      },
      { responseType: 'stream', timeout: 120000 }
    );

    let fullText = '';

    response.data.on('data', (chunk: Buffer) => {
      const lines = chunk.toString().split('\n').filter(Boolean);
      for (const line of lines) {
        try {
          const parsed = JSON.parse(line) as { message?: { content: string }; done?: boolean };
          if (parsed.message?.content) {
            fullText += parsed.message.content;
            onChunk(parsed.message.content);
          }
          if (parsed.done) onDone(fullText);
        } catch {
          // Partial NDJSON chunk — ignore
        }
      }
    });

    response.data.on('error', (err: Error) => onError(err));
  } catch (err) {
    onError(err instanceof Error ? err : new Error(String(err)));
  }
}

export async function checkOllamaHealth(): Promise<boolean> {
  try {
    await axios.get(`${env.OLLAMA_BASE_URL}/api/tags`, { timeout: 3000 });
    return true;
  } catch {
    return false;
  }
}

export async function generateWithImage(
  prompt: string,
  imageBase64: string,
  model = env.OLLAMA_VISION_MODEL
): Promise<string> {
  const response = await axios.post(
    `${env.OLLAMA_BASE_URL}/api/generate`,
    {
      model,
      prompt,
      images: [imageBase64],
      stream: false,
      options: { temperature: 0.3, num_ctx: 4096 },
    },
    { timeout: 90000 }
  );
  return response.data.response as string;
}
