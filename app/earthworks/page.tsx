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
import { Tractor, Loader2, X, Filter, ChevronDown, Download, FileDown, Columns3 } from 'lucide-react';
import { useRcStore, type EarthworksCostRow } from '@/store/rc/rcStore';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const formatRM = (value: number | string | null | undefined) =>
  value != null && value !== ''
    ? `RM ${Number(value).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : '-';

const formatNumber = (value: number | string | null | undefined) =>
  value != null && value !== ''
    ? Number(value).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : '-';

interface SearchFilters {
  years: string[];
  states: string[];
  districts: string[];
  developmentTypes: string[];
  soilType: string;
  terrain: string;
}

const initialFilters: SearchFilters = {
  years: [],
  states: [],
  districts: [],
  developmentTypes: [],
  soilType: '',
  terrain: '',
};

// Reusable Truncated Cell with Tooltip
const TruncatedCell = ({
  value,
  maxWidth = 'max-w-[120px]',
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

export default function EarthworksPage() {
  const {
    earthworksCosts,
    earthworksCostLoading,
    earthworksCostError,
    fetchEarthworksCosts,
  } = useRcStore();

  const [searchFilters, setSearchFilters] = useState<SearchFilters>(initialFilters);
  const [currentPage, setCurrentPage] = useState(1);
  const [currentLimit, setCurrentLimit] = useState(50);
  const [exportingWorkbook, setExportingWorkbook] = useState(false);

  // Popover states
  const [yearPopoverOpen, setYearPopoverOpen] = useState(false);
  const [statePopoverOpen, setStatePopoverOpen] = useState(false);
  const [districtPopoverOpen, setDistrictPopoverOpen] = useState(false);
  const [developmentTypePopoverOpen, setDevelopmentTypePopoverOpen] = useState(false);

  // Fetch all data once on mount
  useEffect(() => {
    fetchEarthworksCosts(1, 10000);
  }, [fetchEarthworksCosts]);

  // Extract unique values for filter dropdowns
  const filterOptions = useMemo(() => {
    if (!earthworksCosts || earthworksCosts.length === 0) {
      return {
        years: [],
        states: [],
        developmentTypes: [],
      };
    }

    const getUniqueNumbers = (selector: (row: EarthworksCostRow) => number) =>
      earthworksCosts
        .map(selector)
        .filter((value, index, self) => self.indexOf(value) === index)
        .sort((a, b) => a - b);

    const getUniqueStrings = (
      selector: (row: EarthworksCostRow) => string | null
    ) =>
      earthworksCosts
        .map(selector)
        .filter((value): value is string => value != null && value !== '')
        .filter((value, index, self) => self.indexOf(value) === index)
        .sort((a, b) => a.localeCompare(b));

    return {
      years: getUniqueNumbers((row) => row.year),
      states: getUniqueStrings((row) => row.state_name),
      developmentTypes: getUniqueStrings((row) => row.development_type),
    };
  }, [earthworksCosts]);

  // Get districts based on selected states
  const districtOptions = useMemo(() => {
    if (!earthworksCosts || earthworksCosts.length === 0) {
      return [];
    }

    // If no states selected, show all districts
    // If states selected, show districts from those states only
    const filteredCosts = searchFilters.states.length > 0
      ? earthworksCosts.filter((row) => searchFilters.states.includes(row.state_name))
      : earthworksCosts;

    const districts = filteredCosts
      .map((row) => row.district_name)
      .filter((value): value is string => value != null && value !== '')
      .filter((value, index, self) => self.indexOf(value) === index)
      .sort((a: string, b: string) => a.localeCompare(b));

    return districts;
  }, [earthworksCosts, searchFilters.states]);

  // Filter data on the frontend
  const filteredData = useMemo(() => {
    if (!earthworksCosts || earthworksCosts.length === 0) return [];

    return earthworksCosts.filter((row) => {
      if (searchFilters.years.length > 0 && !searchFilters.years.includes(String(row.year))) {
        return false;
      }
      if (searchFilters.states.length > 0 && !searchFilters.states.includes(row.state_name)) {
        return false;
      }
      if (searchFilters.districts.length > 0 && !searchFilters.districts.includes(row.district_name)) {
        return false;
      }
      if (searchFilters.developmentTypes.length > 0 && !searchFilters.developmentTypes.includes(row.development_type || '')) {
        return false;
      }
      if (searchFilters.soilType) {
        if (!row.soil_type || !row.soil_type.toLowerCase().includes(searchFilters.soilType.toLowerCase())) {
          return false;
        }
      }
      if (searchFilters.terrain) {
        if (!row.terrain_type || !row.terrain_type.toLowerCase().includes(searchFilters.terrain.toLowerCase())) {
          return false;
        }
      }
      return true;
    });
  }, [earthworksCosts, searchFilters]);

  // Paginate filtered data
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * currentLimit;
    const endIndex = startIndex + currentLimit;
    return filteredData.slice(startIndex, endIndex);
  }, [filteredData, currentPage, currentLimit]);

  // Calculate pagination info
  const pagination = useMemo(() => {
    const totalItems = filteredData.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / currentLimit));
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
        const validDistricts = earthworksCosts
          .filter((row) => (value as string[]).length === 0 || (value as string[]).includes(row.state_name))
          .map((row) => row.district_name);
        newFilters.districts = prev.districts.filter((d) => validDistricts.includes(d));
      }
      return newFilters;
    });
    setCurrentPage(1);
  };

  const handleToggle = (key: 'years' | 'states' | 'districts' | 'developmentTypes', value: string) => {
    setSearchFilters((prev) => {
      const currentValues = prev[key];
      const newValues = currentValues.includes(value)
        ? currentValues.filter((v) => v !== value)
        : [...currentValues, value];

      const newFilters = { ...prev, [key]: newValues };

      // Reset districts when states change
      if (key === 'states') {
        const validDistricts = earthworksCosts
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
    searchFilters.developmentTypes.length > 0 ||
    searchFilters.soilType !== '' ||
    searchFilters.terrain !== '';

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
          disabled={filteredData.length === 0 || exportingWorkbook || earthworksCostLoading}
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
          {filteredData.length === 0
            ? '0 items'
            : `${(currentPage - 1) * currentLimit + 1}–${Math.min(currentPage * currentLimit, filteredData.length)} of ${filteredData.length}`}
        </span>
        <select
          value={currentLimit}
          onChange={(e) => handleLimitChange(Number(e.target.value))}
          className="px-3 py-1 text-xs font-medium border border-slate-200 rounded text-slate-600 bg-white hover:bg-slate-50 transition-colors"
        >
          {[5, 10, 15, 20, 50].map((n) => (
            <option key={n} value={n}>{n} per page</option>
          ))}
        </select>
        <div className="flex items-center gap-2">
          <button
            onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 text-xs font-medium border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Previous
          </button>
          <div className="flex items-center gap-1">
            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={cn(
                  'px-2 py-1 text-xs font-medium border rounded transition-colors',
                  currentPage === page
                    ? 'bg-[#0f5dca] text-white border-[#0f5dca]'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                )}
              >
                {page}
              </button>
            ))}
          </div>
          <button
            onClick={() => handlePageChange(Math.min(pagination.totalPages, currentPage + 1))}
            disabled={currentPage === pagination.totalPages}
            className="px-3 py-1 text-xs font-medium border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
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
        'Earthworks Cost (RM)': row.earthworks_cost_rm ?? '-',
        'Land Area (Ha)': row.land_area_ha ?? '-',
        'Land Area (ft²)': row.land_area_sqft ?? '-',
        'No. of Units': row.num_units ?? '-',
        'RM/Ha': row.analysis_rm_per_ha ?? '-',
        'RM/ft²': row.analysis_rm_per_sqft ?? '-',
        'RM/Unit': row.analysis_rm_per_unit ?? '-',
        'Development Type': row.development_type ?? '-',
        'Soil Type': row.soil_type ?? '-',
        Terrain: row.terrain_type ?? '-',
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
      link.download = `earthworks_report_${new Date().toISOString().slice(0, 10)}.csv`;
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
          <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900">
            <Tractor className="h-6 w-6 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Site Preparation & Earthworks</h1>
            <p className="text-sm text-muted-foreground">
              Table 2: Site Preparation and Earthworks Cost Analysis
            </p>
          </div>
        </div>
        <div className="flex items-center">
          <Button
            variant="outline"
            onClick={handleExport}
            disabled={filteredData.length === 0 || exportingWorkbook || earthworksCostLoading}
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

            {/* Development Type - Multi-select */}
            <MultiSelectPopover
              label="Development Type"
              options={filterOptions.developmentTypes}
              selectedValues={searchFilters.developmentTypes}
              onToggle={(value) => handleToggle('developmentTypes', value)}
              onClear={() => handleFilterChange('developmentTypes', [])}
              open={developmentTypePopoverOpen}
              onOpenChange={setDevelopmentTypePopoverOpen}
              placeholder="All Development Types"
            />

            {/* Soil Type - Text search */}
            <div className="space-y-2">
              <Label htmlFor="soilType">Soil Type</Label>
              <Input
                id="soilType"
                placeholder="Search soil type..."
                value={searchFilters.soilType}
                onChange={(e) => handleFilterChange('soilType', e.target.value)}
                className="h-10"
              />
            </div>

            {/* Terrain - Text search */}
            <div className="space-y-2">
              <Label htmlFor="terrain">Terrain</Label>
              <Input
                id="terrain"
                placeholder="Search terrain..."
                value={searchFilters.terrain}
                onChange={(e) => handleFilterChange('terrain', e.target.value)}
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
              {searchFilters.developmentTypes.map((type) => (
                <Badge key={`type-${type}`} variant="secondary" className="flex items-center gap-1">
                  {type}
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={() => handleToggle('developmentTypes', type)}
                  />
                </Badge>
              ))}
              {searchFilters.soilType && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  Soil: {searchFilters.soilType}
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={() => handleFilterChange('soilType', '')}
                  />
                </Badge>
              )}
              {searchFilters.terrain && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  Terrain: {searchFilters.terrain}
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={() => handleFilterChange('terrain', '')}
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
            <CardTitle className="text-lg">Earthworks Cost Data</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {earthworksCostLoading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              {renderPermissionStylePager('header')}

              {/* Table column headers + inline filters (permissions-style, adapted to earthworks) */}
              {/* <div className="flex items-center px-6 py-3 bg-slate-50 border-t border-slate-200 border-b border-slate-200 gap-3">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 w-8">#</span>

                <div className="w-20 flex-shrink-0">
                  <input
                    type="text"
                    placeholder="Year"
                    value={searchFilters.years[0] ?? ''}
                    onChange={(e) =>
                      handleFilterChange(
                        'years',
                        e.target.value ? [e.target.value] : []
                      )
                    }
                    className="w-full px-2 py-1 text-xs border border-slate-300 rounded placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0f5dca] focus:border-transparent"
                  />
                </div>

                <div className="w-28 flex-shrink-0">
                  <input
                    type="text"
                    placeholder="State"
                    value={searchFilters.states[0] ?? ''}
                    onChange={(e) =>
                      handleFilterChange(
                        'states',
                        e.target.value ? [e.target.value] : []
                      )
                    }
                    className="w-full px-2 py-1 text-xs border border-slate-300 rounded placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0f5dca] focus:border-transparent"
                  />
                </div>

                <div className="w-28 flex-shrink-0">
                  <input
                    type="text"
                    placeholder="District"
                    value={searchFilters.districts[0] ?? ''}
                    onChange={(e) =>
                      handleFilterChange(
                        'districts',
                        e.target.value ? [e.target.value] : []
                      )
                    }
                    className="w-full px-2 py-1 text-xs border border-slate-300 rounded placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0f5dca] focus:border-transparent"
                  />
                </div>

                <span className="w-24 text-[11px] font-semibold uppercase tracking-wider text-slate-500 text-right">Cost</span>
                <span className="w-20 text-[11px] font-semibold uppercase tracking-wider text-slate-500 text-right">Area (Ha)</span>
                <span className="w-24 text-[11px] font-semibold uppercase tracking-wider text-slate-500 text-right">Area (ft²)</span>
                <span className="w-20 text-[11px] font-semibold uppercase tracking-wider text-slate-500 text-right">Units</span>
                <span className="w-20 text-[11px] font-semibold uppercase tracking-wider text-slate-500 text-right">RM/Ha</span>
                <span className="w-20 text-[11px] font-semibold uppercase tracking-wider text-slate-500 text-right">RM/ft²</span>
                <span className="w-20 text-[11px] font-semibold uppercase tracking-wider text-slate-500 text-right">RM/Unit</span>

                <div className="w-32 flex-shrink-0">
                  <input
                    type="text"
                    placeholder="Development"
                    value={searchFilters.developmentTypes[0] ?? ''}
                    onChange={(e) =>
                      handleFilterChange(
                        'developmentTypes',
                        e.target.value ? [e.target.value] : []
                      )
                    }
                    className="w-full px-2 py-1 text-xs border border-slate-300 rounded placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0f5dca] focus:border-transparent"
                  />
                </div>

                <div className="w-28 flex-shrink-0">
                  <input
                    type="text"
                    placeholder="Soil"
                    value={searchFilters.soilType}
                    onChange={(e) => handleFilterChange('soilType', e.target.value)}
                    className="w-full px-2 py-1 text-xs border border-slate-300 rounded placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0f5dca] focus:border-transparent"
                  />
                </div>

                <div className="w-24 flex-shrink-0">
                  <input
                    type="text"
                    placeholder="Terrain"
                    value={searchFilters.terrain}
                    onChange={(e) => handleFilterChange('terrain', e.target.value)}
                    className="w-full px-2 py-1 text-xs border border-slate-300 rounded placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0f5dca] focus:border-transparent"
                  />
                </div>

                <span className="w-24 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Remarks</span>
              </div> */}

              {earthworksCostError ? (
                <div className="text-center py-12 text-red-500">
                  {earthworksCostError}
                </div>
              ) : paginatedData.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  {hasActiveFilters
                    ? 'No data found matching the filters'
                    : 'No data found'}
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
                        <TableHead className="text-right">Earthworks Cost</TableHead>
                        <TableHead className="text-right">Land Area (Ha)</TableHead>
                        <TableHead className="text-right">Land Area (ft²)</TableHead>
                        <TableHead className="text-right">No. of Units</TableHead>
                        <TableHead className="text-right">RM/Ha</TableHead>
                        <TableHead className="text-right">RM/ft²</TableHead>
                        <TableHead className="text-right">RM/Unit</TableHead>
                        <TableHead className="min-w-[150px]">Development Type</TableHead>
                        <TableHead className="min-w-[140px]">Soil Type</TableHead>
                        <TableHead className="min-w-[130px]">Terrain</TableHead>
                        <TableHead className="min-w-[200px]">Remarks</TableHead>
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
                          <TableCell className="text-right font-medium">
                            {formatRM(row.earthworks_cost_rm)}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatNumber(row.land_area_ha)}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatNumber(row.land_area_sqft)}
                          </TableCell>
                          <TableCell className="text-right">
                            {row.num_units?.toLocaleString() || '-'}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatNumber(row.analysis_rm_per_ha)}
                          </TableCell>
                          <TableCell className="text-right text-amber-600 font-medium">
                            {formatNumber(row.analysis_rm_per_sqft)}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatNumber(row.analysis_rm_per_unit)}
                          </TableCell>
                          <TableCell>
                            {row.development_type ? (
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Badge variant="secondary" className="cursor-default max-w-[140px] truncate block">
                                      {row.development_type}
                                    </Badge>
                                  </TooltipTrigger>
                                  <TooltipContent side="top" className="max-w-[300px]">
                                    <p className="break-words">{row.development_type}</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            ) : (
                              '-'
                            )}
                          </TableCell>
                          <TableCell>
                            <TruncatedCell value={row.soil_type} maxWidth="max-w-[140px]" />
                          </TableCell>
                          <TableCell>
                            <TruncatedCell value={row.terrain_type} maxWidth="max-w-[130px]" />
                          </TableCell>
                          <TableCell>
                            <TruncatedCell value={row.remarks} maxWidth="max-w-[200px]" />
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
