type ApiOk<T> = { ok: true; data: { status: 'success'; data: T } };
type ApiFail = { ok: false; data?: { status: 'error'; message: string } };

export type RoleListItem = {
  role_id: number;
  role_name: string;
  role_code: string;
  description: string;
  user_count: number;
  is_active: boolean;
  created_at: string;
};

export type RoleUser = {
  user_id: number;
  username: string;
  first_name?: string;
  full_name?: string;
  name: string;
  email: string;
  department_name?: string;
  is_active?: boolean;
};

export type Permission = {
  permission_id: number;
  permission_name: string;
  children?: Permission[];
};

export type RoleDetail = {
  role_id: number;
  role_name: string;
  role_code: string;
  description: string;
  is_active: boolean;
};

type DummyRole = RoleListItem & {
  permission_ids: number[];
  users: RoleUser[];
};

const STORAGE_KEY = 'dummy_roles_v1';

const DUMMY_PERMISSIONS: Permission[] = [
  {
    permission_id: 100,
    permission_name: 'Configuration',
    children: [
      { permission_id: 1, permission_name: 'Permission List' },
      { permission_id: 2, permission_name: 'Permission Add' },
      { permission_id: 3, permission_name: 'Permission Edit' },
      { permission_id: 4, permission_name: 'Role List' },
      { permission_id: 5, permission_name: 'Role Edit' },
    ],
  },
  {
    permission_id: 200,
    permission_name: 'Dashboard Access',
  },
];

const DUMMY_ROLES: DummyRole[] = [
  {
    role_id: 1,
    role_name: 'Administrator',
    role_code: 'ADMIN',
    description: 'Full system access',
    user_count: 2,
    is_active: true,
    created_at: new Date().toISOString(),
    permission_ids: [1, 2, 3, 4, 5, 200],
    users: [
      {
        user_id: 1,
        username: 'msh',
        first_name: 'M',
        full_name: 'MSH',
        name: 'MSH',
        email: 'msh@example.com',
        department_name: 'IT',
        is_active: true,
      },
      {
        user_id: 2,
        username: 'admin',
        first_name: 'A',
        full_name: 'Admin User',
        name: 'Admin User',
        email: 'admin@example.com',
        department_name: 'Operations',
        is_active: true,
      },
    ],
  },
  {
    role_id: 2,
    role_name: 'Viewer',
    role_code: 'VIEWER',
    description: 'Read-only access',
    user_count: 1,
    is_active: true,
    created_at: new Date().toISOString(),
    permission_ids: [1, 4, 200],
    users: [
      {
        user_id: 3,
        username: 'viewer',
        first_name: 'V',
        full_name: 'Viewer User',
        name: 'Viewer User',
        email: 'viewer@example.com',
        department_name: 'Finance',
        is_active: true,
      },
    ],
  },
];

function readRoles(): DummyRole[] {
  if (typeof window === 'undefined') return DUMMY_ROLES;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return DUMMY_ROLES;
  try {
    const parsed = JSON.parse(raw) as DummyRole[];
    return Array.isArray(parsed) ? parsed : DUMMY_ROLES;
  } catch {
    return DUMMY_ROLES;
  }
}

function writeRoles(roles: DummyRole[]) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(roles));
}

export async function getAllRoles(params: Record<string, string | number> = {}): Promise<ApiOk<{ roles: RoleListItem[]; pagination: { total: number } }> | ApiFail> {
  const roles = readRoles();
  const search = String(params.search || '').toLowerCase();
  const active = params.is_active;
  const page = Number(params.page || 1);
  const limit = Number(params.limit || 10);

  let filtered = [...roles];
  if (active === 'true') filtered = filtered.filter((r) => r.is_active);
  if (active === 'false') filtered = filtered.filter((r) => !r.is_active);
  if (search) {
    filtered = filtered.filter((r) => r.role_name.toLowerCase().includes(search));
  }

  const total = filtered.length;
  const start = (page - 1) * limit;
  const rows = filtered.slice(start, start + limit).map(({ permission_ids, users, ...rest }) => rest);

  return { ok: true, data: { status: 'success', data: { roles: rows, pagination: { total } } } };
}

export async function addRole(payload: {
  role_name: string;
  role_code: string;
  description: string;
  is_active: boolean;
}): Promise<ApiOk<{ role_id: number }> | ApiFail> {
  const roles = readRoles();
  const nextId = roles.reduce((m, r) => Math.max(m, r.role_id), 0) + 1;
  const newRole: DummyRole = {
    role_id: nextId,
    role_name: payload.role_name,
    role_code: payload.role_code,
    description: payload.description || '',
    user_count: 0,
    is_active: payload.is_active,
    created_at: new Date().toISOString(),
    permission_ids: [],
    users: [],
  };
  const updated = [...roles, newRole];
  writeRoles(updated);
  return { ok: true, data: { status: 'success', data: { role_id: nextId } } };
}

export async function exportRoles(is_active?: 'true' | 'false'): Promise<ApiOk<{ roles: RoleListItem[] }> | ApiFail> {
  const roles = readRoles();
  const filtered =
    is_active === undefined ? roles : roles.filter((r) => String(r.is_active) === is_active);
  return {
    ok: true,
    data: {
      status: 'success',
      data: { roles: filtered.map(({ permission_ids, users, ...rest }) => rest) },
    },
  };
}

export async function getRoleById(roleId: number): Promise<ApiOk<{ role: RoleDetail; permissionIds: number[]; users: RoleUser[] }> | ApiFail> {
  const roles = readRoles();
  const role = roles.find((r) => r.role_id === roleId);
  if (!role) return { ok: false, data: { status: 'error', message: 'Role not found' } };
  const { permission_ids, users, user_count, created_at, ...detail } = role;
  return {
    ok: true,
    data: {
      status: 'success',
      data: { role: detail, permissionIds: permission_ids, users },
    },
  };
}

export async function getAllPermissions(): Promise<ApiOk<{ permissions: Permission[] }> | ApiFail> {
  return { ok: true, data: { status: 'success', data: { permissions: DUMMY_PERMISSIONS } } };
}

export async function updateRole(payload: {
  role_id: number;
  role_name: string;
  description: string;
  is_active: boolean;
}): Promise<ApiOk<{ role_id: number }> | ApiFail> {
  const roles = readRoles();
  const updated = roles.map((r) =>
    r.role_id === payload.role_id
      ? { ...r, role_name: payload.role_name, description: payload.description, is_active: payload.is_active }
      : r
  );
  writeRoles(updated);
  return { ok: true, data: { status: 'success', data: { role_id: payload.role_id } } };
}

export async function updateRolePermissions(roleId: number, permissionIds: number[]): Promise<ApiOk<{ role_id: number }> | ApiFail> {
  const roles = readRoles();
  const updated = roles.map((r) => (r.role_id === roleId ? { ...r, permission_ids: permissionIds } : r));
  writeRoles(updated);
  return { ok: true, data: { status: 'success', data: { role_id: roleId } } };
}
