import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import { ListPageDto } from '../content.dto';

export class SeriesListQueryDto {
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
}

export class SeriesSummaryDto {
  @ApiProperty()
  publicId!: string;

  @ApiProperty()
  title!: string;

  @ApiPropertyOptional()
  summary?: string;

  @ApiPropertyOptional()
  coverUrl?: string;

  @ApiProperty()
  writingCount!: number;
}

export class SeriesListResponseDto extends ListPageDto {
  @ApiProperty({ type: [SeriesSummaryDto] })
  items!: SeriesSummaryDto[];

  @ApiProperty({ type: Object, additionalProperties: true })
  categoryCounts!: Record<string, never>;
}

export class SeriesDetailDto extends SeriesSummaryDto {
  @ApiProperty({ type: [String] })
  writingIds!: string[];
}
