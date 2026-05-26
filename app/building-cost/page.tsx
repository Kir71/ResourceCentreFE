'use client';

import { useEffect, useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Building2, Loader2, X, Filter, ChevronDown, Download, FileDown, Columns3 } from 'lucide-react';
import { useRcStore, type BuildingCostRow } from '@/store/rc/rcStore';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const formatRM = (value: number | string | null | undefined) =>
  value != null && value !== ''
    ? `RM ${Number(value).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : '-';

const formatNumber = (value: number | string | null | undefined) =>
  value != null && value !== ''
    ? Number(value).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : '-';

const formatPercentage = (value: number | null | undefined) =>
  value != null ? `${(value * 100).toFixed(1)}%` : '-';

interface SearchFilters {
  years: string[];
  states: string[];
  districts: string[];
  buildingTypes: string[];
  roof: string;
  ceiling: string;
  wall: string;
  flooring: string;
}

const initialFilters: SearchFilters = {
  years: [],
  states: [],
  districts: [],
  buildingTypes: [],
  roof: '',
  ceiling: '',
  wall: '',
  flooring: '',
};

// Reusable Truncated Cell with Tooltip
const TruncatedCell = ({ 
  value, 
  maxWidth = 'max-w-[120px]' 
}: { 
  value: string | null | undefined; 
  maxWidth?: string;
}) => {
  if (!value) return <span>-</span>;
  
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span className={`${maxWidth} truncate block cursor-default`}>
            {value}
          </span>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-[300px]">
          <p className="break-words">{value}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default function BuildingCostPage() {
  const {
    buildingCosts,
    buildingCostLoading,
    buildingCostError,
    fetchBuildingCosts,
  } = useRcStore();

  const [searchFilters, setSearchFilters] = useState<SearchFilters>(initialFilters);
  const [currentPage, setCurrentPage] = useState(1);
  const [currentLimit, setCurrentLimit] = useState(50);
  const [exportingWorkbook, setExportingWorkbook] = useState(false);
  
  // Popover states
  const [yearPopoverOpen, setYearPopoverOpen] = useState(false);
  const [statePopoverOpen, setStatePopoverOpen] = useState(false);
  const [districtPopoverOpen, setDistrictPopoverOpen] = useState(false);
  const [buildingTypePopoverOpen, setBuildingTypePopoverOpen] = useState(false);

  // Fetch all data once on mount
  useEffect(() => {
    fetchBuildingCosts(1, 10000);
  }, [fetchBuildingCosts]);

  // Extract unique values for filter dropdowns
  const filterOptions = useMemo(() => {
    if (!buildingCosts || buildingCosts.length === 0) {
      return {
        years: [],
        states: [],
        buildingTypes: [],
      };
    }

    const getUniqueNumbers = (selector: (row: BuildingCostRow) => number) =>
      buildingCosts
        .map(selector)
        .filter((value, index, self) => self.indexOf(value) === index)
        .sort((a, b) => a - b);

    const getUniqueStrings = (
      selector: (row: BuildingCostRow) => string | null
    ) =>
      buildingCosts
        .map(selector)
        .filter((value): value is string => value != null && value !== '')
        .filter((value, index, self) => self.indexOf(value) === index)
        .sort((a, b) => a.localeCompare(b));

    return {
      years: getUniqueNumbers((row) => row.year),
      states: getUniqueStrings((row) => row.state_name),
      buildingTypes: getUniqueStrings((row) => row.building_type),
    };
  }, [buildingCosts]);

  // Get districts based on selected states
  const districtOptions = useMemo(() => {
    if (!buildingCosts || buildingCosts.length === 0) {
      return [];
    }

    // If no states selected, show all districts
    // If states selected, show districts from those states only
    const filteredCosts = searchFilters.states.length > 0
      ? buildingCosts.filter((row) => searchFilters.states.includes(row.state_name))
      : buildingCosts;

    const districts = filteredCosts
      .map((row) => row.district_name)
      .filter((value): value is string => value != null && value !== '')
      .filter((value, index, self) => self.indexOf(value) === index)
      .sort((a: string, b: string) => a.localeCompare(b));

    return districts;
  }, [buildingCosts, searchFilters.states]);

  // Filter data on the frontend
  const filteredData = useMemo(() => {
    if (!buildingCosts || buildingCosts.length === 0) return [];

    return buildingCosts.filter((row) => {
      if (searchFilters.years.length > 0 && !searchFilters.years.includes(String(row.year))) {
        return false;
      }
      if (searchFilters.states.length > 0 && !searchFilters.states.includes(row.state_name)) {
        return false;
      }
      if (searchFilters.districts.length > 0 && !searchFilters.districts.includes(row.district_name)) {
        return false;
      }
      if (searchFilters.buildingTypes.length > 0 && !searchFilters.buildingTypes.includes(row.building_type)) {
        return false;
      }
      if (searchFilters.roof) {
        if (!row.roof_type || !row.roof_type.toLowerCase().includes(searchFilters.roof.toLowerCase())) {
          return false;
        }
      }
      if (searchFilters.ceiling) {
        if (!row.ceiling_type || !row.ceiling_type.toLowerCase().includes(searchFilters.ceiling.toLowerCase())) {
          return false;
        }
      }
      if (searchFilters.wall) {
        if (!row.wall_type || !row.wall_type.toLowerCase().includes(searchFilters.wall.toLowerCase())) {
          return false;
        }
      }
      if (searchFilters.flooring) {
        if (!row.flooring_type || !row.flooring_type.toLowerCase().includes(searchFilters.flooring.toLowerCase())) {
          return false;
        }
      }
      return true;
    });
  }, [buildingCosts, searchFilters]);

  // Paginate filtered data
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * currentLimit;
    const endIndex = startIndex + currentLimit;
    return filteredData.slice(startIndex, endIndex);
  }, [filteredData, currentPage, currentLimit]);

  // Calculate pagination info
  const pagination = useMemo(() => {
    const totalItems = filteredData.length;
    const totalPages = Math.ceil(totalItems / currentLimit);
    return {
      page: currentPage,
      limit: currentLimit,
      total: totalItems,
      totalPages,
    };
  }, [filteredData.length, currentPage, currentLimit]);

  const handleFilterChange = (key: keyof SearchFilters, value: string | string[]) => {
    setSearchFilters((prev) => {
      const newFilters = { ...prev, [key]: value };
      // Reset districts when states change
      if (key === 'states') {
        // Remove any selected districts that are no longer valid
        const validDistricts = buildingCosts
          .filter((row) => (value as string[]).length === 0 || (value as string[]).includes(row.state_name))
          .map((row) => row.district_name);
        newFilters.districts = prev.districts.filter((d) => validDistricts.includes(d));
      }
      return newFilters;
    });
    setCurrentPage(1);
  };

  const handleToggle = (key: 'years' | 'states' | 'districts' | 'buildingTypes', value: string) => {
    setSearchFilters((prev) => {
      const currentValues = prev[key];
      const newValues = currentValues.includes(value)
        ? currentValues.filter((v) => v !== value)
        : [...currentValues, value];
      
      const newFilters = { ...prev, [key]: newValues };
      
      // Reset districts when states change
      if (key === 'states') {
        const validDistricts = buildingCosts
          .filter((row) => newValues.length === 0 || newValues.includes(row.state_name))
          .map((row) => row.district_name);
        newFilters.districts = prev.districts.filter((d) => validDistricts.includes(d));
      }
      
      return newFilters;
    });
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setSearchFilters(initialFilters);
    setCurrentPage(1);
  };

  const hasActiveFilters =
    searchFilters.years.length > 0 ||
    searchFilters.states.length > 0 ||
    searchFilters.districts.length > 0 ||
    searchFilters.buildingTypes.length > 0 ||
    searchFilters.roof !== '' ||
    searchFilters.ceiling !== '' ||
    searchFilters.wall !== '' ||
    searchFilters.flooring !== '';

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleLimitChange = (limit: number) => {
    setCurrentLimit(limit);
    setCurrentPage(1);
  };

  const renderPermissionStylePager = (position: 'header' | 'footer' = 'header') => (
    <div className="flex items-center justify-between border-t border-slate-200 px-6 py-3">
      {position === 'header' ? (
        <button
          onClick={handleExport}
          disabled={filteredData.length === 0 || exportingWorkbook || buildingCostLoading}
          className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="Export CSV"
        >
          <FileDown className="h-4 w-4" />
        </button>
      ) : (
        <div />
      )}
      <div className="flex items-center gap-4">
        <span className="text-xs text-slate-600 font-medium">
          {filteredData.length === 0 ? '0 items' : `${(currentPage - 1) * currentLimit + 1}–${Math.min(currentPage * currentLimit, filteredData.length)} of ${filteredData.length}`}
        </span>
        <select
          value={currentLimit}
          onChange={(e) => handleLimitChange(Number(e.target.value))}
          className="px-3 py-1 text-xs font-medium border border-slate-200 rounded text-slate-600 bg-white hover:bg-slate-50 transition-colors"
        >
          {[5, 10, 15, 20, 50].map((n) => <option key={n} value={n}>{n} per page</option>)}
        </select>
        <div className="flex items-center gap-2">
          <button onClick={() => handlePageChange(Math.max(1, currentPage - 1))} disabled={currentPage === 1}
            className="px-3 py-1 text-xs font-medium border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
            Previous
          </button>
          <div className="flex items-center gap-1">
            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((page) => (
              <button key={page} onClick={() => handlePageChange(page)}
                className={cn("px-2 py-1 text-xs font-medium border rounded transition-colors",
                  currentPage === page ? "bg-[#0f5dca] text-white border-[#0f5dca]" : "border-slate-200 text-slate-600 hover:bg-slate-50")}>
                {page}
              </button>
            ))}
          </div>
          <button onClick={() => handlePageChange(Math.min(pagination.totalPages, currentPage + 1))} disabled={currentPage === pagination.totalPages}
            className="px-3 py-1 text-xs font-medium border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
            Next
          </button>
        </div>
        {position === 'header' && (
          <button
            type="button"
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors"
            title="Column settings"
          >
            <Columns3 className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );

  const handleExport = async () => {
    if (!filteredData || filteredData.length === 0) {
      toast.error('No data available to export');
      return;
    }

    setExportingWorkbook(true);
    try {
      const rows = filteredData.map((row, index) => ({
        No: index + 1,
        Year: row.year ?? '-',
        State: row.state_name ?? '-',
        District: row.district_name ?? '-',
        'Building Cost (RM)': row.building_cost_rm ?? '-',
        'Floor Area (m²)': row.floor_area_sqm ?? '-',
        'Floor Area (ft²)': row.floor_area_sqft ?? '-',
        Category: row.category ?? '-',
        'RM/m²': row.analysis_rm_per_sqm ?? '-',
        'RM/ft²': row.analysis_rm_per_sqft ?? '-',
        'M&E Cost (RM)': row.me_cost_rm ?? '-',
        'M&E Percentage': row.me_percentage ?? '-',
        'Building Type': row.building_type ?? '-',
        'Roof Type': row.roof_type ?? '-',
        'Ceiling Type': row.ceiling_type ?? '-',
        'Wall Type': row.wall_type ?? '-',
        'Flooring Type': row.flooring_type ?? '-',
        'Includes Professional Fee': row.includes_professional_fee ? 'Yes' : 'No',
        'Includes Project Mgmt Fee': row.includes_project_mgmt_fee ? 'Yes' : 'No',
        'Includes Piling Works': row.includes_piling_works ? 'Yes' : 'No',
        'Includes Contractor Profit': row.includes_contractor_profit ? 'Yes' : 'No',
        Remarks: row.remarks ?? '-',
      }));

      const headers = Object.keys(rows[0]);
      const csv = [
        headers.join(','),
        ...rows.map((entry) =>
          headers
            .map((header) => {
              const value = entry[header as keyof typeof entry];
              const text = String(value ?? '');
              if (text.includes(',') || text.includes('"') || text.includes('\n')) {
                return `"${text.replace(/"/g, '""')}"`;
              }
              return text;
            })
            .join(',')
        ),
      ].join('\n');

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `building_cost_report_${new Date().toISOString().slice(0, 10)}.csv`;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success('Report exported successfully');
    } catch (exportError) {
      toast.error(
        exportError instanceof Error ? exportError.message : 'Failed to export report'
      );
    } finally {
      setExportingWorkbook(false);
    }
  };

  // Reusable Multi-Select Popover Component
  const MultiSelectPopover = ({
    label,
    options,
    selectedValues,
    onToggle,
    onClear,
    open,
    onOpenChange,
    disabled = false,
    placeholder,
    emptyMessage,
  }: {
    label: string;
    options: (string | number)[];
    selectedValues: string[];
    onToggle: (value: string) => void;
    onClear: () => void;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    disabled?: boolean;
    placeholder: string;
    emptyMessage?: string;
  }) => (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Popover open={open} onOpenChange={onOpenChange}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            className={`h-10 w-full justify-between font-normal ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            disabled={disabled}
          >
            <span className="truncate">
              {selectedValues.length === 0
                ? placeholder
                : selectedValues.length === 1
                  ? selectedValues[0]
                  : `${selectedValues.length} selected`}
            </span>
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[250px] p-0" align="start">
          <div className="p-2 border-b">
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start"
              onClick={onClear}
            >
              Clear selection
            </Button>
          </div>
          <div className="max-h-[300px] overflow-y-auto p-2">
            {options.length === 0 ? (
              <div className="text-sm text-muted-foreground p-2 text-center">
                {emptyMessage || 'No options available'}
              </div>
            ) : (
              options.map((option) => (
                <div
                  key={String(option)}
                  className="flex items-center space-x-2 p-2 hover:bg-muted rounded cursor-pointer"
                  onClick={() => onToggle(String(option))}
                >
                  <Checkbox
                    checked={selectedValues.includes(String(option))}
                    onCheckedChange={() => onToggle(String(option))}
                  />
                  <span className="text-sm flex-1">{String(option)}</span>
                </div>
              ))
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );

  return (
    <div className="p-4 max-w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900">
            <Building2 className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Building Cost</h1>
            <p className="text-sm text-muted-foreground">
              Table 1: Building Cost Analysis
            </p>
          </div>
        </div>
        <div className="flex items-center">
          <Button
            variant="outline"
            onClick={handleExport}
            disabled={filteredData.length === 0 || exportingWorkbook || buildingCostLoading}
          >
            <Download className="mr-2 h-4 w-4" />
            {exportingWorkbook ? 'Exporting...' : 'Export Excel'}
          </Button>
        </div>
      </div>

      {/* Search Area */}
      <Card className="mb-6 border border-slate-200 bg-white shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Search Filters
            </CardTitle>
            {hasActiveFilters && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleClearFilters}
                className="flex items-center gap-1"
              >
                <X className="h-4 w-4" />
                Clear All
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {/* Year - Multi-select */}
            <MultiSelectPopover
              label="Year"
              options={filterOptions.years}
              selectedValues={searchFilters.years}
              onToggle={(value) => handleToggle('years', value)}
              onClear={() => handleFilterChange('years', [])}
              open={yearPopoverOpen}
              onOpenChange={setYearPopoverOpen}
              placeholder="All Years"
            />

            {/* State - Multi-select */}
            <MultiSelectPopover
              label="State"
              options={filterOptions.states}
              selectedValues={searchFilters.states}
              onToggle={(value) => handleToggle('states', value)}
              onClear={() => handleFilterChange('states', [])}
              open={statePopoverOpen}
              onOpenChange={setStatePopoverOpen}
              placeholder="All States"
            />

            {/* District - Multi-select */}
            <MultiSelectPopover
              label="District"
              options={districtOptions}
              selectedValues={searchFilters.districts}
              onToggle={(value) => handleToggle('districts', value)}
              onClear={() => handleFilterChange('districts', [])}
              open={districtPopoverOpen}
              onOpenChange={setDistrictPopoverOpen}
              placeholder="All Districts"
              emptyMessage={searchFilters.states.length === 0 ? 'Select a state first or showing all' : 'No districts found'}
            />

            {/* Building Type - Multi-select */}
            <MultiSelectPopover
              label="Building Type"
              options={filterOptions.buildingTypes}
              selectedValues={searchFilters.buildingTypes}
              onToggle={(value) => handleToggle('buildingTypes', value)}
              onClear={() => handleFilterChange('buildingTypes', [])}
              open={buildingTypePopoverOpen}
              onOpenChange={setBuildingTypePopoverOpen}
              placeholder="All Building Types"
            />

            {/* Roof - Text search */}
            <div className="space-y-2">
              <Label htmlFor="roof">Roof Type</Label>
              <Input
                id="roof"
                placeholder="Search roof type..."
                value={searchFilters.roof}
                onChange={(e) => handleFilterChange('roof', e.target.value)}
                className="h-10"
              />
            </div>

            {/* Ceiling - Text search */}
            <div className="space-y-2">
              <Label htmlFor="ceiling">Ceiling Type</Label>
              <Input
                id="ceiling"
                placeholder="Search ceiling type..."
                value={searchFilters.ceiling}
                onChange={(e) => handleFilterChange('ceiling', e.target.value)}
                className="h-10"
              />
            </div>

            {/* Wall - Text search */}
            <div className="space-y-2">
              <Label htmlFor="wall">Wall Type</Label>
              <Input
                id="wall"
                placeholder="Search wall type..."
                value={searchFilters.wall}
                onChange={(e) => handleFilterChange('wall', e.target.value)}
                className="h-10"
              />
            </div>

            {/* Flooring - Text search */}
            <div className="space-y-2">
              <Label htmlFor="flooring">Flooring Type</Label>
              <Input
                id="flooring"
                placeholder="Search flooring type..."
                value={searchFilters.flooring}
                onChange={(e) => handleFilterChange('flooring', e.target.value)}
                className="h-10"
              />
            </div>
          </div>

          {/* Active Filters Display */}
          {hasActiveFilters && (
            <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t">
              <span className="text-sm text-muted-foreground">Active filters:</span>
              {searchFilters.years.map((year) => (
                <Badge key={`year-${year}`} variant="secondary" className="flex items-center gap-1">
                  Year: {year}
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={() => handleToggle('years', year)}
                  />
                </Badge>
              ))}
              {searchFilters.states.map((state) => (
                <Badge key={`state-${state}`} variant="secondary" className="flex items-center gap-1">
                  State: {state}
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={() => handleToggle('states', state)}
                  />
                </Badge>
              ))}
              {searchFilters.districts.map((district) => (
                <Badge key={`district-${district}`} variant="secondary" className="flex items-center gap-1">
                  District: {district}
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={() => handleToggle('districts', district)}
                  />
                </Badge>
              ))}
              {searchFilters.buildingTypes.map((type) => (
                <Badge key={`type-${type}`} variant="secondary" className="flex items-center gap-1">
                  {type}
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={() => handleToggle('buildingTypes', type)}
                  />
                </Badge>
              ))}
              {searchFilters.roof && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  Roof: {searchFilters.roof}
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={() => handleFilterChange('roof', '')}
                  />
                </Badge>
              )}
              {searchFilters.ceiling && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  Ceiling: {searchFilters.ceiling}
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={() => handleFilterChange('ceiling', '')}
                  />
                </Badge>
              )}
              {searchFilters.wall && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  Wall: {searchFilters.wall}
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={() => handleFilterChange('wall', '')}
                  />
                </Badge>
              )}
              {searchFilters.flooring && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  Flooring: {searchFilters.flooring}
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={() => handleFilterChange('flooring', '')}
                  />
                </Badge>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Building Cost Data</CardTitle>
            {!buildingCostLoading && (
              <span className="text-sm text-muted-foreground">
                Showing {paginatedData.length} of {filteredData.length} records
                {hasActiveFilters && (
                  <span className="ml-1">(filtered from {buildingCosts.length} total)</span>
                )}
              </span>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {buildingCostLoading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              {renderPermissionStylePager('header')}


              {buildingCostError ? (
                <div className="text-center py-12 text-red-500">{buildingCostError}</div>
              ) : paginatedData.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  {hasActiveFilters ? 'No data found matching the filters' : 'No data found'}
                </div>
              ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="text-center w-[50px]">No.</TableHead>
                      <TableHead className="min-w-[80px]">Year</TableHead>
                      <TableHead className="min-w-[120px]">State</TableHead>
                      <TableHead className="min-w-[120px]">District</TableHead>
                      <TableHead className="min-w-[180px]">Building Type</TableHead>
                      <TableHead className="text-right">Floor Area (m²)</TableHead>
                      <TableHead className="text-right">Floor Area (ft²)</TableHead>
                      <TableHead className="text-right">Building Cost</TableHead>
                      <TableHead className="text-right">RM/m²</TableHead>
                      <TableHead className="text-right">RM/ft²</TableHead>
                      <TableHead className="text-right">M&E Cost</TableHead>
                      <TableHead className="text-center">M&E %</TableHead>
                      <TableHead className="min-w-[120px]">Roof</TableHead>
                      <TableHead className="min-w-[120px]">Ceiling</TableHead>
                      <TableHead className="min-w-[120px]">Wall</TableHead>
                      <TableHead className="min-w-[120px]">Flooring</TableHead>
                      <TableHead className="min-w-[150px]">Remarks</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedData.map((row, index) => (
                      <TableRow key={row.id} className="hover:bg-muted/30">
                        <TableCell className="text-center font-medium">
                          {(currentPage - 1) * currentLimit + index + 1}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{row.year}</Badge>
                        </TableCell>
                        <TableCell className="font-medium">
                          {row.state_name}
                        </TableCell>
                        <TableCell>{row.district_name}</TableCell>
                        <TableCell>
                          <div className="max-w-[200px]">
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <p className="font-medium truncate cursor-default">
                                    {row.building_type}
                                  </p>
                                </TooltipTrigger>
                                <TooltipContent side="top" className="max-w-[300px]">
                                  <p className="break-words">{row.building_type}</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                            {row.category && (
                              <Badge variant="secondary" className="text-xs mt-1">
                                {row.category}
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          {formatNumber(row.floor_area_sqm)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatNumber(row.floor_area_sqft)}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatRM(row.building_cost_rm)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatNumber(row.analysis_rm_per_sqm)}
                        </TableCell>
                        <TableCell className="text-right text-blue-600 font-medium">
                          {formatNumber(row.analysis_rm_per_sqft)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatRM(row.me_cost_rm)}
                        </TableCell>
                        <TableCell className="text-center">
                          {formatPercentage(row.me_percentage)}
                        </TableCell>
                        <TableCell>
                          <TruncatedCell value={row.roof_type} />
                        </TableCell>
                        <TableCell>
                          <TruncatedCell value={row.ceiling_type} />
                        </TableCell>
                        <TableCell>
                          <TruncatedCell value={row.wall_type} />
                        </TableCell>
                        <TableCell>
                          <TruncatedCell value={row.flooring_type} />
                        </TableCell>
                        <TableCell>
                          <TruncatedCell value={row.remarks} maxWidth="max-w-[150px]" />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              )}

              {renderPermissionStylePager('footer')}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
