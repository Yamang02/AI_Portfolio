import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ResumePartialDateDto {
  @ApiProperty({ example: '2026-12' })
  value!: string;

  @ApiProperty({ enum: ['year', 'month', 'day'] })
  precision!: 'year' | 'month' | 'day';
}

export class ResumePeriodDto {
  @ApiPropertyOptional({ type: ResumePartialDateDto })
  start?: ResumePartialDateDto;

  @ApiPropertyOptional({ type: ResumePartialDateDto })
  end?: ResumePartialDateDto;

  @ApiPropertyOptional()
  ongoing?: boolean;
}

export class ResumeNamedReferenceDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;
}

export class ResumeLinkDto {
  @ApiPropertyOptional()
  label?: string;

  @ApiProperty()
  url!: string;
}

export class ResumeRoleIntrosDto {
  @ApiPropertyOptional()
  developer?: string;

  @ApiPropertyOptional()
  educator?: string;

  @ApiPropertyOptional()
  entrepreneur?: string;
}

export class ResumePerformanceDto {
  @ApiPropertyOptional()
  count?: number;

  @ApiPropertyOptional()
  hours?: number;
}

export class ResumeEventReferenceDto {
  @ApiProperty()
  publicId!: string;

  @ApiProperty()
  title!: string;

  @ApiPropertyOptional({ type: ResumePeriodDto })
  period?: ResumePeriodDto;
}

export class ResumeRowProjectDto {
  @ApiProperty()
  publicId!: string;

  @ApiProperty()
  title!: string;

  @ApiPropertyOptional({ type: ResumePeriodDto })
  period?: ResumePeriodDto;
}

export class ResumeRowDto {
  @ApiProperty()
  kind!: string;

  @ApiProperty()
  title!: string;

  @ApiPropertyOptional({ type: ResumePeriodDto })
  period?: ResumePeriodDto;

  @ApiPropertyOptional()
  organization?: string;

  @ApiPropertyOptional({ type: [ResumeNamedReferenceDto] })
  organizations?: ResumeNamedReferenceDto[];

  @ApiPropertyOptional({ type: [String] })
  roles?: string[];

  @ApiPropertyOptional()
  publicId?: string;

  @ApiPropertyOptional({ type: ResumeNamedReferenceDto })
  reference?: ResumeNamedReferenceDto;

  @ApiPropertyOptional()
  summary?: string;

  @ApiPropertyOptional({
    type: [String],
    description: 'Career rows only: public bullets, achievements first, then responsibilities, in Admin order.',
  })
  highlights?: string[];

  @ApiPropertyOptional()
  coverUrl?: string;

  @ApiPropertyOptional({
    type: [ResumeRowProjectDto],
    description: 'Timeline career and education rows only: projects linked from the row, newest first.',
  })
  projects?: ResumeRowProjectDto[];

  @ApiPropertyOptional({ type: [ResumeNamedReferenceDto] })
  technologies?: ResumeNamedReferenceDto[];

  @ApiPropertyOptional()
  publishedAt?: string;

  @ApiPropertyOptional()
  performance?: ResumePerformanceDto;

  @ApiPropertyOptional()
  showPeriod?: boolean;

  @ApiPropertyOptional()
  showCount?: boolean;

  @ApiPropertyOptional()
  showDuration?: boolean;
}

export class ResumeSectionGroupDto {
  @ApiPropertyOptional()
  id?: string;

  @ApiPropertyOptional()
  title?: string;

  @ApiPropertyOptional({ type: ResumeEventReferenceDto })
  event?: ResumeEventReferenceDto;

  @ApiProperty({ type: [ResumeRowDto] })
  rows!: ResumeRowDto[];
}

export class ResumeSectionDto {
  @ApiProperty()
  id!: string;

  @ApiProperty({ type: String, nullable: true })
  key!: string | null;

  @ApiProperty()
  type!: string;

  @ApiPropertyOptional()
  title?: string;

  @ApiPropertyOptional()
  groupBy?: string;

  @ApiPropertyOptional()
  layout?: string;

  @ApiProperty({ type: [ResumeSectionGroupDto] })
  groups!: ResumeSectionGroupDto[];
}

export class ResumeReadModelDto {
  @ApiProperty()
  name!: string;

  @ApiPropertyOptional()
  headline?: string;

  @ApiPropertyOptional()
  summary?: string;

  @ApiPropertyOptional({ type: ResumeRoleIntrosDto })
  roleIntros?: ResumeRoleIntrosDto;

  @ApiProperty({ type: [ResumeLinkDto] })
  links!: ResumeLinkDto[];

  @ApiPropertyOptional()
  characterAssetUrl?: string;

  @ApiPropertyOptional({ description: 'Nickname shown above the name on the timeline tab.' })
  nickname?: string;

  @ApiProperty({ type: [ResumeSectionDto] })
  sections!: ResumeSectionDto[];

  @ApiProperty({ type: [ResumeSectionGroupDto] })
  timeline!: ResumeSectionGroupDto[];
}
