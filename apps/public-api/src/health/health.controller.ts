import { Controller, Get, Inject, ServiceUnavailableException } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { READINESS_CHECK, type ReadinessCheck } from './readiness.token';

@SkipThrottle()
@Controller({ path: 'health', version: '1' })
export class HealthController {
  constructor(
    @Inject(READINESS_CHECK) private readonly readinessCheck: ReadinessCheck,
  ) {}

  @Get('live')
  live(): { status: 'ok' } {
    return { status: 'ok' };
  }

  @Get('ready')
  async ready(): Promise<{ status: 'ready' }> {
    if (!(await this.readinessCheck())) throw new ServiceUnavailableException();
    return { status: 'ready' };
  }
}
