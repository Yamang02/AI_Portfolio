import { ApiExtraModels, ApiProperty, ApiPropertyOptional, getSchemaPath } from '@nestjs/swagger';

export class PartialDateResponseDto {
  @ApiProperty({ example: '2024-03', enum: ['year', 'month', 'day'] }) readonly precision!: 'year' | 'month' | 'day';
  @ApiProperty({ example: '2024-03' }) readonly value!: string;
}

export class PeriodResponseDto {
  @ApiPropertyOptional({ type: PartialDateResponseDto }) readonly start?: PartialDateResponseDto;
  @ApiPropertyOptional({ type: PartialDateResponseDto }) readonly end?: PartialDateResponseDto;
  @ApiPropertyOptional() readonly ongoing?: boolean;
}

export class NamedReferenceResponseDto {
  @ApiProperty({ example: '42' }) readonly id!: string;
  @ApiProperty({ example: 'Organization' }) readonly name!: string;
}

export class ContentReferenceResponseDto {
  @ApiProperty({ example: 'public-event' }) readonly publicId!: string;
  @ApiProperty({ example: 'Public Event' }) readonly title!: string;
}

export class LinkResponseDto {
  @ApiPropertyOptional() readonly label?: string;
  @ApiProperty({ example: 'https://example.org/resource' }) readonly url!: string;
}

export class PerformanceResponseDto {
  @ApiPropertyOptional() readonly count?: number;
  @ApiPropertyOptional() readonly hours?: number;
}

export class SessionResponseDto {
  @ApiProperty({ type: PartialDateResponseDto }) readonly date!: PartialDateResponseDto;
  @ApiProperty() readonly topic!: string;
  @ApiPropertyOptional() readonly summary?: string;
  @ApiPropertyOptional() readonly minutes?: number;
  @ApiPropertyOptional() readonly content?: string;
  @ApiPropertyOptional() readonly result?: string;
  @ApiPropertyOptional() readonly reflection?: string;
  @ApiProperty({ type: [LinkResponseDto] }) readonly resources!: readonly LinkResponseDto[];
}

export class RelatedContentResponseDto {
  @ApiProperty({ enum: ['project', 'writing'] }) readonly kind!: 'project' | 'writing';
  @ApiProperty() readonly publicId!: string;
  @ApiProperty() readonly title!: string;
}

export class TeachingSummaryResponseDto {
  @ApiProperty() readonly publicId!: string;
  @ApiProperty() readonly title!: string;
  @ApiProperty({ type: NamedReferenceResponseDto }) readonly type!: NamedReferenceResponseDto;
  @ApiPropertyOptional({ type: PeriodResponseDto }) readonly period?: PeriodResponseDto;
  @ApiProperty({ type: [NamedReferenceResponseDto] }) readonly organizations!: readonly NamedReferenceResponseDto[];
  @ApiProperty({ type: [String] }) readonly roles!: readonly string[];
  @ApiProperty({ type: PerformanceResponseDto }) readonly performance!: PerformanceResponseDto;
  @ApiPropertyOptional() readonly coverUrl?: string;
  @ApiPropertyOptional() readonly descriptionExcerpt?: string;
  @ApiProperty({ type: [NamedReferenceResponseDto] }) readonly topics!: readonly NamedReferenceResponseDto[];
  @ApiProperty({ type: [NamedReferenceResponseDto] }) readonly technologies!: readonly NamedReferenceResponseDto[];
  @ApiProperty({ type: [ContentReferenceResponseDto] }) readonly events!: readonly ContentReferenceResponseDto[];
  @ApiProperty({ type: [LinkResponseDto] }) readonly resources!: readonly LinkResponseDto[];
}

export class TeachingDetailResponseDto extends TeachingSummaryResponseDto {
  @ApiPropertyOptional() readonly description?: string;
  @ApiProperty({ type: [SessionResponseDto] }) readonly sessions!: readonly SessionResponseDto[];
  @ApiProperty({ type: [RelatedContentResponseDto] }) readonly related!: readonly RelatedContentResponseDto[];
}

