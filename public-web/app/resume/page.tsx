export const metadata = { title: '이력 | Portfolio', description: '이력 기록을 살펴봅니다.' };

import { notFound } from 'next/navigation';
import { getResumePage } from '@/entities/resume/api';
import { Resume } from '@/views/resume';

export default async function ResumePage() {
  const data = await getResumePage('timeline');
  if (!data) notFound();
  return <Resume data={data} />;
}
