"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  Columns3, X, FileDown, Pencil, Trash2, ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { usePermissionsStore } from "@/store/permissions";
import type { Permission } from "@/store/permissions";
import { toast } from "sonner";

export function PermissionsListPage() {
  const router = useRouter();
  const pathname = usePathname();
  const urlPrefix = "/" + (pathname.split("/")[1] ?? "");

  const { permissions, loading, error, fetchPermissions, removePermission } = usePermissionsStore();

  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "inactive">("all");
  const [searchName, setSearchName] = useState("");
  const [searchCode, setSearchCode] = useState("");
  const [searchModule, setSearchModule] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [showColumnPanel, setShowColumnPanel] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState({
    code: true,
    module: true,
    parent: true,
    app: false,
    order: false,
    status: true,
    action: true,
  });
  const [deleteTarget, setDeleteTarget] = useState<Permission | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchPermissions();
  }, [fetchPermissions]);

  const statusCounts = useMemo(() => ({
    all: permissions.length,
    active: permissions.filter((p) => p.is_active).length,
    inactive: permissions.filter((p) => !p.is_active).length,
  }), [permissions]);

  const filtered = useMemo(() => {
    let result = permissions;
    if (filterStatus === "active") result = result.filter((p) => p.is_active);
    if (filterStatus === "inactive") result = result.filter((p) => !p.is_active);
    if (searchName.trim()) result = result.filter((p) => p.permission_name.toLowerCase().includes(searchName.toLowerCase()));
    if (searchCode.trim()) result = result.filter((p) => p.permission_code.toLowerCase().includes(searchCode.toLowerCase()));
    if (searchModule.trim()) result = result.filter((p) => (p.module ?? "").toLowerCase().includes(searchModule.toLowerCase()));
    return result;
  }, [permissions, filterStatus, searchName, searchCode, searchModule]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginated = filtered.slice(startIndex, startIndex + itemsPerPage);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const result = await removePermission(deleteTarget.permission_id);
      if (result.ok) {
        toast.success(`Permission "${deleteTarget.permission_name}" deactivated`);
        await fetchPermissions();
      } else {
        toast.error(result.message || "Failed to deactivate permission");
      }
    } finally {
      setIsDeleting(false);
      setDeleteTarget(null);
    }
  };

  const handleDownloadCSV = () => {
    if (filtered.length === 0) return;
    const headers = ["ID", "Code", "Name", "Module", "Parent", "App", "Sort Order", "Active"];
    const rows = filtered.map((p) => [
      p.permission_id, p.permission_code, p.permission_name,
      p.module || "", p.parent_name || "", p.app_name || "",
      p.sort_order ?? 0, p.is_active ? "Yes" : "No",
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.map((c) => {
      if (typeof c === "string" && (c.includes(",") || c.includes('"'))) return `"${c.replace(/"/g, '""')}"`;
      return c;
    }).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `permissions_${new Date().toISOString().split("T")[0]}.csv`;
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <>
      {/* Deactivate Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full mx-4">
            <h2 className="text-lg font-semibold text-slate-900">Deactivate Permission</h2>
            <p className="text-sm text-slate-600 mt-2">
              Are you sure you want to deactivate{" "}
              <span className="font-semibold text-slate-900">{deleteTarget.permission_name}</span>?
              The permission record will be marked as inactive.
            </p>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setDeleteTarget(null)} disabled={isDeleting}
                className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50">
                Cancel
              </button>
              <button onClick={handleDelete} disabled={isDeleting}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors disabled:opacity-50">
                {isDeleting ? "Deactivating..." : "Deactivate"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Permissions</h2>
            <p className="text-sm text-slate-500 mt-0.5">Manage system reference permissions.</p>
          </div>
          <div className="flex items-center gap-2">
            <Link href={`${urlPrefix}/configuration/permissions/add`}
              className="rounded-xl bg-[#0f5dca] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0e4fa8]">
              + Add Permission
            </Link>
          </div>
        </div>

        {loading && (
          <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading permissions...
          </div>
        )}

        {error && !loading && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Error: {error}
          </div>
        )}

        {!loading && !error && (
          <div className="w-full">
            <div className="rounded-lg border border-slate-200 bg-white" style={{ overflow: "clip" }}>
              {/* Sticky Header */}
              <div className="sticky top-14 z-20 bg-white">
                {/* Status Tabs */}
                <div className="flex items-center gap-6 border-b border-slate-200 px-6 py-3">
                  {(["all", "active", "inactive"] as const).map((tab) => (
                    <button key={tab} onClick={() => { setFilterStatus(tab); setCurrentPage(1); }}
                      className={cn("py-2 text-xs font-medium border-b-2 transition-colors capitalize",
                        filterStatus === tab ? "border-[#0f5dca] text-[#0f5dca] font-semibold" : "border-transparent text-slate-600 hover:text-slate-900")}>
                      {tab === "all" ? `All (${statusCounts.all})` : `${tab.charAt(0).toUpperCase() + tab.slice(1)} (${statusCounts[tab]})`}
                    </button>
                  ))}
                </div>

                {/* Controls row */}
                <div className="flex items-center justify-between border-b border-slate-200 px-6 py-3">
                  <button onClick={handleDownloadCSV} disabled={filtered.length === 0}
                    className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed" title="Download CSV">
                    <FileDown className="h-4 w-4" />
                  </button>
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-slate-600 font-medium">
                      {filtered.length === 0 ? "0 items" : `${startIndex + 1}–${Math.min(startIndex + itemsPerPage, filtered.length)} of ${filtered.length}`}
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
                      <button onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages}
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

                {/* Table column headers + inline filters */}
                <div className="flex items-center px-6 py-3 bg-slate-50 border-b border-slate-200 gap-3">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 w-6">#</span>
                  <div className="flex-1 min-w-0 flex items-center gap-1">
                    <input type="text" placeholder="Name" value={searchName}
                      onChange={(e) => { setSearchName(e.target.value); setCurrentPage(1); }}
                      className="flex-1 px-2 py-1 text-xs border border-slate-300 rounded placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0f5dca] focus:border-transparent" />
                    {searchName && <button onClick={() => { setSearchName(""); setCurrentPage(1); }} className="text-slate-400 hover:text-slate-600 p-0.5"><X className="h-3 w-3" /></button>}
                  </div>
                  {visibleColumns.code && (
                    <div className="w-36 flex-shrink-0 flex items-center gap-1 overflow-hidden">
                      <input type="text" placeholder="Code" value={searchCode}
                        onChange={(e) => { setSearchCode(e.target.value); setCurrentPage(1); }}
                        className="min-w-0 flex-1 px-2 py-1 text-xs border border-slate-300 rounded placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0f5dca] focus:border-transparent" />
                      {searchCode && <button onClick={() => { setSearchCode(""); setCurrentPage(1); }} className="flex-shrink-0 text-slate-400 hover:text-slate-600 p-0.5"><X className="h-3 w-3" /></button>}
                    </div>
                  )}
                  {visibleColumns.module && (
                    <div className="w-28 flex-shrink-0 flex items-center gap-1 overflow-hidden">
                      <input type="text" placeholder="Module" value={searchModule}
                        onChange={(e) => { setSearchModule(e.target.value); setCurrentPage(1); }}
                        className="min-w-0 flex-1 px-2 py-1 text-xs border border-slate-300 rounded placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0f5dca] focus:border-transparent" />
                      {searchModule && <button onClick={() => { setSearchModule(""); setCurrentPage(1); }} className="flex-shrink-0 text-slate-400 hover:text-slate-600 p-0.5"><X className="h-3 w-3" /></button>}
                    </div>
                  )}
                  {visibleColumns.parent && <span className="w-32 text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex-shrink-0">Parent</span>}
                  {visibleColumns.app && <span className="w-24 text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex-shrink-0">App</span>}
                  {visibleColumns.order && <span className="w-12 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex-shrink-0">Order</span>}
                  {visibleColumns.status && <span className="w-20 text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex-shrink-0">Status</span>}
                  {visibleColumns.action && <span className="w-24 text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex-shrink-0">Action</span>}
                </div>
              </div>

              {/* Rows */}
              <div className="divide-y divide-slate-100">
                {paginated.length > 0 ? paginated.map((perm, idx) => (
                  <div key={perm.permission_id} className="flex items-center gap-3 px-6 py-3 hover:bg-slate-50 transition-colors">
                    <span className="text-xs text-slate-500 w-6 flex-shrink-0">{startIndex + idx + 1}</span>
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                        <ShieldCheck className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{perm.permission_name}</p>
                        {perm.description && <p className="text-xs text-slate-400 truncate">{perm.description}</p>}
                      </div>
                    </div>
                    {visibleColumns.code && (
                      <div className="w-36 flex-shrink-0">
                        <span className="inline-block px-2 py-0.5 text-xs font-mono font-medium bg-slate-100 border border-slate-200 rounded text-slate-700 truncate max-w-full">
                          {perm.permission_code}
                        </span>
                      </div>
                    )}
                    {visibleColumns.module && (
                      <div className="w-28 flex-shrink-0">
                        <p className="text-xs text-slate-600 truncate">{perm.module || "—"}</p>
                      </div>
                    )}
                    {visibleColumns.parent && (
                      <div className="w-32 flex-shrink-0">
                        {perm.parent_name
                          ? <span className="inline-block px-2 py-0.5 text-xs bg-blue-50 border border-blue-200 rounded text-blue-700 truncate max-w-full">{perm.parent_name}</span>
                          : <span className="text-xs text-slate-400">—</span>}
                      </div>
                    )}
                    {visibleColumns.app && (
                      <div className="w-24 flex-shrink-0">
                        <p className="text-xs text-slate-600 truncate">{perm.app_name || "—"}</p>
                      </div>
                    )}
                    {visibleColumns.order && (
                      <div className="w-12 flex-shrink-0 text-center">
                        <p className="text-xs text-slate-600">{perm.sort_order ?? "—"}</p>
                      </div>
                    )}
                    {visibleColumns.status && (
                      <div className="w-20 flex-shrink-0">
                        <span className={cn("inline-flex rounded px-2 py-0.5 text-xs font-semibold border",
                          perm.is_active ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-slate-50 border-slate-200 text-slate-600")}>
                          {perm.is_active ? "ACTIVE" : "INACTIVE"}
                        </span>
                      </div>
                    )}
                    {visibleColumns.action && (
                      <div className="w-24 flex-shrink-0 flex items-center gap-2">
                        <button onClick={() => router.push(`${urlPrefix}/configuration/permissions/${perm.permission_id}`)}
                          className="flex-1 flex items-center justify-center border border-slate-200 rounded-lg px-2 py-1.5 bg-white hover:bg-slate-50 transition-colors gap-1" title="Edit">
                          <Pencil className="h-3 w-3 text-slate-500" />
                          <span className="text-xs font-medium text-slate-600">Edit</span>
                        </button>
                        <button onClick={() => setDeleteTarget(perm)}
                          className="p-1.5 border border-slate-200 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors" title="Deactivate">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                )) : (
                  <div className="text-center py-12">
                    <ShieldCheck className="h-8 w-8 text-slate-300 mx-auto mb-3" />
                    <p className="text-sm text-slate-500">No permissions found</p>
                  </div>
                )}
              </div>

              {/* Bottom Pagination */}
              <div className="flex items-center justify-between gap-4 border-t border-slate-200 px-6 py-3 bg-white">
                <button onClick={handleDownloadCSV} disabled={filtered.length === 0}
                  className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed" title="Download CSV">
                  <FileDown className="h-4 w-4" />
                </button>
                <div className="flex items-center gap-4">
                  <span className="text-xs text-slate-600">
                    {filtered.length === 0 ? "0 items" : `${startIndex + 1}–${Math.min(startIndex + itemsPerPage, filtered.length)} of ${filtered.length}`}
                  </span>
                  <select value={itemsPerPage} onChange={(e) => setItemsPerPage(Number(e.target.value))}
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
                    <button onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages}
                      className="px-3 py-1 text-xs font-medium border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                      Next
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Column Toggle Panel */}
      {showColumnPanel && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40" onClick={() => setShowColumnPanel(false)} />
          <div className="fixed right-0 top-0 h-screen w-80 bg-white z-50 flex flex-col shadow-lg">
            <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">Columns</h3>
              <button onClick={() => setShowColumnPanel(false)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              {(Object.entries({
                code: "Code", module: "Module", parent: "Parent",
                app: "App", order: "Sort Order", status: "Status", action: "Action",
              }) as [keyof typeof visibleColumns, string][]).map(([key, label]) => (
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
              <button onClick={() => setVisibleColumns({ code: true, module: true, parent: true, app: false, order: false, status: true, action: true })}
                className="flex-1 px-3 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded hover:bg-slate-50 transition-colors">
                Reset
              </button>
              <button onClick={() => setShowColumnPanel(false)}
                className="flex-1 px-3 py-2 text-sm font-medium text-white bg-[#0f5dca] rounded hover:bg-[#0e4fa8] transition-colors">
                Done
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
