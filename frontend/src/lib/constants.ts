// src/lib/constants.ts

export const ROLES = {
  VIEWER:  'viewer',
  ANALYST: 'analyst',
  ADMIN:   'admin',
} as const;

export const CATEGORIES = [
  { value: 'salary',        label: 'Salary'        },
  { value: 'investment',    label: 'Investment'     },
  { value: 'freelance',     label: 'Freelance'      },
  { value: 'food',          label: 'Food'           },
  { value: 'rent',          label: 'Rent'           },
  { value: 'utilities',     label: 'Utilities'      },
  { value: 'transport',     label: 'Transport'      },
  { value: 'healthcare',    label: 'Healthcare'     },
  { value: 'education',     label: 'Education'      },
  { value: 'entertainment', label: 'Entertainment'  },
  { value: 'other',         label: 'Other'          },
] as const;

export const RECORD_TYPES = [
  { value: 'income',  label: 'Income'  },
  { value: 'expense', label: 'Expense' },
] as const;

export const ROLE_HIERARCHY: Record<string, number> = {
  viewer:  0,
  analyst: 1,
  admin:   2,
};

// Returns true if userRole meets or exceeds requiredRole
export const hasRole = (userRole: string, requiredRole: string): boolean =>
  (ROLE_HIERARCHY[userRole] ?? -1) >= (ROLE_HIERARCHY[requiredRole] ?? 0);

export const NAV_ROUTES = [
  { href: '/dashboard',           label: 'Overview',   icon: 'LayoutDashboard', minRole: 'viewer'  },
  { href: '/dashboard/records',   label: 'Records',    icon: 'FileText',        minRole: 'viewer'  },
  { href: '/dashboard/analytics', label: 'Analytics',  icon: 'BarChart2',       minRole: 'analyst' },
  { href: '/dashboard/users',     label: 'Users',      icon: 'Users',           minRole: 'admin'   },
  { href: '/dashboard/profile',   label: 'Profile',    icon: 'UserCircle',      minRole: 'viewer'  },
] as const;