"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter, useParams, usePathname } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  getRoleById,
  getAllPermissions,
  updateRole,
  updateRolePermissions,
  type RoleDetail,
  type RoleUser,
  type Permission,
} from "@/services/api/roles";

function setsEqual(a: Set<number>, b: Set<number>): boolean {
  if (a.size !== b.size) return false;
  for (const item of a) { if (!b.has(item)) return false; }
  return true;
}

export function RoleDetailPage() {
  const router = useRouter();
  const params = useParams();
  const pathname = usePathname();
  const urlPrefix = "/" + (pathname.split("/")[1] ?? "");
  const roleId = Number(params.id);

  const [role, setRole] = useState<RoleDetail | null>(null);
  const [assignedUsers, setAssignedUsers] = useState<RoleUser[]>([]);
  const [allPermissions, setAllPermissions] = useState<Permission[]>([]);
  const [selectedPermissionIds, setSelectedPermissionIds] = useState<Set<number>>(new Set());
  const [initialPermissionIds, setInitialPermissionIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [userCurrentPage, setUserCurrentPage] = useState(1);
  const [userItemsPerPage, setUserItemsPerPage] = useState(5);

  const [roleName, setRoleName] = useState("");
  const [roleDescription, setRoleDescription] = useState("");
  const [roleStatus, setRoleStatus] = useState<boolean>(true);

  const [activeTab, setActiveTab] = useState<"general" | "permissions" | "users">("general");
  const [isManualScroll, setIsManualScroll] = useState(false);
  const thresholds = { general: 200, permissions: 220, users: 240 };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [roleRes, permRes] = await Promise.all([getRoleById(roleId), getAllPermissions()]);

        if (roleRes.ok && roleRes.data?.status === "success") {
          const { role: roleData, permissionIds, users } = roleRes.data.data;
          setRole(roleData);
          setRoleName(roleData.role_name);
          setRoleDescription(roleData.description || "");
          setRoleStatus(roleData.is_active);
          setAssignedUsers(users);
          setSelectedPermissionIds(new Set(permissionIds));
          setInitialPermissionIds(new Set(permissionIds));
        } else {
          toast.error("Failed to load role");
        }

        if (permRes.ok && permRes.data?.status === "success") {
          setAllPermissions(permRes.data.data.permissions);
        }
      } catch {
        toast.error("Error loading role details");
      } finally {
        setLoading(false);
      }
    };
    if (roleId) fetchData();
  }, [roleId]);

  useEffect(() => {
    const handleScroll = () => {
      if (isManualScroll) return;
      const general = document.getElementById("general-section");
      const permissions = document.getElementById("permissions-section");
      const users = document.getElementById("users-section");
      if (!general || !permissions || !users) return;
      const usersRect = users.getBoundingClientRect();
      const permRect = permissions.getBoundingClientRect();
      if (usersRect.top < thresholds.users) setActiveTab("users");
      else if (permRect.top < thresholds.permissions) setActiveTab("permissions");
      else setActiveTab("general");
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isManualScroll]);

  const scrollTo = (id: string, tab: typeof activeTab) => {
    const element = document.getElementById(id);
    if (element) {
      setIsManualScroll(true);
      setActiveTab(tab);
      const top = element.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top - thresholds[tab], behavior: "smooth" });
      setTimeout(() => setIsManualScroll(false), 1000);
    }
  };

  const handlePermissionToggle = (permissionId: number) => {
    setSelectedPermissionIds((prev) => {
      const next = new Set(prev);
      if (next.has(permissionId)) next.delete(permissionId);
      else next.add(permissionId);
      return next;
    });
  };

  const hasChanges =
    roleName !== (role?.role_name || "") ||
    roleDescription !== (role?.description || "") ||
    roleStatus !== role?.is_active ||
    !setsEqual(selectedPermissionIds, initialPermissionIds);

  const userTotalPages = Math.ceil(assignedUsers.length / userItemsPerPage);
  const userStartIndex = (userCurrentPage - 1) * userItemsPerPage;
  const paginatedUsers = useMemo(
    () => assignedUsers.slice(userStartIndex, userStartIndex + userItemsPerPage),
    [assignedUsers, userStartIndex, userItemsPerPage]
  );

  const handleSave = async () => {
    if (!role) return;
    setSaving(true);
    try {
      const generalChanged =
        roleName !== role.role_name ||
        roleDescription !== (role.description || "") ||
        roleStatus !== role.is_active;

      if (generalChanged) {
        const roleRes = await updateRole({
          role_id: role.role_id,
          role_name: roleName.trim(),
          description: roleDescription.trim(),
          is_active: roleStatus,
        });
        if (!roleRes.ok) {
          toast.error("Failed to update role");
          setSaving(false);
          return;
        }
      }

      if (!setsEqual(selectedPermissionIds, initialPermissionIds)) {
        const permRes = await updateRolePermissions(role.role_id, Array.from(selectedPermissionIds));
        if (!permRes.ok) {
          toast.error("Failed to update permissions");
          setSaving(false);
          return;
        }
        setInitialPermissionIds(new Set(selectedPermissionIds));
      }

      toast.success("Role updated successfully");

      const refreshed = await getRoleById(roleId);
      if (refreshed.ok && refreshed.data?.status === "success") {
        const { role: r, users } = refreshed.data.data;
        setRole(r);
        setRoleName(r.role_name);
        setRoleDescription(r.description || "");
        setRoleStatus(r.is_active);
        setAssignedUsers(users);
      }
    } catch {
      toast.error("Error saving changes");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
      </div>
    );
  }

  if (!role) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-600 mb-4">Role not found</p>
        <button onClick={() => router.push(`${urlPrefix}/configuration/roles`)} className="text-[#0f5dca] hover:text-[#0e4fa8] font-medium">
          Back to Roles
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm mb-4">
        <button onClick={() => router.back()} className="p-1 hover:bg-slate-100 rounded transition-colors" title="Go back">
          <ArrowLeft className="h-4 w-4 text-slate-600" />
        </button>
        <button onClick={() => router.push(`${urlPrefix}/configuration/roles`)} className="text-[#0f5dca] hover:text-[#0e4fa8] font-medium transition-colors">
          Roles
        </button>
        <span className="text-slate-500">/</span>
        <span className="text-slate-700 font-medium">{role.role_name}</span>
      </nav>

      <div className="border border-slate-200 bg-white rounded-lg">
        {/* Sticky Tabs */}
        <div className="sticky top-14 z-20 flex border-b border-slate-200 bg-white">
          {([
            { id: "general-section", tab: "general" as const, label: "General" },
            { id: "permissions-section", tab: "permissions" as const, label: `Permissions (${selectedPermissionIds.size})` },
            { id: "users-section", tab: "users" as const, label: `Users (${assignedUsers.length})` },
          ]).map(({ id, tab, label }) => (
            <button key={tab} onClick={() => scrollTo(id, tab)}
              className={cn(
                "px-6 py-4 text-sm font-medium transition-colors border-b-2",
                activeTab === tab
                  ? "text-[#0f5dca] border-[#0f5dca]"
                  : "text-slate-600 border-transparent hover:text-slate-900"
              )}>
              {label}
            </button>
          ))}
        </div>

        {/* ── General ── */}
        <div id="general-section" className="border-b border-slate-200 p-6">
          <div className="grid grid-cols-3 gap-6">
            <div className="pr-4">
              <h2 className="text-lg font-semibold text-slate-900 mb-2">General</h2>
              <p className="text-sm text-slate-600">Basic information about the role including name, description, and status.</p>
            </div>
            <div className="col-span-2">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 block">Role Name</label>
                  <input type="text" value={roleName} onChange={(e) => setRoleName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0f5dca] focus:border-transparent" />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 block">Role Code</label>
                  <input type="text" value={role.role_code} readOnly
                    className="w-full px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg text-slate-900 cursor-not-allowed" />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 block">Description</label>
                  <textarea value={roleDescription} onChange={(e) => setRoleDescription(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg resize-none focus:outline-none focus:ring-1 focus:ring-[#0f5dca] focus:border-transparent" />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5 block">
                    Status <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-2 w-48">
                    <button type="button" onClick={() => setRoleStatus(true)}
                      className={cn("flex-1 px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                        roleStatus ? "bg-[#0f5dca] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200")}>
                      Active
                    </button>
                    <button type="button" onClick={() => setRoleStatus(false)}
                      className={cn("flex-1 px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                        !roleStatus ? "bg-[#0f5dca] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200")}>
                      Inactive
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Permissions ── */}
        <div id="permissions-section" className="border-b border-slate-200 p-6">
          <div className="grid grid-cols-3 gap-6">
            <div className="pr-4">
              <h2 className="text-lg font-semibold text-slate-900 mb-2">Permissions</h2>
              <p className="text-sm text-slate-600">Toggle permissions available to this role.</p>
            </div>
            <div className="col-span-2 space-y-4">
              {(() => {
                const singles: Permission[] = [];
                const groups: Permission[] = [];
                allPermissions.forEach((g) => {
                  const childCount = g.children?.length ?? 0;
                  if (childCount <= 1) singles.push(g);
                  else groups.push(g);
                });
                return (
                  <>
                    {singles.length > 0 && (
                      <div>
                        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">General</h3>
                        <div className="grid grid-cols-3 gap-x-4 gap-y-1">
                          {singles.map((group) => {
                            const perm = group.children && group.children.length === 1 ? group.children[0] : group;
                            return (
                              <label key={perm.permission_id}
                                className={cn(
                                  "flex items-center gap-2 px-2 py-1.5 rounded select-none transition-colors cursor-pointer hover:bg-slate-50",
                                  selectedPermissionIds.has(perm.permission_id) ? "text-slate-900 font-medium" : "text-slate-600"
                                )}>
                                <input type="checkbox" checked={selectedPermissionIds.has(perm.permission_id)}
                                  onChange={() => handlePermissionToggle(perm.permission_id)}
                                  className="w-3.5 h-3.5 text-[#0f5dca] border-slate-300 rounded cursor-pointer shrink-0" />
                                <span className="truncate text-xs">{perm.permission_name}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}
                    {groups.map((group) => (
                      <div key={group.permission_id}>
                        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                          {group.permission_name}
                        </h3>
                        <div className="grid grid-cols-3 gap-x-4 gap-y-1">
                          {group.children!.map((perm) => (
                            <label key={perm.permission_id}
                              className={cn(
                                "flex items-center gap-2 px-2 py-1.5 rounded select-none transition-colors cursor-pointer hover:bg-slate-50",
                                selectedPermissionIds.has(perm.permission_id) ? "text-slate-900 font-medium" : "text-slate-600"
                              )}>
                              <input type="checkbox" checked={selectedPermissionIds.has(perm.permission_id)}
                                onChange={() => handlePermissionToggle(perm.permission_id)}
                                className="w-3.5 h-3.5 text-[#0f5dca] border-slate-300 rounded cursor-pointer shrink-0" />
                              <span className="truncate text-xs">{perm.permission_name}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </>
                );
              })()}
              {allPermissions.length === 0 && (
                <p className="text-sm text-slate-500">No permissions configured yet.</p>
              )}
            </div>
          </div>
        </div>

        {/* ── Users ── */}
        <div id="users-section" className="p-6">
          <div className="grid grid-cols-3 gap-6">
            <div className="pr-4">
              <h2 className="text-lg font-semibold text-slate-900 mb-2">Users</h2>
              <p className="text-sm text-slate-600">All users assigned to this role.</p>
            </div>
            <div className="col-span-2">
              {assignedUsers.length > 0 ? (
                <div className="rounded-lg border border-slate-200 overflow-hidden">
                  <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 bg-white">
                    <span className="text-xs text-slate-600 font-medium">
                      {`${userStartIndex + 1}–${Math.min(userStartIndex + userItemsPerPage, assignedUsers.length)} of ${assignedUsers.length}`}
                    </span>
                    <div className="flex items-center gap-4">
                      <select value={userItemsPerPage} onChange={(e) => { setUserItemsPerPage(Number(e.target.value)); setUserCurrentPage(1); }}
                        className="px-3 py-1 text-xs font-medium border border-slate-200 rounded text-slate-600 bg-white hover:bg-slate-50 transition-colors">
                        {[5, 10, 15, 20].map((n) => <option key={n} value={n}>{n} per page</option>)}
                      </select>
                      <div className="flex items-center gap-2">
                        <button onClick={() => setUserCurrentPage(Math.max(1, userCurrentPage - 1))} disabled={userCurrentPage === 1}
                          className="px-3 py-1 text-xs font-medium border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                          Previous
                        </button>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: userTotalPages }, (_, i) => i + 1).map((page) => (
                            <button key={page} onClick={() => setUserCurrentPage(page)}
                              className={cn("px-2 py-1 text-xs font-medium border rounded transition-colors",
                                userCurrentPage === page ? "bg-[#0f5dca] text-white border-[#0f5dca]" : "border-slate-200 text-slate-600 hover:bg-slate-50")}>
                              {page}
                            </button>
                          ))}
                        </div>
                        <button onClick={() => setUserCurrentPage(Math.min(userTotalPages, userCurrentPage + 1))} disabled={userCurrentPage === userTotalPages || userTotalPages === 0}
                          className="px-3 py-1 text-xs font-medium border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                          Next
                        </button>
                      </div>
                    </div>
                  </div>
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50">
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">Name</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">Email</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">Department</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedUsers.map((user) => (
                        <tr key={user.user_id} className="border-b border-slate-200 hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="h-8 w-8 rounded-full bg-[#0f5dca] text-white flex items-center justify-center text-xs font-semibold">
                                {user.first_name?.charAt(0).toUpperCase() || "?"}
                              </div>
                              <div>
                                <p className="text-sm font-medium text-slate-900">{user.full_name}</p>
                                <p className="text-xs text-slate-500">{user.username}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-600">{user.email || "–"}</td>
                          <td className="px-4 py-3 text-sm text-slate-600">{user.department_name || "–"}</td>
                          <td className="px-4 py-3">
                            <span className={cn(
                              "inline-flex rounded px-2 py-1 text-xs font-semibold",
                              user.is_active
                                ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
                                : "bg-slate-50 border border-slate-200 text-slate-600"
                            )}>
                              {user.is_active ? "Active" : "Inactive"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-slate-600">No users assigned to this role yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Bar */}
      <div className="sticky bottom-0 bg-white border-t border-slate-200 px-6 py-4 flex justify-end gap-3">
        <button type="button" onClick={() => router.back()}
          className="px-6 py-2 border border-slate-200 text-slate-600 font-semibold rounded-lg hover:bg-slate-50 transition-colors">
          Cancel
        </button>
        <button type="button" onClick={handleSave} disabled={saving || !hasChanges}
          className="px-6 py-2 bg-[#0f5dca] text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
}
