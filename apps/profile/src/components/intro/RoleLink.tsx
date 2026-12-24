import type { ProfileIntroRole } from '../../content/types';
import { ExternalLinkIcon } from '../Icon';

interface RoleLinkProps {
  readonly roles: readonly ProfileIntroRole[];
  readonly activeIndex: number;
  readonly className?: string;
}

/**
 * One short link for the role on show (its resume, or the art club archive), right under its
 * fact. All roles share one grid cell so the panel keeps its height as the roles change.
 */
export function RoleLink({ roles, activeIndex, className = '' }: RoleLinkProps) {
  return (
    <div className={'grid ' + className}>
      {roles.map((role, index) => {
        const isActive = index === activeIndex;

        return (
          <div
            aria-hidden={!isActive}
            className="transition-opacity duration-300 ease-in-out [grid-area:1/1] motion-reduce:transition-none"
            inert={!isActive}
            key={role.id}
            style={{ opacity: isActive ? 1 : 0 }}
          >
            <a
              className="group inline-flex min-h-11 items-center gap-1.5 font-body text-sm font-bold text-primary transition-colors hover:text-primary-dim focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:text-[0.9375rem]"
              href={role.link.href}
              rel="noreferrer"
              target="_blank"
            >
              {role.link.label}
              <ExternalLinkIcon className="size-3.5" />
            </a>
          </div>
        );
      })}
    </div>
  );
}
