import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { join } from 'path';
import * as Joi from 'joi';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { RagModule } from './rag/rag.module';
import { NotesModule } from './notes/notes.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      // Resolve env file from multiple locations to avoid missing keys in prod builds / dist
      envFilePath: [
        '.env',
        '../.env',
        '../../.env',
        '../../../.env',
        join(__dirname, '..', '..', '..', '..', '.env'),
      ],
      validationSchema: Joi.object({
        GEMINI_API_KEY: Joi.string().required(),
        GEMINI_MODEL: Joi.string().optional(),
        GEMINI_EMBED_MODEL: Joi.string().optional(),
        DATABASE_URL: Joi.string().required(),
        JWT_SECRET: Joi.string().required(),
        NEXTAUTH_SECRET: Joi.string().optional(),
        NEXTAUTH_URL: Joi.string().optional(),
        WEB_ORIGIN: Joi.string().optional(),
      }),
    }),
    PrismaModule,
    AuthModule,
    RagModule,
    NotesModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
