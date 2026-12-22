import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../../database/database.module';
import { ManagedAssetModule } from '../../../shared/application/markdown/managed-asset.module';
import { PROJECT_READ_PORT } from './project.read-port';
import { ProjectController } from './project.controller';
import { ProjectQueries } from './project.queries';
import { DrizzleProjectQueryAdapter } from './drizzle-project-query.adapter';

@Module({
  imports: [DatabaseModule, ManagedAssetModule],
  controllers: [ProjectController],
  providers: [
    ProjectQueries,
    DrizzleProjectQueryAdapter,
    { provide: PROJECT_READ_PORT, useExisting: DrizzleProjectQueryAdapter },
  ],
  exports: [ProjectQueries],
})
export class ProjectModule {}
