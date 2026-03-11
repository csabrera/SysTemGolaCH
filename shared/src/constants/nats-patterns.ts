export const NATS_PATTERNS = {
  // Auth
  AUTH_LOGIN: 'auth.login',
  AUTH_VERIFY_TOKEN: 'auth.verify-token',
  AUTH_CHANGE_PASSWORD: 'auth.change-password',

  // Users
  USER_CREATE: 'user.create',
  USER_FIND_ALL: 'user.find-all',
  USER_FIND_ONE: 'user.find-one',
  USER_UPDATE: 'user.update',
  USER_DELETE: 'user.delete',
  USER_COMPLETE_PROFILE: 'user.complete-profile',
  USER_ASSIGN_ROLE: 'user.assign-role',
  USER_ASSIGN_SYSTEM: 'user.assign-system',
  USER_UPDATE_THEME: 'user.update-theme',
  USER_RESET_PASSWORD: 'user.reset-password',

  // Systems
  SYSTEM_CREATE: 'system.create',
  SYSTEM_FIND_ALL: 'system.find-all',
  SYSTEM_FIND_ONE: 'system.find-one',
  SYSTEM_UPDATE: 'system.update',
  SYSTEM_DELETE: 'system.delete',

  // Developers
  DEVELOPER_CREATE: 'developer.create',
  DEVELOPER_FIND_ALL: 'developer.find-all',
  DEVELOPER_FIND_ONE: 'developer.find-one',
  DEVELOPER_UPDATE: 'developer.update',
  DEVELOPER_DELETE: 'developer.delete',
  DEVELOPER_ASSIGN_SYSTEM: 'developer.assign-system',
  DEVELOPER_UNASSIGN_SYSTEM: 'developer.unassign-system',
  DEVELOPER_FIND_BY_SYSTEM: 'developer.find-by-system',

  // Audit
  AUDIT_LOG: 'audit.log',
  AUDIT_FIND_ALL: 'audit.find-all',

  // Health
  HEALTH_AUTH: 'health.auth',
  HEALTH_USER: 'health.user',
  HEALTH_SYSTEM: 'health.system',
  HEALTH_AUDIT: 'health.audit',
} as const;
