import { Type } from 'class-transformer';
import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';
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
import { Transform } from 'class-transformer';
import { repeated } from '../../../shared/application/query';
import {
  CategoryCountDto,
  LinkDto,
  ListPageDto,
  NamedReferenceDto,
  PeriodDto,
  RelatedContentDto,
} from '../content.dto';

export class ProjectListQueryDto {
  @ApiPropertyOptional({ maxLength: 200 })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  search?: string;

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

  @ApiPropertyOptional({ enum: ['order', 'startDate', 'publishedAt'], default: 'order' })
  @IsOptional()
  @IsIn(['order', 'startDate', 'publishedAt'])
  sortBy: 'order' | 'startDate' | 'publishedAt' = 'order';

  @ApiPropertyOptional({ enum: ['asc', 'desc'] })
  @IsOptional()
  @IsIn(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc';

  @ApiPropertyOptional({ enum: ['individual', 'team'], isArray: true })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => repeated(value))
  @IsArray()
  @ArrayMaxSize(100)
  @IsIn(['individual', 'team'], { each: true })
  participations?: ('individual' | 'team')[];

  @ApiPropertyOptional({ enum: ['in_progress', 'completed', 'on_hold'], isArray: true })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => repeated(value))
  @IsArray()
  @ArrayMaxSize(100)
  @IsIn(['in_progress', 'completed', 'on_hold'], { each: true })
  statuses?: ('in_progress' | 'completed' | 'on_hold')[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => repeated(value))
  @IsArray()
  @ArrayMaxSize(100)
  @IsString({ each: true })
  @Matches(/^\d+$/, { each: true })
  technologyIds?: string[];
}

export class ProjectFacetsDto {
  @ApiProperty({ type: [CategoryCountDto] })
  participation!: CategoryCountDto[];

  @ApiProperty({ type: [CategoryCountDto] })
  status!: CategoryCountDto[];

  @ApiProperty({ type: [CategoryCountDto] })
  technology!: CategoryCountDto[];
}

export class ProjectSummaryDto {
  @ApiProperty()
  publicId!: string;

  @ApiProperty()
  title!: string;

  @ApiPropertyOptional()
  summary?: string;

  @ApiPropertyOptional()
  coverUrl?: string;

  @ApiPropertyOptional({ enum: ['individual', 'team'] })
  participation?: 'individual' | 'team';

  @ApiPropertyOptional({ enum: ['in_progress', 'completed', 'on_hold'] })
  status?: 'in_progress' | 'completed' | 'on_hold';

  @ApiPropertyOptional({ type: PeriodDto })
  period?: PeriodDto;

  @ApiProperty({ type: [String] })
  roles!: string[];

  @ApiProperty({ type: [NamedReferenceDto] })
  technologies!: NamedReferenceDto[];

  @ApiPropertyOptional({ format: 'date-time', description: 'First publication time, omitted when unknown for legacy content.' })
  publishedAt?: string;

  @ApiProperty()
  order!: number;
}

export class ProjectListResponseDto extends ListPageDto {
  @ApiProperty({ type: [ProjectSummaryDto] })
  items!: ProjectSummaryDto[];

  @ApiProperty({ type: ProjectFacetsDto })
  categoryCounts!: ProjectFacetsDto;
}

export class ProjectFeaturedResponseDto {
  @ApiProperty({ type: [ProjectSummaryDto], description: 'Published featured projects in Home featured order.' })
  items!: ProjectSummaryDto[];
}

export class ProjectFeaturedWritingDto {
  @ApiProperty()
  publicId!: string;

  @ApiProperty({ enum: ['article', 'dev_log', 'essay', 'note'] })
  type!: 'article' | 'dev_log' | 'essay' | 'note';

  @ApiPropertyOptional()
  title?: string;

  @ApiPropertyOptional({ description: 'The post summary, sanitized.' })
  summary?: string;

  @ApiPropertyOptional({ description: 'Plain text from the start of the sanitized body.' })
  excerpt?: string;
}

export class ProjectDetailDto extends ProjectSummaryDto {
  @ApiPropertyOptional()
  overview?: string;

  @ApiPropertyOptional({ description: 'Markdown text.' })
  contributions?: string;

  @ApiProperty({ type: [LinkDto] })
  links!: LinkDto[];

  @ApiProperty({ type: [RelatedContentDto] })
  related!: RelatedContentDto[];

  @ApiProperty({ type: [ProjectFeaturedWritingDto], description: 'Featured posts in their set order.' })
  featuredWritings!: ProjectFeaturedWritingDto[];

  @ApiProperty({ type: [NamedReferenceDto], description: 'Tags on the project; each opens the writing list filtered by it.' })
  tags!: NamedReferenceDto[];
}
