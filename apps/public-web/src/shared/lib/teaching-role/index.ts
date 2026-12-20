/** Roles that make a Teaching a conversation rather than a class: mentoring, coaching and judging. */
const CONVERSATION_ROLE = /멘토|코치|코칭|심사/u;
/** Roles that mean the person taught the class (주강사, 보조강사, 강사). */
const LECTURING_ROLE = /강사/u;

/**
 * True when a Teaching's roles are mentoring, coaching or judging and none of them is lecturing. The icon follows
 * the role, not the stored type, so data stays as it is (2026-12-20 JJ).
 */
export function isConversationTeaching(roles: readonly string[]): boolean {
  return roles.some((role) => CONVERSATION_ROLE.test(role)) && !roles.some((role) => LECTURING_ROLE.test(role));
}

/** Splits a joined role line ("멘토 · 심사위원", "멘토, 코치") back into roles. */
export function splitRoles(role?: string): string[] {
  return role?.split(/\s*[,·]\s*/u).filter(Boolean) ?? [];
}
