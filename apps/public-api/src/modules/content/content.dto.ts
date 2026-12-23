import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class NamedReferenceDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;
}

export class PartialDateDto {
  @ApiProperty({ description: 'Date in YYYY, YYYY-MM, or YYYY-MM-DD form.' })
  value!: string;

  @ApiProperty({ enum: ['year', 'month', 'day'] })
  precision!: 'year' | 'month' | 'day';
}

export class PeriodDto {
  @ApiPropertyOptional({ type: PartialDateDto })
  start?: PartialDateDto;

  @ApiPropertyOptional({ type: PartialDateDto })
  end?: PartialDateDto;

  @ApiPropertyOptional()
  ongoing?: boolean;
}

export class LinkDto {
  @ApiPropertyOptional()
  label?: string;

  @ApiProperty()
  url!: string;
}

export class RelatedContentDto {
  @ApiProperty({ enum: ['project', 'writing', 'teaching', 'activity', 'event'] })
  kind!: 'project' | 'writing' | 'teaching' | 'activity' | 'event';

  @ApiProperty()
  publicId!: string;

  @ApiProperty()
  title!: string;
}

export class SeriesMembershipDto {
  @ApiProperty()
  publicId!: string;

  @ApiProperty()
  title!: string;

  @ApiProperty()
  order!: number;
}

export class CategoryCountDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  count!: number;
}

export class ListPageDto {
  @ApiProperty()
  total!: number;

  @ApiProperty()
  offset!: number;

  @ApiProperty()
  limit!: number;
}
