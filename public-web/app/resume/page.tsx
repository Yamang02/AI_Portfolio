import { notFound } from 'next/navigation';
import { getResumePage } from '@/entities/resume/api';
import { Resume } from '@/views/resume';

export default async function ResumePage() {
  const data = await getResumePage('timeline');
  if (!data) notFound();
  return <Resume data={data} />;
}
