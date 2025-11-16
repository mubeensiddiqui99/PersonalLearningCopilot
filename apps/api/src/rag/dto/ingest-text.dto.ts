import { IsString, MaxLength } from 'class-validator';

export class IngestTextDto {
  @IsString()
  title!: string;

  @IsString()
  @MaxLength(5000)
  content!: string;
}
