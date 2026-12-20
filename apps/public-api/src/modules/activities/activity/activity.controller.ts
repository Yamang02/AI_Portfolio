import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ActivityDetailResponseDto } from '../shared/activity-response.dto';
import { validatePublicId } from '../shared/public-id';
import { ActivityQueries } from './activity.queries';

@ApiTags('activities')
@Controller({ path: 'activities', version: '1' })
export class ActivityController {
  constructor(private readonly queries: ActivityQueries) {}
  @Get(':publicId')
  @ApiOperation({ summary: 'Read a public activity detail' })
  @ApiOkResponse({ type: ActivityDetailResponseDto })
  async detail(@Param('publicId') publicId: string) {
    const detail = await this.queries.detail(validatePublicId(publicId));
    if (!detail) throw new NotFoundException();
    return detail;
  }
}
