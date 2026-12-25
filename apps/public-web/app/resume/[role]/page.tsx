import { notFound } from 'next/navigation';
import { getResumePage } from '@/entities/resume/api';
import { listProjectMetadata } from '@/entities/project/api';
import { Resume } from '@/views/resume';
import { shareMetadata } from '@/shared/seo';

export async function generateMetadata({ params }: Readonly<{ params: Promise<{ role: string }> }>) {
  const role = (await params).role;
  const labels: Record<string, string> = { developer: '개발자', educator: '교육자', entrepreneur: '사업가' };
  const label = labels[role];
  if (!label) return { title: '찾을 수 없음', description: '찾는 기록이 없습니다.' };
  const path = `/resume/${role}`;
  const title = `${label} 이력`;
  const description = `${label} 활동과 이력을 살펴봅니다.`;
  return {
    title, description,
    alternates: { canonical: path },
    ...shareMetadata({ path, title, description, type: 'profile' }),
  };
}

export default async function RolePage({ params }: Readonly<{ params: Promise<{ role: string }> }>) {
  const { role } = await params;
  if (role !== 'developer' && role !== 'educator' && role !== 'entrepreneur') notFound();
  const data = await getResumePage(role);
  if (!data) notFound();
  return <Resume data={data} technologies={role === 'developer' ? await topTechnologies() : undefined} />;
}

/** The eight technologies most projects use (2026-12-25 user decision); the 개발 page goes on without them if the list fails. */
async function topTechnologies() {
  try {
    const { categoryCounts } = await listProjectMetadata();
    return [...(categoryCounts.technology ?? [])].sort((left, right) => right.count - left.count).slice(0, 8);
  } catch {
    return [];
  }
}