export class CategoryCountResponseDto extends NamedReferenceResponseDto {
  @ApiProperty() readonly count!: number;
}

@ApiExtraModels(CategoryCountResponseDto)
export class TeachingListResponseDto {
  @ApiProperty({ type: [TeachingSummaryResponseDto] }) readonly items!: readonly TeachingSummaryResponseDto[];
  @ApiProperty() readonly total!: number;
  @ApiProperty() readonly offset!: number;
  @ApiProperty() readonly limit!: number;
  @ApiProperty({
    type: 'object',
    additionalProperties: {
      type: 'array',
      items: { $ref: getSchemaPath(CategoryCountResponseDto) },
    },
  })
  readonly categoryCounts!: Readonly<Record<string, readonly CategoryCountResponseDto[]>>;
}

export class TeachingStatisticsResponseDto {
  @ApiPropertyOptional() readonly count?: number;
  @ApiPropertyOptional() readonly hours?: number;
  @ApiProperty() readonly organizationCount!: number;
  @ApiProperty({ type: [NamedReferenceResponseDto] }) readonly organizations!: readonly NamedReferenceResponseDto[];
  @ApiProperty({ type: [NamedReferenceResponseDto] }) readonly types!: readonly NamedReferenceResponseDto[];
  @ApiProperty({ format: 'date-time' }) readonly calculatedAt!: string;
}

export class ActivityDetailResponseDto {
  @ApiProperty() readonly publicId!: string;
  @ApiProperty() readonly title!: string;
  @ApiProperty({ type: NamedReferenceResponseDto }) readonly type!: NamedReferenceResponseDto;
  @ApiPropertyOptional({ type: PeriodResponseDto }) readonly period?: PeriodResponseDto;
  @ApiProperty({ type: [NamedReferenceResponseDto] }) readonly organizations!: readonly NamedReferenceResponseDto[];
  @ApiProperty({ type: [String] }) readonly roles!: readonly string[];
  @ApiProperty({ type: PerformanceResponseDto }) readonly performance!: PerformanceResponseDto;
  @ApiPropertyOptional() readonly coverUrl?: string;
  @ApiPropertyOptional() readonly description?: string;
  @ApiProperty({ type: [SessionResponseDto] }) readonly sessions!: readonly SessionResponseDto[];
  @ApiProperty({ type: [LinkResponseDto] }) readonly resources!: readonly LinkResponseDto[];
  @ApiProperty({ type: [ContentReferenceResponseDto] }) readonly events!: readonly ContentReferenceResponseDto[];
  @ApiProperty({ type: [RelatedContentResponseDto] }) readonly related!: readonly RelatedContentResponseDto[];
}

export class EventActivityResponseDto {
  @ApiProperty({ enum: ['teaching', 'activity'] }) readonly kind!: 'teaching' | 'activity';
  @ApiProperty() readonly publicId!: string;
  @ApiProperty() readonly title!: string;
  @ApiPropertyOptional({ type: PeriodResponseDto }) readonly period?: PeriodResponseDto;
  @ApiProperty({ type: [NamedReferenceResponseDto] }) readonly organizations!: readonly NamedReferenceResponseDto[];
  @ApiProperty({ type: [String] }) readonly roles!: readonly string[];
}

export class EventDetailResponseDto {
  @ApiProperty() readonly publicId!: string;
  @ApiProperty() readonly title!: string;
  @ApiPropertyOptional({ type: PeriodResponseDto }) readonly period?: PeriodResponseDto;
  @ApiProperty({ type: [NamedReferenceResponseDto] }) readonly organizations!: readonly NamedReferenceResponseDto[];
  @ApiPropertyOptional() readonly description?: string;
  @ApiProperty({ type: [EventActivityResponseDto] }) readonly activities!: readonly EventActivityResponseDto[];
  @ApiProperty({ type: [ContentReferenceResponseDto] }) readonly relatedEvents!: readonly ContentReferenceResponseDto[];
}
