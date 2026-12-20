import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { EventDetailResponseDto } from '../shared/activity-response.dto';
import { validatePublicId } from '../shared/public-id';
import { EventQueries } from './event.queries';

@ApiTags('events')
@Controller({ path: 'events', version: '1' })
export class EventController {
  constructor(private readonly queries: EventQueries) {}
  @Get(':publicId')
  @ApiOperation({ summary: 'Read a public event detail' })
  @ApiOkResponse({ type: EventDetailResponseDto })
  async detail(@Param('publicId') publicId: string) {
    const detail = await this.queries.detail(validatePublicId(publicId));
    if (!detail) throw new NotFoundException();
    return detail;
  }
}
