import type { Actor, Role } from '@starter/contracts';

export class AuthorizationError extends Error {
  readonly code = 'FORBIDDEN';
}

export function requireRole(actor: Actor, allowed: readonly Role[]): Actor {
  if (!actor.roles.some((role) => allowed.includes(role))) throw new AuthorizationError('Insufficient role');
  return actor;
}
