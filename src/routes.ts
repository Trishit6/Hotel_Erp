import type { PortalTab } from './types';
import type { ModuleId } from './types/erp';

export type PublicSection = 'home' | 'suites' | 'dining' | 'services' | 'gallery' | 'about' | 'contact';

export const PUBLIC_SECTION_PATHS: Record<PublicSection, string> = {
  home: '/',
  suites: '/suites',
  dining: '/dining',
  services: '/services',
  gallery: '/gallery',
  about: '/about',
  contact: '/contact',
};

export const PORTAL_TAB_PATHS: Record<PortalTab, string> = {
  overview: '/portal',
  stays: '/portal/stays',
  services: '/portal/services',
  checkout: '/portal/billing',
};

export const ADMIN_MODULE_PATHS: Record<ModuleId, string> = {
  overview: '/admin',
  reservations: '/admin/reservations',
  rooms: '/admin/rooms',
  crm: '/admin/guests',
  fnb: '/admin/dining',
  'room-service': '/admin/room-services',
  'car-service': '/admin/car-services',
  housekeeping: '/admin/housekeeping',
  billing: '/admin/billing',
  staff: '/admin/staff',
  inventory: '/admin/inventory',
  reports: '/admin/reports',
  notifications: '/admin/notifications',
  settings: '/admin/settings',
  audit: '/admin/audit-logs',
};

export const ADMIN_PATH_TO_MODULE: Record<string, ModuleId> = {
  '/admin': 'overview',
  '/admin/overview': 'overview',
  '/admin/reservations': 'reservations',
  '/admin/rooms': 'rooms',
  '/admin/guests': 'crm',
  '/admin/dining': 'fnb',
  '/admin/room-services': 'room-service',
  '/admin/car-services': 'car-service',
  '/admin/housekeeping': 'housekeeping',
  '/admin/billing': 'billing',
  '/admin/staff': 'staff',
  '/admin/inventory': 'inventory',
  '/admin/reports': 'reports',
  '/admin/notifications': 'notifications',
  '/admin/settings': 'settings',
  '/admin/audit-logs': 'audit',
};

export function getAdminModuleFromPath(pathname: string): ModuleId | null {
  const clean = pathname.replace(/\/+$/, '').toLowerCase() || '/';
  return ADMIN_PATH_TO_MODULE[clean] ?? null;
}

export function getPortalTabFromPath(pathname: string): PortalTab | null {
  const clean = pathname.replace(/\/+$/, '').toLowerCase() || '/';
  if (clean === '/portal') return 'overview';
  if (clean === '/portal/stays') return 'stays';
  if (clean === '/portal/services') return 'services';
  if (clean === '/portal/billing') return 'checkout';
  return null;
}
