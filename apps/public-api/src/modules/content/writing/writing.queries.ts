import { Inject, Injectable } from '@nestjs/common';
import { WRITING_READ_PORT, type WritingListQuery, type WritingReadPort } from './writing.read-port';

@Injectable()
export class WritingQueries {
  constructor(
    @Inject(WRITING_READ_PORT)
    private readonly readPort: WritingReadPort,
  ) {}

  list(query: WritingListQuery) {
    return this.readPort.list(query);
  }

  detail(publicId: string) {
    return this.readPort.detail(publicId);
  }
}
