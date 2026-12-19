import { notFound } from 'next/navigation';
import { getResumePage } from '@/entities/resume/api';
import { Resume } from '@/views/resume';

export async function generateMetadata({ params }: Readonly<{ params: Promise<{ role: string }> }>) {
  const role = (await params).role;
  const labels: Record<string, string> = { developer: '개발자', educator: '교육자', entrepreneur: '창업가' };
  const label = labels[role];
  if (!label) return { title: '찾을 수 없음', description: '찾는 기록이 없습니다.' };
  return {
    title: `${label} 이력`,
    description: `${label} 활동과 이력을 살펴봅니다.`,
    alternates: { canonical: `/resume/${role}` },
  };
}

export default async function RolePage({ params }: Readonly<{ params: Promise<{ role: string }> }>) {
  const { role } = await params;
  if (role !== 'developer' && role !== 'educator' && role !== 'entrepreneur') notFound();
  const data = await getResumePage(role);
  if (!data) notFound();
  return <Resume data={data} />;
}
