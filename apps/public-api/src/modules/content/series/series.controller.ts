import { Controller, Get, Param, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  SeriesDetailDto,
  SeriesListQueryDto,
  SeriesListResponseDto,
} from './series.dto';
import { SeriesQueries } from './series.queries';

@ApiTags('Series')
@Controller({ path: 'series', version: '1' })
export class SeriesController {
  constructor(private readonly queries: SeriesQueries) {}

  @ApiOkResponse({ type: SeriesListResponseDto })
  @ApiBadRequestResponse()
  @Get()
  list(@Query() query: SeriesListQueryDto) {
    return this.queries.list(query);
  }

  @ApiOkResponse({ type: SeriesDetailDto })
  @ApiNotFoundResponse()
  @Get(':publicId')
  detail(@Param('publicId') publicId: string) {
    return this.queries.detail(publicId);
  }
}
