// P06 imports these feature modules for API composition and OpenAPI generation.
export { TeachingModule } from './teaching/teaching.module';
export { ActivityModule } from './activity/activity.module';
export { EventModule } from './event/event.module';
export type {
  ActivityDetail,
  EventDetail,
  ListResult,
  TeachingDetail,
  TeachingStatistics,
  TeachingSummary,
} from './shared/activity.types';
export { TeachingListRequest } from './teaching/teaching.controller';
export {
  ActivityDetailResponseDto,
  EventDetailResponseDto,
  TeachingDetailResponseDto,
  TeachingListResponseDto,
  TeachingStatisticsResponseDto,
} from './shared/activity-response.dto';
