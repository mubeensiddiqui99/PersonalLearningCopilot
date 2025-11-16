import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

type GeminiCandidate = {
  content?: {
    parts?: { text?: string }[];
  };
};

@Injectable()
export class GeminiService {
  private readonly logger = new Logger(GeminiService.name);
  private readonly apiKey: string;
  private readonly model: string;
  private readonly embedModel: string;

  constructor(private readonly config: ConfigService) {
    // use ConfigModule + validationSchema to enforce presence in production
    this.apiKey = this.config.getOrThrow<string>('GEMINI_API_KEY').trim();
    this.model = (this.config.get<string>('GEMINI_MODEL') ?? 'gemini-2.0-flash').trim();
    this.embedModel = (this.config.get<string>('GEMINI_EMBED_MODEL') ?? 'text-embedding-004').trim();
    this.logger.log(`Gemini config loaded: model=${this.model}, embedModel=${this.embedModel}`);
  }

  async generate(prompt: string): Promise<string> {
    if (!this.apiKey) {
      this.logger.warn('GEMINI_API_KEY missing; returning placeholder');
      return 'LLM not configured (missing GEMINI_API_KEY).';
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`;
    const body = {
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt }]
        }
      ]
    };

    const resp = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

    if (!resp.ok) {
      const text = await resp.text();
      this.logger.error(`Gemini error: ${resp.status} ${text}`);
      return 'LLM call failed.';
    }

    const data = (await resp.json()) as { candidates?: GeminiCandidate[] };
    const first = data.candidates?.[0];
    const content = first?.content?.parts?.map((p) => p.text).join('\n');
    return content ?? 'No response from model.';
  }

  async embed(text: string): Promise<number[]> {
    if (!this.apiKey) {
      this.logger.warn('GEMINI_API_KEY missing; returning zero vector');
      return Array(768).fill(0);
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.embedModel}:embedContent?key=${this.apiKey}`;
    const body = {
      content: {
        parts: [{ text }]
      }
    };

    const resp = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

    if (!resp.ok) {
      const textResp = await resp.text();
      this.logger.error(`Gemini embed error: ${resp.status} ${textResp}`);
      return Array(768).fill(0);
    }

    const data = (await resp.json()) as { embedding?: { values?: number[] } };
    if (!data.embedding?.values?.length) {
      this.logger.warn('Gemini embed returned empty vector');
      return Array(768).fill(0);
    }
    return data.embedding.values;
  }
}
