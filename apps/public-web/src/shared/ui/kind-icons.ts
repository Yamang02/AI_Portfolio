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
