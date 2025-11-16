import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';

@Injectable()
export class NotesService {
  constructor(private readonly prisma: PrismaService) {}

  create(userId: string, dto: CreateNoteDto) {
    return this.prisma.note.create({
      data: {
        userId,
        title: dto.title,
        content: dto.content,
        tags: dto.tags ?? [],
      },
    });
  }

  findAll(userId: string) {
    return this.prisma.note.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        title: true,
        content: true,
        tags: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  update(userId: string, id: string, dto: UpdateNoteDto) {
    return this.prisma.note.updateMany({
      where: { id, userId },
      data: {
        title: dto.title,
        content: dto.content,
        tags: dto.tags,
      },
    });
  }

  remove(userId: string, id: string) {
    return this.prisma.note.deleteMany({
      where: { id, userId },
    });
  }
}
