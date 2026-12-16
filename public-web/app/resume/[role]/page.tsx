import { notFound } from 'next/navigation';
import { getResumePage } from '@/entities/resume/api';
import { Resume } from '@/views/resume';

export default async function RolePage({ params }: Readonly<{ params: Promise<{ role: string }> }>) {
  const { role } = await params;
  if (role !== 'developer' && role !== 'educator' && role !== 'entrepreneur') notFound();
  const data = await getResumePage(role);
  if (!data) notFound();
  return <Resume data={data} />;
}
