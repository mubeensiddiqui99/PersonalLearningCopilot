import { Injectable, Logger } from '@nestjs/common';
import type { RagQueryResponse } from '@plc/shared';
import { PrismaService } from '../prisma/prisma.service';
import { GeminiService } from './gemini.service';
import { RagQueryDto } from './dto/rag-query.dto';
import { GenerateQuizDto } from './dto/generate-quiz.dto';

@Injectable()
export class RagService {
  private readonly logger = new Logger(RagService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly gemini: GeminiService
  ) {}

  async query(
    userId: string,
    dto: RagQueryDto
  ): Promise<RagQueryResponse> {
    this.logger.debug(
      `Received query for user ${userId}: "${dto.question}" (docs: ${dto.documentIds?.length ?? 0})`
    );

    const queryEmbedding = await this.gemini.embed(dto.question);
    const vectorLiteral = `'[${queryEmbedding.join(',')}]'`;

    const chunks = await this.prisma.$queryRawUnsafe<
      { id: string; documentId: string; userId: string; content: string; metadata: any; score: number }[]
    >(
      `SELECT dc."id",dc."documentId",dc."userId",dc."content",dc."metadata",
              (dc.embedding <-> ${vectorLiteral}::vector) AS score
       FROM "DocumentChunk" dc
       WHERE dc."userId" = $1
         AND ($2::text IS NULL OR EXISTS (
           SELECT 1 FROM "SourceDocument" sd
           WHERE sd.id = dc."documentId" AND sd.collection = $2::text
         ))
       ORDER BY dc.embedding <-> ${vectorLiteral}::vector
       LIMIT 5`,
      userId,
      dto.collection ?? null
    );

    if (chunks.length === 0) {
      return {
        answer: 'No ingested content yet. Please ingest some text first.',
        sources: []
      };
    }

    const context = chunks
      .map((c, idx) => {
        const label = idx + 1; // small numeric labels for nicer citations
        return `- [${label}] ${c.content.slice(0, 400)}${c.content.length > 400 ? '...' : ''}`;
      })
      .join('\n');

    const prompt = `You are a study assistant. Use only the provided context to answer.\n\nQuestion: ${dto.question}\n\nContext:\n${context}\n\nIf the answer is not in the context, say you do not have enough information. Use numeric citations like [1], [2] matching the context bullets (do not include long IDs).`;

    const modelAnswer = await this.gemini.generate(prompt);

    return {
      answer: modelAnswer,
      sources: chunks.map((c) => ({
        documentId: c.documentId,
        chunkId: c.id,
        title: (c.metadata as any)?.title ?? 'Untitled',
        score: Number(c.score ?? 0),
        snippet: c.content.slice(0, 200)
      }))
    };
  }

  async generateQuiz(userId: string, dto: GenerateQuizDto) {
    const num = dto.numQuestions ?? 5;
    const chunks = await this.prisma.documentChunk.findMany({
      where: {
        userId,
        ...(dto.documentId ? { documentId: dto.documentId } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: num * 2, // grab a bit more context than questions
      select: {
        content: true,
        documentId: true,
        id: true,
        metadata: true,
      },
    });

    if (chunks.length === 0) {
      return { questions: [], message: 'No content available. Ingest documents first.' };
    }

    const context = chunks
      .map((c, idx) => `(${idx + 1}) ${c.content.slice(0, 500)}`)
      .join('\n\n');

    const prompt = `You are a tutor. Using ONLY the provided context, produce ${num} multiple-choice quiz questions.
Context:
${context}

Return ONLY a JSON array with exactly ${num} objects. Each object must be:
{ "question": "<string>", "options": ["A","B","C","D"], "answer": "<one of options>", "explanation": "<string>" }
Do not include any other text.`;

    const raw = await this.gemini.generate(prompt);
    let cleaned = raw.trim();
    if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^[` ]*json/i, '').replace(/```/g, '').trim();
    }

    let parsed: any[] = [];
    try {
      parsed = JSON.parse(cleaned);
    } catch (err) {
      this.logger.warn(`Failed to parse quiz JSON: ${err}. Raw: ${cleaned.slice(0, 2000)}`);
      return { questions: [], message: 'Could not generate quiz. Please try again.' };
    }

    const questions = (parsed as any[])
      .filter(
        (q) =>
          q &&
          typeof q.question === 'string' &&
          Array.isArray(q.options) &&
          q.options.length >= 2 &&
          typeof q.answer === 'string'
      )
      .slice(0, num);

    return { questions };
  }
}
