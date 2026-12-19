import {
  BadRequestException,
  Controller,
  Get,
  NotFoundException,
  Param,
  Query,
} from '@nestjs/common';
import { Transform } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsIn, IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { ApiOkResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import {
  TeachingDetailResponseDto,
  TeachingListResponseDto,
  TeachingStatisticsResponseDto,
} from '../shared/activity-response.dto';
import { validatePublicId } from '../shared/public-id';
import { TeachingQueries, TeachingQueryInputError } from './teaching.queries';

function repeated(value: unknown): unknown[] | undefined {
  if (value === undefined) return undefined;
  return Array.isArray(value) ? value : [value];
}

export class TeachingListRequest {
  @IsOptional() @IsString() @MaxLength(200) search?: string;
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => repeated(value))
  @IsArray()
  @ArrayMaxSize(100)
  @Matches(/^\d+$/, { each: true })
  typeIds?: string[];

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => repeated(value))
  @IsArray()
  @ArrayMaxSize(100)
  @Matches(/^\d{4}$/, { each: true })
  years?: string[];

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => repeated(value))
  @IsArray()
  @ArrayMaxSize(100)
  @Matches(/^\d+$/, { each: true })
  organizationIds?: string[];

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => repeated(value))
  @IsArray()
  @ArrayMaxSize(100)
  @MaxLength(100, { each: true })
  @IsString({ each: true })
  roles?: string[];
  @IsOptional() @IsIn(['startDate']) sortBy?: 'startDate';
  @IsOptional() @IsIn(['asc', 'desc']) sortOrder?: 'asc' | 'desc';
  @IsOptional() @Matches(/^\d+$/) offset?: string;
  @IsOptional() @Matches(/^\d+$/) limit?: string;
}

@ApiTags('teachings')
@Controller({ path: 'teachings', version: '1' })
export class TeachingController {
  constructor(private readonly queries: TeachingQueries) {}

  @Get('statistics')
  @ApiOperation({ summary: 'Read aggregate public teaching statistics' })
  @ApiOkResponse({ type: TeachingStatisticsResponseDto })
  statistics() {
    return this.queries.statistics();
  }

  @Get()
  @ApiOperation({ summary: 'List public teaching summaries' })
  @ApiOkResponse({ type: TeachingListResponseDto })
  @ApiQuery({ name: 'typeIds', required: false, isArray: true, type: String })
  @ApiQuery({ name: 'years', required: false, isArray: true, type: String })
  @ApiQuery({ name: 'organizationIds', required: false, isArray: true, type: String })
  @ApiQuery({ name: 'roles', required: false, isArray: true, type: String })
  async list(@Query() query: TeachingListRequest) {
    try {
      return await this.queries.list(query);
    } catch (error) {
      if (error instanceof TeachingQueryInputError) {
        throw new BadRequestException('Invalid query parameters.');
      }
      throw error;
    }
  }

  @Get(':publicId')
  @ApiOperation({ summary: 'Read a public teaching detail' })
  @ApiOkResponse({ type: TeachingDetailResponseDto })
  async detail(@Param('publicId') publicId: string) {
    const detail = await this.queries.detail(validatePublicId(publicId));
    if (!detail) throw new NotFoundException();
    return detail;
  }
}
