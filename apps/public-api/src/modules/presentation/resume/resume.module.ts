import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../../database/database.module';
import { ResumeController } from './resume.controller';
import { DrizzleResumeQueryAdapter } from './drizzle-resume-query.adapter';
import { RESUME_READ_PORT } from './resume.read-port';
import { ResumeQueries } from './resume.queries';

@Module({
  imports: [DatabaseModule],
  controllers: [ResumeController],
  providers: [
    ResumeQueries,
    DrizzleResumeQueryAdapter,
    { provide: RESUME_READ_PORT, useExisting: DrizzleResumeQueryAdapter },
  ],
  exports: [ResumeQueries],
})
export class ResumeModule {}
