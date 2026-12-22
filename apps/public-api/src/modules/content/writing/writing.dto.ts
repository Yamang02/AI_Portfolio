import { Transform, Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { repeated } from '../../../shared/application/query';
import {
  CategoryCountDto,
  ListPageDto,
  NamedReferenceDto,
  RelatedContentDto,
  SeriesMembershipDto,
} from '../content.dto';

export class WritingListQueryDto {
  @ApiPropertyOptional({ maxLength: 200 })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  search?: string;

  @ApiPropertyOptional({ enum: ['article', 'dev_log', 'essay', 'note'], isArray: true })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => repeated(value))
  @IsArray()
  @ArrayMaxSize(100)
  @IsIn(['article', 'dev_log', 'essay', 'note'], { each: true })
  types?: ('article' | 'dev_log' | 'essay' | 'note')[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  seriesId?: string;

  @ApiPropertyOptional({ type: [String], pattern: '^\\d{4}$' })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => repeated(value))
  @IsArray()
  @ArrayMaxSize(100)
  @IsString({ each: true })
  @Matches(/^\d{4}$/, { each: true })
  years?: string[];

  @ApiPropertyOptional({ type: [String], pattern: '^\\d+$' })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => repeated(value))
  @IsArray()
  @ArrayMaxSize(100)
  @IsString({ each: true })
  @Matches(/^\d+$/, { each: true })
  technologyIds?: string[];

  @ApiPropertyOptional({ type: [String], pattern: '^\\d+$' })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => repeated(value))
  @IsArray()
  @ArrayMaxSize(100)
  @IsString({ each: true })
  @Matches(/^\d+$/, { each: true })
  tagIds?: string[];

  @ApiPropertyOptional({ type: [String], description: 'Project public IDs; a post matches when it links to the project in either direction.' })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => repeated(value))
  @IsArray()
  @ArrayMaxSize(100)
  @IsString({ each: true })
  @MaxLength(200, { each: true })
  projectIds?: string[];

  @ApiPropertyOptional({ default: 0, minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset = 0;

  @ApiPropertyOptional({ default: 20, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 20;

  @ApiPropertyOptional({ enum: ['publishedAt'], default: 'publishedAt' })
  @IsOptional()
  @IsIn(['publishedAt'])
  sortBy = 'publishedAt' as const;

  @ApiPropertyOptional({ enum: ['asc', 'desc'], default: 'desc' })
  @IsOptional()
  @IsIn(['asc', 'desc'])
  sortOrder: 'asc' | 'desc' = 'desc';
}

export class WritingFacetsDto {
  @ApiProperty({ type: [CategoryCountDto] })
  type!: CategoryCountDto[];

  @ApiProperty({ type: [CategoryCountDto] })
  series!: CategoryCountDto[];

  @ApiProperty({ type: [CategoryCountDto] })
  year!: CategoryCountDto[];

  @ApiProperty({ type: [CategoryCountDto] })
  technology!: CategoryCountDto[];

  @ApiProperty({ type: [CategoryCountDto] })
  tag!: CategoryCountDto[];

  @ApiProperty({ type: [CategoryCountDto], description: 'Projects the listed posts link to, in either direction.' })
  project!: CategoryCountDto[];
}

export class WritingSummaryDto {
  @ApiProperty()
  publicId!: string;

  @ApiProperty({ enum: ['article', 'dev_log', 'essay', 'note'] })
  type!: 'article' | 'dev_log' | 'essay' | 'note';

  @ApiPropertyOptional()
  title?: string;

  @ApiPropertyOptional()
  summary?: string;

  @ApiPropertyOptional()
  excerpt?: string;

  @ApiPropertyOptional()
  coverUrl?: string;

  @ApiPropertyOptional({ format: 'date-time', description: 'First publication time, omitted when unknown for legacy content.' })
  publishedAt?: string;

  @ApiProperty({ type: [NamedReferenceDto] })
  technologies!: NamedReferenceDto[];

  @ApiProperty({ type: [NamedReferenceDto] })
  tags!: NamedReferenceDto[];

  @ApiProperty({ type: [SeriesMembershipDto] })
  series!: SeriesMembershipDto[];
}

export class WritingListResponseDto extends ListPageDto {
  @ApiProperty({ type: [WritingSummaryDto] })
  items!: WritingSummaryDto[];

  @ApiProperty({ type: WritingFacetsDto })
  categoryCounts!: WritingFacetsDto;
}

export class WritingDetailDto extends WritingSummaryDto {
  @ApiPropertyOptional({ description: 'KDC three-digit class code.' })
  kdcCode?: string;

  @ApiPropertyOptional({ format: 'date-time' })
  createdAt?: string;

  @ApiPropertyOptional({ format: 'date-time' })
  updatedAt?: string;

  @ApiPropertyOptional({ description: 'Markdown text.' })
  body?: string;

  @ApiProperty({ type: [RelatedContentDto] })
  related!: RelatedContentDto[];
}
