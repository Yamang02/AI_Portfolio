import { Controller, Get, Param, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  ProjectDetailDto,
  ProjectFeaturedResponseDto,
  ProjectListQueryDto,
  ProjectListResponseDto,
} from './project.dto';
import { ProjectQueries } from './project.queries';

@ApiTags('Projects')
@Controller({ path: 'projects', version: '1' })
export class ProjectController {
  constructor(private readonly queries: ProjectQueries) {}

  @ApiOkResponse({ type: ProjectListResponseDto })
  @ApiBadRequestResponse()
  @Get()
  list(@Query() query: ProjectListQueryDto) {
    return this.queries.list(query);
  }

  @ApiOkResponse({ type: ProjectFeaturedResponseDto })
  @Get('featured')
  featured() {
    return this.queries.featured();
  }

  @ApiOkResponse({ type: ProjectDetailDto })
  @ApiNotFoundResponse()
  @Get(':publicId')
  detail(@Param('publicId') publicId: string) {
    return this.queries.detail(publicId);
  }
}
