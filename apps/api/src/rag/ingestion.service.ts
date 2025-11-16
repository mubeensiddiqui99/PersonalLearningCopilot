import { Injectable, Logger } from "@nestjs/common";
import { randomUUID } from "crypto";
import { PrismaService } from "../prisma/prisma.service";
import { GeminiService } from "./gemini.service";
// pdf-parse v2 exports a PDFParse class; pull it from the CommonJS export.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { PDFParse } = require("pdf-parse");

@Injectable()
export class IngestionService {
  private readonly logger = new Logger(IngestionService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly gemini: GeminiService
  ) {}

  async ingestPlainText(userId: string, title: string, content: string) {
    const doc = await this.prisma.sourceDocument.create({
      data: {
        userId,
        title,
        storagePath: `inline:${Date.now()}`,
        mimeType: "text/plain",
        status: "READY",
      },
    });

    const chunks = this.chunkText(content);

    for (const chunk of chunks) {
      const id = randomUUID();
      const embedding = await this.gemini.embed(chunk);
      const vectorLiteral = `[${embedding.join(",")}]`; // raw vector literal for pgvector

      await this.prisma.$executeRawUnsafe(
        'INSERT INTO "DocumentChunk" ("id","documentId","userId","content","tokens","metadata","embedding","createdAt") VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7::vector,NOW())',
        id,
        doc.id,
        userId,
        chunk,
        chunk.length,
        JSON.stringify({ title }),
        vectorLiteral
      );
    }

    this.logger.log(
      `Ingested doc ${doc.id} for user ${userId} with ${chunks.length} chunks`
    );
    return { ...doc, chunkCount: chunks.length };
  }

  async ingestFile(
    userId: string,
    filename: string,
    mimeType: string,
    buffer: Buffer
  ) {
    const isPdf =
      mimeType === "application/pdf" ||
      filename.toLowerCase().endsWith(".pdf");

    const text = isPdf
      ? await this.extractPdf(buffer)
      : buffer.toString("utf-8");

    const doc = await this.ingestPlainText(userId, filename, text);
    return doc;
  }

  private async extractPdf(buffer: Buffer): Promise<string> {
    try {
      const parser = new PDFParse({ data: buffer });
      const parsed = await parser.getText();
      await parser.destroy();
      return parsed?.text ?? "";
    } catch (err) {
      this.logger.error(`Failed to parse PDF: ${err}`);
      return "";
    }
  }
  

  async listDocuments(userId: string) {
    const docs = await this.prisma.sourceDocument.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      // cast select to any until Prisma client is regenerated with collection column
      select: {
        id: true,
        title: true,
        collection: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { chunks: true } },
      } as any,
    });

    return docs.map((d) => ({
      ...d,
      chunkCount: (d as any)._count?.chunks ?? 0,
    }));
  }

  async deleteDocument(userId: string, documentId: string) {
    await this.prisma.$transaction([
      this.prisma.documentChunk.deleteMany({
        where: { userId, documentId },
      }),
      this.prisma.sourceDocument.deleteMany({
        where: { id: documentId, userId },
      }),
    ]);
    return { ok: true };
  }

  async updateCollection(userId: string, documentId: string, collection: string | null) {
    await this.prisma.sourceDocument.updateMany({
      where: { id: documentId, userId },
      data: { collection } as any,
    });
    return { ok: true };
  }

  private chunkText(text: string, chunkSize = 500, overlap = 100): string[] {
    const normalized = text.replace(/\r\n/g, "\n").trim();
    if (!normalized) return [];

    const chunks: string[] = [];
    let start = 0;

    while (start < normalized.length) {
      const end = Math.min(start + chunkSize, normalized.length);
      const piece = normalized.slice(start, end);
      chunks.push(piece);
      if (end === normalized.length) break;
      start = end - overlap;
      if (start < 0) start = 0;
    }

    return chunks;
  }
}
