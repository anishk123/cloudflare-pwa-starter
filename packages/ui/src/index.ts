export const touchTarget = '44px';
export const focusRing = '0 0 0 3px rgba(29, 78, 216, 0.35)';

export function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
