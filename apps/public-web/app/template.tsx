import { ViewTransition, type ReactNode } from 'react';

// Short crossfade between site areas (2026-12-24 user decision, design system §10: motion only for page
// transitions and hover). Templates remount when the route segment changes, not on search params, so list
// filtering and typing in search do not fade. `default="none"` keeps every other update still.
export default function Template({ children }: Readonly<{ children: ReactNode }>) {
  return <ViewTransition enter="page-fade" exit="page-fade" default="none">{children}</ViewTransition>;
}
