// Where each role lands after sign-in (and when it opens a page it may not see).
export function homeFor(role) {
  if (role === 'Admin') return '/admin'
  if (role === 'Faculty') return '/faculty'
  return '/'
}