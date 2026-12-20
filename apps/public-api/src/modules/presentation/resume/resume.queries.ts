import { Inject, Injectable } from '@nestjs/common';
import { RESUME_READ_PORT, type ResumeReadPort } from './resume.read-port';

@Injectable()
export class ResumeQueries {
  constructor(@Inject(RESUME_READ_PORT) private readonly port: ResumeReadPort) {}

  get() {
    return this.port.get();
  }
}
