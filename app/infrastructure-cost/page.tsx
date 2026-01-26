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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { TrafficCone, Loader2, Info, X } from 'lucide-react';
import { useRcStore } from '@/store/rc/rcStore';
import TablePagination from '@/components/rc/TablePagination';
import { Button } from '@/components/ui/button';

const formatRM = (value: number | string | null | undefined) =>
  value != null && value !== '' 
    ? `RM ${Number(value).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` 
    : '-';

const formatNumber = (value: number | string | null | undefined) =>
  value != null && value !== '' 
    ? Number(value).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) 
    : '-';

interface HeaderFilters {
  year: string;
  state: string;
  district: string;
  developmentType: string;
  soilType: string;
  terrain: string;
}

const initialFilters: HeaderFilters = {
  year: '',
  state: '',
  district: '',
  developmentType: '',
  soilType: '',
  terrain: '',
};

export default function InfrastructureCostPage() {
  const {
    infrastructureCosts,
    infrastructureCostLoading,
    infrastructureCostError,
    fetchInfrastructureCosts,
  } = useRcStore();

  const [headerFilters, setHeaderFilters] = useState<HeaderFilters>(initialFilters);
  const [currentPage, setCurrentPage] = useState(1);
  const [currentLimit, setCurrentLimit] = useState(50);

  // Fetch all data once on mount
  useEffect(() => {
    fetchInfrastructureCosts(1, 10000);
  }, [fetchInfrastructureCosts]);

  // Extract unique values for filter dropdowns
  const filterOptions = useMemo(() => {
    if (!infrastructureCosts || infrastructureCosts.length === 0) {
      return {
        years: [],
        states: [],
        developmentTypes: [],
        soilTypes: [],
        terrains: [],
      };
    }

    const getUniqueValues = (key: string) => {
      const values = infrastructureCosts
        .map((row: any) => row[key])
        .filter((value: any) => value != null && value !== '')
        .filter((value: any, index: number, self: any[]) => self.indexOf(value) === index)
        .sort((a: any, b: any) => {
          if (typeof a === 'number') return a - b;
          return String(a).localeCompare(String(b));
        });
      return values;
    };

    return {
      years: getUniqueValues('year'),
      states: getUniqueValues('state_name'),
      developmentTypes: getUniqueValues('development_type'),
      soilTypes: getUniqueValues('soil_type'),
      terrains: getUniqueValues('terrain_type'),
    };
  }, [infrastructureCosts]);

  // Get districts based on selected state
  const districtOptions = useMemo(() => {
    if (!infrastructureCosts || infrastructureCosts.length === 0 || !headerFilters.state) {
      return [];
    }

    const districts = infrastructureCosts
      .filter((row: any) => row.state_name === headerFilters.state)
      .map((row: any) => row.district_name)
      .filter((value: any) => value != null && value !== '')
      .filter((value: any, index: number, self: any[]) => self.indexOf(value) === index)
      .sort((a: string, b: string) => a.localeCompare(b));

    return districts;
  }, [infrastructureCosts, headerFilters.state]);

  // Filter data on the frontend
  const filteredData = useMemo(() => {
    if (!infrastructureCosts || infrastructureCosts.length === 0) return [];

    return infrastructureCosts.filter((row) => {
      if (headerFilters.year && row.year !== Number(headerFilters.year)) {
        return false;
      }
      if (headerFilters.state && row.state_name !== headerFilters.state) {
        return false;
      }
      if (headerFilters.district && row.district_name !== headerFilters.district) {
        return false;
      }
      if (headerFilters.developmentType && row.development_type !== headerFilters.developmentType) {
        return false;
      }
      if (headerFilters.soilType && row.soil_type !== headerFilters.soilType) {
        return false;
      }
      if (headerFilters.terrain && row.terrain_type !== headerFilters.terrain) {
        return false;
      }
      return true;
    });
  }, [infrastructureCosts, headerFilters]);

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

  const handleFilterChange = (key: keyof HeaderFilters, value: string) => {
    setHeaderFilters((prev) => {
      const newFilters = { ...prev, [key]: value };
      // Reset district when state changes
      if (key === 'state') {
        newFilters.district = '';
      }
      return newFilters;
    });
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setHeaderFilters(initialFilters);
    setCurrentPage(1);
  };

  const hasActiveFilters = Object.values(headerFilters).some((v) => v !== '');

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleLimitChange = (limit: number) => {
    setCurrentLimit(limit);
    setCurrentPage(1);
  };

  // Reusable filter select component for table headers
  const HeaderFilterSelect = ({
    value,
    onChange,
    options,
    placeholder,
    disabled = false,
  }: {
    value: string;
    onChange: (value: string) => void;
    options: (string | number)[];
    placeholder: string;
    disabled?: boolean;
  }) => (
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger className={`h-7 text-xs mt-1 w-full min-w-[80px] ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="__all__">All</SelectItem>
        {options.map((option) => (
          <SelectItem key={String(option)} value={String(option)}>
            {String(option)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  // Wrapper to handle "All" selection
  const handleSelectChange = (key: keyof HeaderFilters) => (value: string) => {
    handleFilterChange(key, value === '__all__' ? '' : value);
  };

  // Helper to render cost breakdown tooltip
  const CostBreakdownTooltip = ({ row }: { row: any }) => {
    const breakdownItems = [
      { label: 'Electricity', value: row.electricity_cost_rm },
      { label: 'Water', value: row.water_cost_rm },
      { label: 'Telecom', value: row.telecom_cost_rm },
      { label: 'JPS', value: row.jps_cost_rm },
      { label: 'Roads', value: row.roads_cost_rm },
      { label: 'IWK', value: row.iwk_cost_rm },
      { label: 'SPAN', value: row.span_cost_rm },
      { label: 'ISF', value: row.isf_cost_rm },
      { label: 'Premium (Conversion)', value: row.premium_conversion_rm },
      { label: 'Others', value: row.others_cost_rm },
    ].filter((item) => item.value != null && item.value > 0);

    if (breakdownItems.length === 0) return null;

    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Info className="h-4 w-4 text-muted-foreground cursor-help inline-block ml-1" />
          </TooltipTrigger>
          <TooltipContent className="max-w-xs">
            <div className="space-y-1">
              <p className="font-semibold mb-2">Cost Breakdown:</p>
              {breakdownItems.map((item, idx) => (
                <div key={idx} className="flex justify-between gap-4 text-sm">
                  <span>{item.label}:</span>
                  <span className="font-medium">{formatRM(item.value)}</span>
                </div>
              ))}
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  };

  return (
    <div className="p-4 max-w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900">
            <TrafficCone className="h-6 w-6 text-orange-600 dark:text-orange-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Infrastructure Cost</h1>
            <p className="text-sm text-muted-foreground">
              Table 3: Infrastructure Cost Analysis
            </p>
          </div>
        </div>
        {hasActiveFilters && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleClearFilters}
            className="flex items-center gap-1"
          >
            <X className="h-4 w-4" />
            Clear Filters
          </Button>
        )}
      </div>

      {/* Table */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Infrastructure Cost Data</CardTitle>
            {!infrastructureCostLoading && (
              <span className="text-sm text-muted-foreground">
                Showing {paginatedData.length} of {filteredData.length} records
                {hasActiveFilters && (
                  <span className="ml-1">(filtered from {infrastructureCosts.length} total)</span>
                )}
              </span>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {infrastructureCostLoading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : infrastructureCostError ? (
            <div className="text-center py-12 text-red-500">
              {infrastructureCostError}
            </div>
          ) : paginatedData.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              {hasActiveFilters
                ? 'No data found matching the filters'
                : 'No data found'}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="text-center w-[50px]">No.</TableHead>
                      <TableHead className="min-w-[100px] p-2">
                        <div>Year</div>
                        <HeaderFilterSelect
                          value={headerFilters.year}
                          onChange={handleSelectChange('year')}
                          options={filterOptions.years}
                          placeholder="All"
                        />
                      </TableHead>
                      <TableHead className="min-w-[140px]">
                        <div>State</div>
                        <HeaderFilterSelect
                          value={headerFilters.state}
                          onChange={handleSelectChange('state')}
                          options={filterOptions.states}
                          placeholder="All"
                        />
                      </TableHead>
                      <TableHead className="min-w-[140px]">
                        <div>District</div>
                        <HeaderFilterSelect
                          value={headerFilters.district}
                          onChange={handleSelectChange('district')}
                          options={districtOptions}
                          placeholder={headerFilters.state ? 'All' : 'Select state first'}
                          disabled={!headerFilters.state}
                        />
                      </TableHead>
                      <TableHead className="text-right">Total Cost</TableHead>
                      <TableHead className="text-right">Land Area (Ha)</TableHead>
                      <TableHead className="text-right">Land Area (ft²)</TableHead>
                      <TableHead className="text-right">No. of Units</TableHead>
                      <TableHead className="text-right">RM/Ha</TableHead>
                      <TableHead className="text-right">RM/ft²</TableHead>
                      <TableHead className="text-right">RM/Unit</TableHead>
                      <TableHead className="text-right">Cost Less Contribution</TableHead>
                      <TableHead className="text-right">Analysis (RM/ft²)</TableHead>
                      <TableHead className="min-w-[150px]">
                        <div>Development Type</div>
                        <HeaderFilterSelect
                          value={headerFilters.developmentType}
                          onChange={handleSelectChange('developmentType')}
                          options={filterOptions.developmentTypes}
                          placeholder="All"
                        />
                      </TableHead>
                      <TableHead className="min-w-[140px]">
                        <div>Soil Type</div>
                        <HeaderFilterSelect
                          value={headerFilters.soilType}
                          onChange={handleSelectChange('soilType')}
                          options={filterOptions.soilTypes}
                          placeholder="All"
                        />
                      </TableHead>
                      <TableHead className="min-w-[130px]">
                        <div>Terrain</div>
                        <HeaderFilterSelect
                          value={headerFilters.terrain}
                          onChange={handleSelectChange('terrain')}
                          options={filterOptions.terrains}
                          placeholder="All"
                        />
                      </TableHead>
                      <TableHead>Remarks</TableHead>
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
                          <span className="inline-flex items-center">
                            {formatRM(row.total_cost_rm)}
                            <CostBreakdownTooltip row={row} />
                          </span>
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
                        <TableCell className="text-right text-orange-600 font-medium">
                          {formatNumber(row.analysis_rm_per_ha)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatNumber(row.analysis_rm_per_sqft)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatNumber(row.analysis_rm_per_unit)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatRM(row.cost_less_contribution_rm)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatNumber(row.analysis_less_contrib_rm_sqft)}
                        </TableCell>
                        <TableCell>
                          {row.development_type ? (
                            <Badge variant="secondary">
                              {row.development_type}
                            </Badge>
                          ) : (
                            '-'
                          )}
                        </TableCell>
                        <TableCell className="max-w-[150px] truncate">
                          {row.soil_type || '-'}
                        </TableCell>
                        <TableCell>
                          {row.terrain_type || '-'}
                        </TableCell>
                        <TableCell className="max-w-[200px]">
                          <p className="truncate" title={row.remarks || ''}>
                            {row.remarks || '-'}
                          </p>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              <TablePagination
                pagination={pagination}
                onPageChange={handlePageChange}
                onLimitChange={handleLimitChange}
              />
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}