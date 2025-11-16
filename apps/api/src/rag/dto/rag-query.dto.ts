import { IsArray, IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';

export class RagQueryDto {
  @IsString()
  @MaxLength(2000)
  question!: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  documentIds?: string[];

  @IsOptional()
  @IsBoolean()
  followUp?: boolean;

  @IsOptional()
  @IsString()
  collection?: string;
}
