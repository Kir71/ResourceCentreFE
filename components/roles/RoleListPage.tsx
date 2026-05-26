"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { SlideOutPanel } from "@/components/ui/slide-out-panel";
import { Columns3, X, FileDown, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { createPortal } from "react-dom";
import {
  getAllRoles,
  addRole as addRoleApi,
  exportRoles,
  type RoleListItem,
} from "@/services/api/roles";

export function RolesListPage() {
  const router = useRouter();
  const pathname = usePathname();
  const urlPrefix = "/" + (pathname.split("/")[1] ?? "");

  const [roles, setRoles] = useState<RoleListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalFromApi, setTotalFromApi] = useState(0);
  const [statusCounts, setStatusCounts] = useState({ all: 0, active: 0, inactive: 0 });

  const [isAddRoleOpen, setIsAddRoleOpen] = useState(false);
  const [showColumnPanel, setShowColumnPanel] = useState(false);
  const [filterActive, setFilterActive] = useState<"all" | "active" | "inactive">("all");
  const [columnFilters, setColumnFilters] = useState({ name: "", description: "", userCount: "", code: "" });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [visibleColumns, setVisibleColumns] = useState({
    name: true, description: true, code: true, userCount: true, status: true, action: true,
  });

  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleCode, setNewRoleCode] = useState("");
  const [newRoleDesc, setNewRoleDesc] = useState("");
  const [addingRole, setAddingRole] = useState(false);
  const [portalReady, setPortalReady] = useState(false);

  const fetchRoles = useCallback(async () => {
    setLoading(true);
    try {
      // Always fetch full list once for stable tab counts
      const countsResponse = await getAllRoles({
        page: 1,
        limit: 10000,
        sort_by: "role_id",
        sort_order: "ASC",
      });

      if (countsResponse.ok && countsResponse.data?.status === "success") {
        const allRoles = countsResponse.data.data.roles;
        setStatusCounts({
          all: allRoles.length,
          active: allRoles.filter((r) => r.is_active).length,
          inactive: allRoles.filter((r) => !r.is_active).length,
        });
      }

      const params: Record<string, string | number> = {
        page: currentPage,
        limit: itemsPerPage,
        sort_by: "role_id",
        sort_order: "ASC",
      };
      if (filterActive === "active") params.is_active = "true";
      else if (filterActive === "inactive") params.is_active = "false";
      if (columnFilters.name) params.search = columnFilters.name;

      const response = await getAllRoles(params);
      if (response.ok && response.data?.status === "success") {
        setRoles(response.data.data.roles);
        setTotalFromApi(response.data.data.pagination.total);
      } else {
        toast.error("Failed to fetch roles");
      }
    } catch {
      toast.error("Error fetching roles");
    } finally {
      setLoading(false);
    }
  }, [currentPage, itemsPerPage, filterActive, columnFilters.name]);

  useEffect(() => { fetchRoles(); }, [fetchRoles]);
  useEffect(() => { setPortalReady(true); }, []);

  const filteredRoles = useMemo(() => {
    let result = roles;
    if (columnFilters.description) result = result.filter((r) => r.description?.toLowerCase().includes(columnFilters.description.toLowerCase()));
    if (columnFilters.code) result = result.filter((r) => r.role_code.toLowerCase().includes(columnFilters.code.toLowerCase()));
    if (columnFilters.userCount) result = result.filter((r) => r.user_count.toString().includes(columnFilters.userCount));
    return result;
  }, [roles, columnFilters.description, columnFilters.code, columnFilters.userCount]);

  const totalPages = Math.ceil(totalFromApi / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;

  const handleExport = async () => {
    try {
      const response = await exportRoles(
        filterActive === "all" ? undefined : filterActive === "active" ? "true" : "false"
      );
      if (response.ok && response.data?.status === "success") {
        const exportData = response.data.data.roles;
        const headers = ["Role Name", "Role Code", "Description", "Users", "Active", "Created"];
        const rows = exportData.map((r) => [
          r.role_name, r.role_code, r.description || "", r.user_count,
          r.is_active ? "Yes" : "No",
          new Date(r.created_at).toLocaleDateString(),
        ]);
        const csv = [headers, ...rows]
          .map((row) => row.map((cell) => (typeof cell === "string" && cell.includes(",") ? `"${cell}"` : cell)).join(","))
          .join("\n");
        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `roles_${new Date().toISOString().split("T")[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch {
      toast.error("Export failed");
    }
  };

  const handleAddRole = async () => {
    if (!newRoleName.trim() || !newRoleCode.trim()) {
      toast.error("Role name and code are required");
      return;
    }
    setAddingRole(true);
    try {
      const response = await addRoleApi({
        role_name: newRoleName.trim(),
        role_code: newRoleCode.trim().toUpperCase(),
        description: newRoleDesc.trim(),
        is_active: true,
      });
      if (response.ok && response.data?.status === "success") {
        toast.success("Role created successfully");
        setIsAddRoleOpen(false);
        setNewRoleName("");
        setNewRoleCode("");
        setNewRoleDesc("");
        fetchRoles();
      } else {
        toast.error("Failed to create role");
      }
    } catch {
      toast.error("Error creating role");
    } finally {
      setAddingRole(false);
    }
  };

  return (
    <>
      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Roles</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Manage application roles and customize permissions for your organization
            </p>
          </div>
          <button
            onClick={() => setIsAddRoleOpen(true)}
            className="rounded-xl bg-[#0f5dca] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0e4fa8]"
          >
            + Add Role
          </button>
        </div>

        <div className="w-full">
        {/* Table Container */}
        <div className="rounded-lg border border-slate-200 bg-white" style={{ overflow: "clip" }}>
          {/* Status Tabs */}
          <div className="flex items-center gap-6 border-b border-slate-200 px-6 py-3">
            {([
              { value: "all", label: "All" },
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
            ] as const).map((tab) => (
              <button
                key={tab.value}
                onClick={() => { setFilterActive(tab.value); setCurrentPage(1); }}
                className={cn(
                  "py-2 text-xs font-medium border-b-2 transition-colors",
                  filterActive === tab.value
                    ? "border-[#0f5dca] text-[#0f5dca] font-semibold"
                    : "border-transparent text-slate-600 hover:text-slate-900"
                )}
              >
                {tab.label} ({statusCounts[tab.value]})
              </button>
            ))}
          </div>

          {/* Controls Header */}
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-3 bg-white">
            <button onClick={handleExport} disabled={filteredRoles.length === 0}
              className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed" title="Download roles as CSV">
              <FileDown className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-4">
              <span className="text-xs text-slate-600 font-medium">
                {totalFromApi === 0 ? "0 items" : `${startIndex + 1}–${Math.min(startIndex + itemsPerPage, totalFromApi)} of ${totalFromApi}`}
              </span>
              <select value={itemsPerPage} onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}
                className="px-3 py-1 text-xs font-medium border border-slate-200 rounded text-slate-600 bg-white hover:bg-slate-50 transition-colors">
                {[5, 10, 15, 20, 50].map((n) => <option key={n} value={n}>{n} per page</option>)}
              </select>
              <div className="flex items-center gap-2">
                <button onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1}
                  className="px-3 py-1 text-xs font-medium border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                  Previous
                </button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button key={page} onClick={() => setCurrentPage(page)}
                      className={cn("px-2 py-1 text-xs font-medium border rounded transition-colors",
                        currentPage === page ? "bg-[#0f5dca] text-white border-[#0f5dca]" : "border-slate-200 text-slate-600 hover:bg-slate-50")}>
                      {page}
                    </button>
                  ))}
                </div>
                <button onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages || totalPages === 0}
                  className="px-3 py-1 text-xs font-medium border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                  Next
                </button>
              </div>
              <button onClick={() => setShowColumnPanel(!showColumnPanel)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors" title="Column settings">
                <Columns3 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Column Filters */}
          <div className="flex items-center px-6 py-3 bg-slate-50 border-b border-slate-200 gap-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 w-6">#</span>
            {visibleColumns.name && (
              <div className="flex-1 min-w-0 flex items-center gap-1">
                <input type="text" placeholder="Role Name" value={columnFilters.name}
                  onChange={(e) => { setColumnFilters((prev) => ({ ...prev, name: e.target.value })); setCurrentPage(1); }}
                  className="flex-1 px-2 py-1 text-xs border border-slate-300 rounded placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0f5dca] focus:border-transparent" />
                {columnFilters.name && (
                  <button onClick={() => { setColumnFilters((prev) => ({ ...prev, name: "" })); setCurrentPage(1); }} className="text-slate-400 hover:text-slate-600 p-0.5">
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            )}
            {visibleColumns.code && (
              <div className="flex-1 min-w-0 flex items-center gap-1">
                <input type="text" placeholder="Role Code" value={columnFilters.code}
                  onChange={(e) => { setColumnFilters((prev) => ({ ...prev, code: e.target.value })); setCurrentPage(1); }}
                  className="flex-1 px-2 py-1 text-xs border border-slate-300 rounded placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0f5dca] focus:border-transparent" />
                {columnFilters.code && (
                  <button onClick={() => { setColumnFilters((prev) => ({ ...prev, code: "" })); setCurrentPage(1); }} className="text-slate-400 hover:text-slate-600 p-0.5">
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            )}
            {visibleColumns.description && (
              <div className="flex-[2] min-w-0 flex items-center gap-1">
                <input type="text" placeholder="Description" value={columnFilters.description}
                  onChange={(e) => { setColumnFilters((prev) => ({ ...prev, description: e.target.value })); setCurrentPage(1); }}
                  className="flex-1 px-2 py-1 text-xs border border-slate-300 rounded placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0f5dca] focus:border-transparent" />
                {columnFilters.description && (
                  <button onClick={() => { setColumnFilters((prev) => ({ ...prev, description: "" })); setCurrentPage(1); }} className="text-slate-400 hover:text-slate-600 p-0.5">
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            )}
            {visibleColumns.userCount && (
              <div className="w-20 flex items-center gap-1">
                <input type="text" placeholder="Users" value={columnFilters.userCount}
                  onChange={(e) => { setColumnFilters((prev) => ({ ...prev, userCount: e.target.value })); setCurrentPage(1); }}
                  className="w-full px-2 py-1 text-xs border border-slate-300 rounded placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0f5dca] focus:border-transparent" />
              </div>
            )}
            {visibleColumns.status && <div className="w-20"><span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Status</span></div>}
            {visibleColumns.action && <div className="w-20"><span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Action</span></div>}
          </div>

          {/* Table Content */}
          <div className="divide-y divide-slate-200">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
              </div>
            ) : filteredRoles.length > 0 ? (
              filteredRoles.map((role, idx) => (
                <div
                  key={role.role_id}
                  className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50 transition-colors border-b border-slate-100 cursor-pointer"
                  onClick={() => router.push(`${urlPrefix}/configuration/roles/${role.role_id}`)}
                >
                  <span className="text-xs text-slate-500 w-6">{startIndex + idx + 1}</span>
                  {visibleColumns.name && (
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900">{role.role_name}</p>
                    </div>
                  )}
                  {visibleColumns.code && (
                    <div className="flex-1 min-w-0">
                      <span className="inline-flex rounded px-2 py-0.5 text-xs font-mono bg-slate-100 text-slate-600">
                        {role.role_code}
                      </span>
                    </div>
                  )}
                  {visibleColumns.description && (
                    <div className="flex-[2] min-w-0">
                      <p className="text-sm text-slate-600 truncate">{role.description || "–"}</p>
                    </div>
                  )}
                  {visibleColumns.userCount && (
                    <div className="w-20">
                      <p className="text-sm text-slate-600">{role.user_count}</p>
                    </div>
                  )}
                  {visibleColumns.status && (
                    <div className="w-20">
                      <span className={cn(
                        "inline-flex rounded px-2 py-1 text-xs font-semibold whitespace-nowrap",
                        role.is_active
                          ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
                          : "bg-slate-50 border border-slate-200 text-slate-600"
                      )}>
                        {role.is_active ? "Active" : "Inactive"}
                      </span>
                    </div>
                  )}
                  {visibleColumns.action && (
                    <div className="w-20">
                      <button
                        onClick={(e) => { e.stopPropagation(); router.push(`${urlPrefix}/configuration/roles/${role.role_id}`); }}
                        className="flex items-center justify-center border border-slate-200 rounded-lg px-2 py-1.5 bg-white hover:bg-slate-50 transition-colors w-full"
                      >
                        <span className="text-xs font-medium text-slate-600">View</span>
                      </button>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <p className="text-sm font-medium text-slate-900">No roles found</p>
                  <p className="text-xs text-slate-500 mt-1">Try adjusting your filters or add a new role</p>
                </div>
              </div>
            )}
          </div>
        </div>
        </div>
      </div>

      {/* Add Role Slide-Out */}
      <SlideOutPanel isOpen={isAddRoleOpen} onClose={() => setIsAddRoleOpen(false)}>
        <div className="p-6 space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Add New Role</h3>
            <p className="text-sm text-slate-500 mt-1">Create a new role for your organization</p>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 block">
                Role Name <span className="text-red-500">*</span>
              </label>
              <input type="text" value={newRoleName} onChange={(e) => setNewRoleName(e.target.value)}
                placeholder="e.g. Property Analyst"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0f5dca] focus:border-transparent" />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 block">
                Role Code <span className="text-red-500">*</span>
              </label>
              <input type="text" value={newRoleCode} onChange={(e) => setNewRoleCode(e.target.value.toUpperCase())}
                placeholder="e.g. PROP_ANALYST"
                maxLength={10}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0f5dca] focus:border-transparent uppercase" />
              <p className="text-xs text-slate-400 mt-1">Max 10 characters, auto-uppercased</p>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 block">Description</label>
              <textarea value={newRoleDesc} onChange={(e) => setNewRoleDesc(e.target.value)}
                rows={3} placeholder="Describe what this role is for..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0f5dca] focus:border-transparent resize-none" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <button onClick={() => setIsAddRoleOpen(false)}
              className="px-4 py-2 text-sm font-medium border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors">
              Cancel
            </button>
            <button onClick={handleAddRole} disabled={addingRole || !newRoleName.trim() || !newRoleCode.trim()}
              className="px-4 py-2 text-sm font-semibold bg-[#0f5dca] text-white rounded-lg hover:bg-[#0e4fa8] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
              {addingRole && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {addingRole ? "Creating..." : "Create Role"}
            </button>
          </div>
        </div>
      </SlideOutPanel>

      {/* Column Toggle Panel */}
      {showColumnPanel && portalReady && createPortal(
        <>
          <div className="fixed inset-0 bg-black/50 z-40" onClick={() => setShowColumnPanel(false)} />
          <div className="fixed right-0 top-0 h-screen w-80 bg-white z-50 flex flex-col shadow-lg">
            <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">Columns</h3>
              <button onClick={() => setShowColumnPanel(false)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              {(Object.entries({ name: "Role Name", code: "Role Code", description: "Description", userCount: "Users", status: "Status", action: "Action" }) as [keyof typeof visibleColumns, string][]).map(([key, label]) => (
                <label key={key} className={cn("flex items-center gap-3 cursor-pointer", key === "action" && "opacity-50 cursor-not-allowed")}>
                  <input type="checkbox" checked={visibleColumns[key]}
                    onChange={(e) => setVisibleColumns((prev) => ({ ...prev, [key]: e.target.checked }))}
                    disabled={key === "action"}
                    className="w-4 h-4 rounded border border-slate-300 text-[#0f5dca]" />
                  <span className="text-sm text-slate-700">{label}</span>
                </label>
              ))}
            </div>
            <div className="border-t border-slate-200 px-6 py-4 flex gap-3">
              <button onClick={() => setVisibleColumns({ name: true, description: true, code: true, userCount: true, status: true, action: true })}
                className="flex-1 px-3 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded hover:bg-slate-50 transition-colors">
                Reset
              </button>
              <button onClick={() => setShowColumnPanel(false)}
                className="flex-1 px-3 py-2 text-sm font-medium text-white bg-[#0f5dca] rounded hover:bg-[#0e4fa8] transition-colors">
                Done
              </button>
            </div>
          </div>
        </>,
        document.body
      )}
    </>
  );
}
