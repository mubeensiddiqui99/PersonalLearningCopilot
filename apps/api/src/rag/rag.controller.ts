import { Body, Controller, Get, Post, UploadedFile, UseGuards, UseInterceptors, Delete, Param, Patch } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import type { RagQueryResponse } from '@plc/shared';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { IngestTextDto } from './dto/ingest-text.dto';
import { RagQueryDto } from './dto/rag-query.dto';
import { IngestionService } from './ingestion.service';
import { RagService } from './rag.service';
import { GenerateQuizDto } from './dto/generate-quiz.dto';

@UseGuards(JwtAuthGuard)
@Controller('rag')
export class RagController {
  constructor(
    private readonly ragService: RagService,
    private readonly ingestionService: IngestionService
  ) {}

  @Post('query')
  query(
    @CurrentUser('id') userId: string,
    @Body() dto: RagQueryDto
  ): Promise<RagQueryResponse> {
    return this.ragService.query(userId, dto);
  }

  @Post('ingest/text')
  ingestText(
    @CurrentUser('id') userId: string,
    @Body() dto: IngestTextDto
  ) {
    return this.ingestionService.ingestPlainText(userId, dto.title, dto.content);
  }

  @Get('documents')
  listDocuments(@CurrentUser('id') userId: string) {
    return this.ingestionService.listDocuments(userId);
  }

  @Delete('documents/:id')
  deleteDocument(
    @CurrentUser('id') userId: string,
    @Param('id') id: string
  ) {
    return this.ingestionService.deleteDocument(userId, id);
  }

  @Patch('documents/:id/collection')
  updateCollection(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body('collection') collection?: string
  ) {
    return this.ingestionService.updateCollection(userId, id, collection ?? null);
  }

  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage()
    })
  )
  @Post('ingest/upload')
  async ingestUpload(
    @CurrentUser('id') userId: string,
    @UploadedFile()
    file?: Express.Multer.File
  ) {
    if (!file) {
      return { error: 'No file uploaded' };
    }
    return this.ingestionService.ingestFile(userId, file.originalname, file.mimetype, file.buffer);
  }

  @Post('quiz')
  generateQuiz(
    @CurrentUser('id') userId: string,
    @Body() dto: GenerateQuizDto
  ) {
    return this.ragService.generateQuiz(userId, dto);
  }
}
