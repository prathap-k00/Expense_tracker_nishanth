const ROLE_CAPS = {
  super_admin: ['*'],
  admin: ['users', 'transactions', 'analytics', 'ai', 'subscriptions', 'reports', 'notifications', 'roles', 'security', 'support', 'settings'],
  moderator: ['users', 'transactions', 'ai', 'support'],
  support: ['users', 'support'],
  analyst: ['analytics', 'reports'],
  user: [],
}

export function adminCan(role, capability) {
  const caps = ROLE_CAPS[role] || ROLE_CAPS.user
  if (caps.includes('*')) return true
  return caps.includes(capability)
}
