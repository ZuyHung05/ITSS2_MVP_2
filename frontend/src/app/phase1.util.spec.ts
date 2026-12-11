import { describe, expect, it } from 'vitest';
import { inviteMatchesAccount, localReturnUrl } from './phase1.util';
describe('Phase 1 invitation routing', () => {
  it('matches the invitation to the signed in account without case sensitivity', () => {
    expect(inviteMatchesAccount('Member@Example.test', 'member@example.test')).toBe(true);
    expect(inviteMatchesAccount('member@example.test', 'other@example.test')).toBe(false);
    expect(inviteMatchesAccount(undefined, 'member@example.test')).toBe(false);
  });
  it('keeps an invitation return URL local', () => {
    expect(localReturnUrl('/invitations/accept?token=abc')).toBe('/invitations/accept?token=abc');
    expect(localReturnUrl('//example.test')).toBe('/workspaces');
    expect(localReturnUrl(null)).toBe('/workspaces');
  });
});
