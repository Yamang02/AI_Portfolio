import type { ResumeReadModel } from './resume.read-model';

export const RESUME_READ_PORT = Symbol('RESUME_READ_PORT');

export interface ResumeReadPort {
  get(): Promise<ResumeReadModel | null>;
}
