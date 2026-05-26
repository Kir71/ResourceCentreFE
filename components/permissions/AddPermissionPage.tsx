"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePermissionsStore } from "@/store/permissions";
import { toast } from "sonner";

interface FormData {
  permission_code: string;
  permission_name: string;
  description: string;
  module: string;
  parent_id: string;
  sort_order: string;
  is_active: boolean;
  app_id: string;
}

interface FormErrors {
  permission_code?: string;
  permission_name?: string;
}

export function AddPermissionPage() {
  const router = useRouter();
  const pathname = usePathname();
  const urlPrefix = "/" + (pathname.split("/")[1] ?? "");

  const { permissions, fetchPermissions, addPermission } = usePermissionsStore();

  const [form, setForm] = useState<FormData>({
    permission_code: "",
    permission_name: "",
    description: "",
    module: "",
    parent_id: "",
    sort_order: "0",
    is_active: true,
    app_id: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (permissions.length === 0) {
      fetchPermissions();
    }
  }, [permissions.length, fetchPermissions]);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!form.permission_code.trim()) {
      newErrors.permission_code = "Permission code is required";
    } else if (!/^[A-Z0-9_]+$/.test(form.permission_code)) {
      newErrors.permission_code = "Code must be uppercase letters, numbers, or underscores";
    }
    if (!form.permission_name.trim()) newErrors.permission_name = "Permission name is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = <K extends keyof FormData>(field: K, value: FormData[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field in errors) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      const result = await addPermission({
        permission_code: form.permission_code.trim(),
        permission_name: form.permission_name.trim(),
        description: form.description.trim() || null,
        module: form.module.trim() || null,
        parent_id: form.parent_id ? parseInt(form.parent_id, 10) : null,
        sort_order: form.sort_order ? parseInt(form.sort_order, 10) : 0,
        is_active: form.is_active,
        app_id: form.app_id ? parseInt(form.app_id, 10) : null,
      });
      if (result.ok) {
        toast.success("Permission created successfully");
        await fetchPermissions();
        router.push(`${urlPrefix}/configuration/permissions`);
      } else {
        toast.error(result.message || "Failed to create permission");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const parentOptions = permissions.filter((p) => !p.parent_id && p.is_active);
  const appOptions = [
    { id: 1, name: "SSO" },
    { id: 2, name: "HRIS" },
    { id: 3, name: "TRAX" },
    { id: 4, name: "VINEX" },
    { id: 5, name: "RC" },
  ];

  return (
    <div>
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm mb-4">
        <button onClick={() => router.back()} className="p-1 hover:bg-slate-100 rounded transition-colors" title="Go back">
          <ArrowLeft className="h-4 w-4 text-slate-600" />
        </button>
        <button onClick={() => router.push(`${urlPrefix}/configuration/permissions`)} className="text-[#0f5dca] hover:text-[#0e4fa8] font-medium transition-colors">
          Permissions
        </button>
        <span className="text-slate-500">/</span>
        <span className="text-slate-700 font-medium">Add Permission</span>
      </nav>

      <div className="border border-slate-200 bg-white rounded-lg">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">Add Permission</h1>
            <p className="text-sm text-slate-500 mt-0.5">Create a new reference permission</p>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => router.push(`${urlPrefix}/configuration/permissions`)} disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50">
              Cancel
            </button>
            <button type="button" onClick={handleSubmit} disabled={isSubmitting}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0f5dca] rounded-lg hover:bg-[#0e4fa8] transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
              {isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" />Creating...</> : "Create Permission"}
            </button>
          </div>
        </div>

        {/* ── Identity ── */}
        <div className="border-b border-slate-200 p-6">
          <div className="grid grid-cols-3 gap-6">
            <div className="pr-4">
              <h2 className="text-lg font-semibold text-slate-900 mb-2">Identity</h2>
              <p className="text-sm text-slate-600">
                The unique code and display name of this permission. The code is used in code-level checks.
              </p>
            </div>
            <div className="col-span-2 grid grid-cols-2 gap-6">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 block">
                  Permission Code <span className="text-red-500 normal-case font-normal">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. PROPERTY_VIEW"
                  value={form.permission_code}
                  onChange={(e) => handleChange("permission_code", e.target.value.toUpperCase())}
                  className={cn(
                    "w-full px-3 py-2 text-sm font-mono border rounded-lg placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0f5dca] focus:border-transparent transition-colors",
                    errors.permission_code ? "border-red-400 bg-red-50" : "border-slate-300"
                  )}
                />
                {errors.permission_code && <p className="text-xs text-red-600 mt-1">{errors.permission_code}</p>}
                <p className="text-xs text-slate-400 mt-1">Uppercase letters, numbers, underscores only</p>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 block">
                  Permission Name <span className="text-red-500 normal-case font-normal">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. View Property"
                  value={form.permission_name}
                  onChange={(e) => handleChange("permission_name", e.target.value)}
                  className={cn(
                    "w-full px-3 py-2 text-sm border rounded-lg placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0f5dca] focus:border-transparent transition-colors",
                    errors.permission_name ? "border-red-400 bg-red-50" : "border-slate-300"
                  )}
                />
                {errors.permission_name && <p className="text-xs text-red-600 mt-1">{errors.permission_name}</p>}
              </div>

              <div className="col-span-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 block">Description</label>
                <textarea
                  placeholder="Brief description of what this permission grants"
                  value={form.description}
                  onChange={(e) => handleChange("description", e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0f5dca] focus:border-transparent transition-colors resize-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* ── Classification ── */}
        <div className="border-b border-slate-200 p-6">
          <div className="grid grid-cols-3 gap-6">
            <div className="pr-4">
              <h2 className="text-lg font-semibold text-slate-900 mb-2">Classification</h2>
              <p className="text-sm text-slate-600">
                Associate this permission with a module group, a parent permission, and the application it belongs to.
              </p>
            </div>
            <div className="col-span-2 grid grid-cols-2 gap-6">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 block">Module Group</label>
                <input
                  type="text"
                  placeholder="e.g. PROPERTY"
                  value={form.module}
                  onChange={(e) => handleChange("module", e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0f5dca] focus:border-transparent transition-colors"
                />
                <p className="text-xs text-slate-400 mt-1">Logical grouping label (e.g. PROPERTY, REPORTS)</p>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 block">Sort Order</label>
                <input
                  type="number"
                  min={0}
                  placeholder="0"
                  value={form.sort_order}
                  onChange={(e) => handleChange("sort_order", e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0f5dca] focus:border-transparent transition-colors"
                />
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 block">Parent Permission</label>
                <select
                  value={form.parent_id}
                  onChange={(e) => handleChange("parent_id", e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0f5dca] focus:border-transparent transition-colors bg-white"
                >
                  <option value="">None (top-level)</option>
                  {parentOptions.map((p) => (
                    <option key={p.permission_id} value={p.permission_id}>
                      {p.permission_name} ({p.permission_code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 block">Application</label>
                <select
                  value={form.app_id}
                  onChange={(e) => handleChange("app_id", e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0f5dca] focus:border-transparent transition-colors bg-white"
                >
                  <option value="">None</option>
                  {appOptions.map((app) => (
                    <option key={app.id} value={app.id}>
                      {app.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* ── Settings ── */}
        <div className="border-b border-slate-200 p-6">
          <div className="grid grid-cols-3 gap-6">
            <div className="pr-4">
              <h2 className="text-lg font-semibold text-slate-900 mb-2">Settings</h2>
              <p className="text-sm text-slate-600">Set the active state for this permission.</p>
            </div>
            <div className="col-span-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 block">Status</label>
              <div className="flex gap-2 w-48">
                <button type="button" onClick={() => handleChange("is_active", true)}
                  className={cn("flex-1 px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                    form.is_active ? "bg-[#0f5dca] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200")}>
                  Active
                </button>
                <button type="button" onClick={() => handleChange("is_active", false)}
                  className={cn("flex-1 px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                    !form.is_active ? "bg-[#0f5dca] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200")}>
                  Inactive
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4">
          <button type="button" onClick={() => router.push(`${urlPrefix}/configuration/permissions`)} disabled={isSubmitting}
            className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50">
            Cancel
          </button>
          <button type="button" onClick={handleSubmit} disabled={isSubmitting}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0f5dca] rounded-lg hover:bg-[#0e4fa8] transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            {isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" />Creating...</> : "Create Permission"}
          </button>
        </div>
      </div>
    </div>
  );
}
