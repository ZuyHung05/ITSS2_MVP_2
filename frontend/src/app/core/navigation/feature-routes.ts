export const featureNavigation = [
  {path: '/dashboard', label: 'Tổng quan', icon: 'appstore'},
  {path: '/my-tasks', label: 'Việc của tôi', icon: 'check-square'},
  {path: '/support-workspace', label: 'Khu hỗ trợ', icon: 'solution'},
  {path: '/contributions', label: 'Đóng góp của tôi', icon: 'trophy'},
  {path: '/members', label: 'Thành viên', icon: 'team'}
] as const;
export const publicPaths=new Set(['/login','/register','/invitations/accept']);
