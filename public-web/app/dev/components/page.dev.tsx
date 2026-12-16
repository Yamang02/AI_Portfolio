'use client';

import { useState } from 'react';
import { CalendarCheck, FileText, Flag, Handshake, Search } from 'lucide-react';
import {
  Badge, CategoryPanel, Checkbox, Chip, ControlBox, DefaultThumbnail, DetailLayout, EmptyState,
  IconButton, ListHeader, ListLayout, LoadingContent, Modal, ModalRows, ModalSection, ResumeLayout,
  Section, SectionHeader, SkeletonRows, SmallLayout, TableOfContents, TitleLink,
} from '@/shared/ui';
import styles from './page.module.css';

const tocItems = [{ id: 'first', label: '첫 번째' }, { id: 'second', label: '두 번째' }] as const;

export default function ComponentsPage() {
  const [modal, setModal] = useState(false);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('최신순');
  const [conditions, setConditions] = useState(['교육']);
  const [loading, setLoading] = useState(false);
  return (
    <>
      <ListLayout
        title={<h1>컴포넌트 견본</h1>}
        controls={
          <ControlBox
            query={query}
            onQueryChange={setQuery}
            sortLabel={sort}
            sortOptions={['최신순', '오래된 순']}
            onSort={setSort}
            filters={<Checkbox label="교육" />}
          />
        }
        listHeader={
          <ListHeader
            count={12}
            loading={loading}
            conditions={conditions}
            onRemove={(value) => setConditions(conditions.filter((item) => item !== value))}
            onReset={() => setConditions([])}
          />
        }
      >
        <div className={styles.columns}>
          <CategoryPanel count={conditions.length}>
            <Checkbox label="교육" />
            <Checkbox label="0건" disabled />
          </CategoryPanel>
          <div className={styles.content}>
            <LoadingContent loading={loading}>
              <TitleLink href="#first">링크 제목</TitleLink>
              <TitleLink href="/dev/tokens">토큰 견본으로 이동</TitleLink>
              <p>목록 내용</p>
            </LoadingContent>
            <button type="button" onClick={() => setLoading(!loading)}>불러오는 중 전환</button>
            <div className={styles.row}>
              <IconButton label="검색"><Search /></IconButton>
              <IconButton label="선택됨" active><Search /></IconButton>
              <IconButton label="비활성" disabled><Search /></IconButton>
              <Chip>기술</Chip>
              <Badge>3</Badge>
              <Badge active>2</Badge>
              <Checkbox label="선택됨" defaultChecked />
            </div>
            <button type="button" onClick={() => setModal(true)}>행사 모달 열기</button>
            <SkeletonRows />
            <EmptyState
              message="검색 결과가 없습니다."
              action={<button type="button" onClick={() => setQuery('')}>검색 초기화</button>}
            />
            <DefaultThumbnail icon={<FileText />} />
            <p>활동 아이콘 후보</p>
            <div className={styles.row}>
              <CalendarCheck aria-label="달력 체크" />
              <Flag aria-label="깃발" />
              <Handshake aria-label="악수" />
            </div>
          </div>
        </div>
      </ListLayout>
      <DetailLayout back={<a href="#">← 목록</a>} header={<h1>상세 틀</h1>}>
        <div className={styles.columns}>
          <TableOfContents items={tocItems} />
          <div className={styles.content}>
            <Section id="first" title="첫 번째" action={<button type="button">전체 보기</button>}>
              <div className={styles.exampleSection}>첫 번째 내용</div>
            </Section>
            <Section id="second" title="두 번째">
              <div className={styles.exampleSection}>두 번째 내용</div>
            </Section>
          </div>
        </div>
      </DetailLayout>
      <ResumeLayout header={<h1>Resume 틀</h1>} navigation={<nav>활동 이력 · 개발 · 교육 · 창업</nav>}>
        <SectionHeader>이력</SectionHeader>
      </ResumeLayout>
      <Modal open={modal} onClose={() => setModal(false)} label="행사" title="견본 행사" meta={<p>2026.12 · 기관</p>}>
        <SmallLayout>
          <ModalSection title="행사 소개"><p>행사 소개 문장입니다.</p></ModalSection>
          <ModalSection title="이 행사의 활동">
            <ModalRows><p>첫 번째 활동</p><p>두 번째 활동</p></ModalRows>
          </ModalSection>
          <ModalSection title="관련 행사"><TitleLink href="#first">관련 행사</TitleLink></ModalSection>
        </SmallLayout>
      </Modal>
    </>
  );
}
