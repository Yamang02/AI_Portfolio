import type {
  ListResult,
  TeachingDetail,
  TeachingStatistics,
  TeachingSummary,
} from '../shared/activity.types';

export const TEACHING_READ_PORT = Symbol('TEACHING_READ_PORT');

export interface TeachingListCriteria {
  readonly search?: string;
  readonly typeIds?: readonly string[];
  readonly years?: readonly string[];
  readonly organizationIds?: readonly string[];
  readonly roles?: readonly string[];
  readonly sortOrder: 'asc' | 'desc';
  readonly offset: number;
  readonly limit: number;
}

export interface TeachingReadPort {
  list(criteria: TeachingListCriteria): Promise<ListResult<TeachingSummary>>;
  detail(publicId: string): Promise<TeachingDetail | null>;
  statistics(): Promise<TeachingStatistics>;
}
