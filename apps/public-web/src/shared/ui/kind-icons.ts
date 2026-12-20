import {
  Award,
  BriefcaseBusiness,
  CalendarCheck,
  FileText,
  FolderKanban,
  GraduationCap,
  MessagesSquare,
  Presentation,
  School,
  Ticket,
  type LucideIcon,
} from 'lucide-react';

/**
 * One icon per kind of record, used by the resume rows and legend, related-content lists, the event modal and the
 * teaching list, so a kind looks the same everywhere. A taught class is a board; mentoring, coaching and judging are
 * a speech bubble (the `conversation` kind, chosen from the roles); a completed course is a graduation cap.
 */
export const KIND_ICONS = {
  work: BriefcaseBusiness,
  teaching: Presentation,
  conversation: MessagesSquare,
  activity: CalendarCheck,
  event: Ticket,
  project: FolderKanban,
  course: GraduationCap,
  certification: Award,
  education: School,
  writing: FileText,
} as const satisfies Record<string, LucideIcon>;

export type IconKind = keyof typeof KIND_ICONS;
