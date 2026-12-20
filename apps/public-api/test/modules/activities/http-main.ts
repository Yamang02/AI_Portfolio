import 'reflect-metadata';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ActivityController } from '../../../src/modules/activities/activity/activity.controller';
import { ActivityQueries } from '../../../src/modules/activities/activity/activity.queries';
import { EventController } from '../../../src/modules/activities/event/event.controller';
import { EventQueries } from '../../../src/modules/activities/event/event.queries';
import { TeachingQueries } from '../../../src/modules/activities/teaching/teaching.queries';
import { TeachingController } from '../../../src/modules/activities/teaching/teaching.controller';
import { createApp } from '../../../src/main';

const fakeQueries = {
  list: async () => ({
    items: [],
    total: 0,
    offset: 0,
    limit: 20,
    categoryCounts: { type: [], year: [], organization: [], role: [] },
  }),
  statistics: async () => ({
    organizationCount: 0,
    organizations: [],
    types: [],
    calculatedAt: '2026-12-19T00:00:00.000Z',
  }),
  detail: async (publicId: string) => publicId === 'known'
    ? ({
      publicId,
      title: 'Public teaching',
      type: { id: '1', name: 'Course' },
      organizations: [],
      roles: [],
      performance: {},
      topics: [],
      technologies: [],
      events: [],
      resources: [],
      sessions: [],
      related: [],
    })
    : null,
  activityDetail: async () => null,
  eventDetail: async () => null,
};

@Module({
  controllers: [TeachingController, ActivityController, EventController],
  providers: [
    { provide: TeachingQueries, useValue: fakeQueries },
    { provide: ActivityQueries, useValue: fakeQueries },
    { provide: EventQueries, useValue: fakeQueries },
    { provide: ConfigService, useValue: { getOrThrow: (key: string) => key === 'corsOrigins' ? [] : false } },
  ],
})
class IsolatedActivityTestModule {}

async function start(): Promise<void> {
  const app = await createApp(IsolatedActivityTestModule);
  await app.listen(0, '127.0.0.1');
  const address = app.getHttpServer().address();
  if (typeof address !== 'object' || address === null) throw new Error('Test server did not bind a TCP port.');
  process.stdout.write(`ACTIVITIES_TEST_PORT=${address.port}\n`);
}

if (require.main === module) void start();
