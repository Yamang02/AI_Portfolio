import { notFound } from 'next/navigation';
import { getResumePage } from '@/entities/resume/api';
import { Resume } from '@/views/resume';

export async function generateMetadata({ params }: Readonly<{ params: Promise<{ role: string }> }>) {
  const labels: Record<string, string> = { developer: '개발자', educator: '교육자', entrepreneur: '창업가' };
  const label = labels[(await params).role] ?? '이력';
  return { title: `${label} 이력 | Portfolio`, description: `${label} 활동과 이력을 살펴봅니다.` };
}

export default async function RolePage({ params }: Readonly<{ params: Promise<{ role: string }> }>) {
  const { role } = await params;
  if (role !== 'developer' && role !== 'educator' && role !== 'entrepreneur') notFound();
  const data = await getResumePage(role);
  if (!data) notFound();
  return <Resume data={data} />;
}
