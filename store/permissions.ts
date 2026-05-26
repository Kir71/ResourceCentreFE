import { create } from 'zustand';

export type Permission = {
  permission_id: number;
  permission_code: string;
  permission_name: string;
  description: string | null;
  module: string | null;
  parent_id: number | null;
  parent_name: string | null;
  sort_order: number;
  is_active: boolean;
  app_id: number | null;
  app_name: string | null;
};

type SavePermissionPayload = {
  permission_code?: string;
  permission_name: string;
  description?: string | null;
  module?: string | null;
  parent_id?: number | null;
  sort_order?: number;
  is_active?: boolean;
  app_id?: number | null;
};

type ActionResult = { ok: boolean; message?: string };

type PermissionsStore = {
  permissions: Permission[];
  loading: boolean;
  error: string | null;
  fetchPermissions: () => Promise<void>;
  fetchPermissionById: (id: number) => Promise<Permission | null>;
  addPermission: (payload: SavePermissionPayload) => Promise<ActionResult>;
  editPermission: (id: number, payload: SavePermissionPayload) => Promise<ActionResult>;
  removePermission: (id: number) => Promise<ActionResult>;
};

const STORAGE_KEY = 'dummy_permissions_v1';

const DUMMY_PERMISSIONS: Permission[] = [
  {
    permission_id: 1,
    permission_code: 'PERMISSION_LIST',
    permission_name: 'Permission List',
    description: 'View permissions list page',
    module: 'CONFIG',
    parent_id: null,
    parent_name: null,
    sort_order: 1,
    is_active: true,
    app_id: 5,
    app_name: 'RC',
  },
  {
    permission_id: 2,
    permission_code: 'PERMISSION_ADD',
    permission_name: 'Permission Add',
    description: 'Create new permission',
    module: 'CONFIG',
    parent_id: 1,
    parent_name: 'Permission List',
    sort_order: 2,
    is_active: true,
    app_id: 5,
    app_name: 'RC',
  },
  {
    permission_id: 3,
    permission_code: 'PERMISSION_EDIT',
    permission_name: 'Permission Edit',
    description: 'Edit existing permission',
    module: 'CONFIG',
    parent_id: 1,
    parent_name: 'Permission List',
    sort_order: 3,
    is_active: true,
    app_id: 5,
    app_name: 'RC',
  },
];

function readStoredPermissions(): Permission[] {
  if (typeof window === 'undefined') return DUMMY_PERMISSIONS;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return DUMMY_PERMISSIONS;
  try {
    const parsed = JSON.parse(raw) as Permission[];
    return Array.isArray(parsed) ? parsed : DUMMY_PERMISSIONS;
  } catch {
    return DUMMY_PERMISSIONS;
  }
}

function writeStoredPermissions(permissions: Permission[]) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(permissions));
}

function appNameFromId(appId: number | null | undefined): string | null {
  switch (appId) {
    case 1:
      return 'SSO';
    case 2:
      return 'HRIS';
    case 3:
      return 'TRAX';
    case 4:
      return 'VINEX';
    case 5:
      return 'RC';
    default:
      return null;
  }
}

export const usePermissionsStore = create<PermissionsStore>((set, get) => ({
  permissions: [],
  loading: false,
  error: null,

  fetchPermissions: async () => {
    set({ loading: true, error: null });
    try {
      const permissions = readStoredPermissions();
      set({ permissions, loading: false });
    } catch {
      set({ error: 'Failed to load permissions', loading: false });
    }
  },

  fetchPermissionById: async (id: number) => {
    const current = get().permissions.length ? get().permissions : readStoredPermissions();
    return current.find((p) => p.permission_id === id) ?? null;
  },

  addPermission: async (payload: SavePermissionPayload) => {
    const current = get().permissions.length ? get().permissions : readStoredPermissions();
    const nextId = current.reduce((max, p) => Math.max(max, p.permission_id), 0) + 1;
    const parent = payload.parent_id ? current.find((p) => p.permission_id === payload.parent_id) : null;

    const newPermission: Permission = {
      permission_id: nextId,
      permission_code: payload.permission_code || `PERM_${nextId}`,
      permission_name: payload.permission_name,
      description: payload.description ?? null,
      module: payload.module ?? null,
      parent_id: payload.parent_id ?? null,
      parent_name: parent?.permission_name ?? null,
      sort_order: payload.sort_order ?? 0,
      is_active: payload.is_active ?? true,
      app_id: payload.app_id ?? null,
      app_name: appNameFromId(payload.app_id),
    };

    const updated = [...current, newPermission];
    writeStoredPermissions(updated);
    set({ permissions: updated });
    return { ok: true };
  },

  editPermission: async (id: number, payload: SavePermissionPayload) => {
    const current = get().permissions.length ? get().permissions : readStoredPermissions();
    const existing = current.find((p) => p.permission_id === id);
    if (!existing) return { ok: false, message: 'Permission not found' };

    const parent = payload.parent_id ? current.find((p) => p.permission_id === payload.parent_id) : null;
    const updated = current.map((p) =>
      p.permission_id === id
        ? {
            ...p,
            permission_name: payload.permission_name,
            description: payload.description ?? null,
            module: payload.module ?? null,
            parent_id: payload.parent_id ?? null,
            parent_name: parent?.permission_name ?? null,
            sort_order: payload.sort_order ?? 0,
            is_active: payload.is_active ?? true,
            app_id: payload.app_id ?? null,
            app_name: appNameFromId(payload.app_id),
          }
        : p
    );

    writeStoredPermissions(updated);
    set({ permissions: updated });
    return { ok: true };
  },

  removePermission: async (id: number) => {
    const current = get().permissions.length ? get().permissions : readStoredPermissions();
    const updated = current.map((p) => (p.permission_id === id ? { ...p, is_active: false } : p));
    writeStoredPermissions(updated);
    set({ permissions: updated });
    return { ok: true };
  },
}));
