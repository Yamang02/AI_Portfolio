const CONVERSATION_ROLE = /멘토|코치|코칭|심사/u;
const LECTURING_ROLE = /강사/u;

export function isConversationTeaching(roles: readonly string[]): boolean {
  return roles.some((role) => CONVERSATION_ROLE.test(role)) && !roles.some((role) => LECTURING_ROLE.test(role));
}

export function splitRoles(role?: string): string[] {
  return role?.split(/\s*[,·]\s*/u).filter(Boolean) ?? [];
}
