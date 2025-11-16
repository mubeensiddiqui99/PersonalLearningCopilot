import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '../prisma/prisma.module';
import { IngestionService } from './ingestion.service';
import { GeminiService } from './gemini.service';
import { RagController } from './rag.controller';
import { RagService } from './rag.service';

@Module({
  imports: [PrismaModule, ConfigModule],
  controllers: [RagController],
  providers: [RagService, IngestionService, GeminiService]
})
export class RagModule {}
