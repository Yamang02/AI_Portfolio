import { Inject, Injectable } from '@nestjs/common';
import { PROJECT_READ_PORT, type ProjectListQuery, type ProjectReadPort } from './project.read-port';

@Injectable()
export class ProjectQueries {
  constructor(
    @Inject(PROJECT_READ_PORT)
    private readonly readPort: ProjectReadPort,
  ) {}

  list(query: ProjectListQuery) {
    return this.readPort.list(query);
  }

  detail(publicId: string) {
    return this.readPort.detail(publicId);
  }

  async featured() {
    return { items: await this.readPort.featured() };
  }
}
