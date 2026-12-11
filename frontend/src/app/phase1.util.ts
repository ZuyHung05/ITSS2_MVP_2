export function inviteMatchesAccount(invitedEmail: string | undefined, accountEmail: string | undefined): boolean {
  return !!invitedEmail && !!accountEmail && invitedEmail.toLowerCase() === accountEmail.toLowerCase();
}

export function localReturnUrl(value: string | null): string {
  return value?.startsWith('/') && !value.startsWith('//') ? value : '/workspaces';
}
