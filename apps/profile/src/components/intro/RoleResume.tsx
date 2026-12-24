import type { ProfileIntroRole } from '../../content/types';

interface RoleResumeProps {
  readonly roles: readonly ProfileIntroRole[];
  readonly activeIndex: number;
  readonly className?: string;
}

/**
 * A line and a link to the resume of the role on show, under its fact. All roles share one
 * grid cell so the panel keeps its height; roles without a resume leave the cell empty.
 */
export function RoleResume({ roles, activeIndex, className = '' }: RoleResumeProps) {
  if (!roles.some(role => role.resume)) {
    return null;
  }

  return (
    <div className={'grid ' + className}>
      {roles.map((role, index) => {
        const isActive = index === activeIndex;

        if (!role.resume) {
          return <div aria-hidden="true" className="[grid-area:1/1]" key={role.id} />;
        }

        return (
          <div
            aria-hidden={!isActive}
            className="transition-opacity duration-300 ease-in-out [grid-area:1/1] motion-reduce:transition-none"
            inert={!isActive}
            key={role.id}
            style={{ opacity: isActive ? 1 : 0 }}
          >
            <p className="font-headline text-base leading-relaxed text-on-surface [word-break:keep-all] md:text-lg">
              {role.resume.text}
            </p>
            <a
              className="mt-2 inline-flex items-center gap-1 font-body text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              href={role.resume.href}
              rel="noreferrer"
              target="_blank"
            >
              {role.resume.label}
              <span aria-hidden="true">→</span>
            </a>
          </div>
        );
      })}
    </div>
  );
}
