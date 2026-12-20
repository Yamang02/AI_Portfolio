import { Controller, Get, Param, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  WritingDetailDto,
  WritingListQueryDto,
  WritingListResponseDto,
} from './writing.dto';
import { WritingQueries } from './writing.queries';

@ApiTags('Writings')
@Controller({ path: 'writings', version: '1' })
export class WritingController {
  constructor(private readonly queries: WritingQueries) {}

  @ApiOkResponse({ type: WritingListResponseDto })
  @ApiBadRequestResponse()
  @Get()
  list(@Query() query: WritingListQueryDto) {
    return this.queries.list(query);
  }

  @ApiOkResponse({ type: WritingDetailDto })
  @ApiNotFoundResponse()
  @Get(':publicId')
  detail(@Param('publicId') publicId: string) {
    return this.queries.detail(publicId);
  }
}
