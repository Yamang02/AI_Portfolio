import { Controller, Get, NotFoundException } from '@nestjs/common';
import { ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ResumeReadModelDto } from './resume.dto';
import { ResumeQueries } from './resume.queries';

@ApiTags('resume')
@Controller({ path: 'resume', version: '1' })
export class ResumeController {
  constructor(private readonly queries: ResumeQueries) {}

  @Get()
  @ApiOperation({ summary: 'Read the public resume projection' })
  @ApiOkResponse({ type: ResumeReadModelDto })
  @ApiNotFoundResponse({ description: 'No public resume is configured.' })
  async get() {
    const resume = await this.queries.get();
    if (!resume) throw new NotFoundException();
    return resume;
  }
}
