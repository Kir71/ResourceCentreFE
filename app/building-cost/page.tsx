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
import { Building2, Loader2 } from 'lucide-react';
import { useRcStore } from '@/store/rc/rcStore';
import TableFilters, { type FilterConfig } from '@/components/rc/TableFilters';
import TablePagination from '@/components/rc/TablePagination';

const formatRM = (value: number | null | undefined) =>
  value != null ? `RM ${value.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '-';

const formatNumber = (value: number | null | undefined) =>
  value != null ? value.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-';

const formatPercentage = (value: number | null | undefined) =>
  value != null ? `${(value * 100).toFixed(1)}%` : '-';

export default function BuildingCostPage() {
  const {
    buildingCosts,
    buildingCostLoading,
    buildingCostError,
    fetchBuildingCosts,
  } = useRcStore();

  const [currentFilters, setCurrentFilters] = useState<Record<string, any>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [currentLimit, setCurrentLimit] = useState(50);

  const filterConfig: FilterConfig = {
    showState: true,
    showDistrict: true,
    showYear: true,
    showBuildingType: true,
    showCategory: true,
    showMinCost: true,
    showMaxCost: true,
  };

  // Fetch all data once on mount
  useEffect(() => {
    // Fetch with a large limit to get all data, or modify backend to return all
    fetchBuildingCosts(1, 10000);
  }, [fetchBuildingCosts]);

  // Filter data on the frontend
  const filteredData = useMemo(() => {
    if (!buildingCosts || buildingCosts.length === 0) return [];

    return buildingCosts.filter((row) => {
      // State filter
      if (currentFilters.state && row.state_name !== currentFilters.state) {
        return false;
      }

      // District filter
      if (currentFilters.district && row.district_name !== currentFilters.district) {
        return false;
      }

      // Year filter
      if (currentFilters.year && row.year !== Number(currentFilters.year)) {
        return false;
      }

      // Building type filter (partial match, case-insensitive)
      if (currentFilters.buildingType) {
        const buildingType = row.building_type?.toLowerCase() || '';
        const filterValue = currentFilters.buildingType.toLowerCase();
        if (!buildingType.includes(filterValue)) {
          return false;
        }
      }

      // Category filter
      if (currentFilters.category && row.category !== currentFilters.category) {
        return false;
      }

      // Min cost filter (RM/m²)
      if (currentFilters.minCost != null && currentFilters.minCost !== '') {
        const minCost = Number(currentFilters.minCost);
        if (row.analysis_rm_per_sqm == null || row.analysis_rm_per_sqm < minCost) {
          return false;
        }
      }

      // Max cost filter (RM/m²)
      if (currentFilters.maxCost != null && currentFilters.maxCost !== '') {
        const maxCost = Number(currentFilters.maxCost);
        if (row.analysis_rm_per_sqm == null || row.analysis_rm_per_sqm > maxCost) {
          return false;
        }
      }

      return true;
    });
  }, [buildingCosts, currentFilters]);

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

  const handleSearch = (filters: Record<string, any>) => {
    setCurrentFilters(filters);
    setCurrentPage(1); // Reset to first page when filters change
  };

  const handleReset = () => {
    setCurrentFilters({});
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleLimitChange = (limit: number) => {
    setCurrentLimit(limit);
    setCurrentPage(1); // Reset to first page when limit changes
  };

  return (
    <div className="p-4 max-w-full">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900">
          <Building2 className="h-6 w-6 text-blue-600 dark:text-blue-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Building Cost</h1>
          <p className="text-sm text-muted-foreground">
            Table 1: Building Cost Analysis (RM/m²)
          </p>
        </div>
      </div>

      {/* Filters */}
      <TableFilters
        config={filterConfig}
        onSearch={handleSearch}
        onReset={handleReset}
      />

      {/* Table */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Building Cost Data</CardTitle>
            {!buildingCostLoading && (
              <span className="text-sm text-muted-foreground">
                Showing {paginatedData.length} of {filteredData.length} records
                {Object.keys(currentFilters).length > 0 && (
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
          ) : buildingCostError ? (
            <div className="text-center py-12 text-red-500">
              {buildingCostError}
            </div>
          ) : paginatedData.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              {Object.keys(currentFilters).length > 0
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
                      <TableHead>Year</TableHead>
                      <TableHead>State</TableHead>
                      <TableHead>District</TableHead>
                      <TableHead>Building Type</TableHead>
                      <TableHead className="text-right">Floor Area (m²)</TableHead>
                      <TableHead className="text-right">Floor Area (ft²)</TableHead>
                      <TableHead className="text-right">Building Cost</TableHead>
                      <TableHead className="text-right">RM/m²</TableHead>
                      <TableHead className="text-right">RM/ft²</TableHead>
                      <TableHead className="text-right">M&E Cost</TableHead>
                      <TableHead className="text-center">M&E %</TableHead>
                      <TableHead>Roof</TableHead>
                      <TableHead>Ceiling</TableHead>
                      <TableHead>Wall</TableHead>
                      <TableHead>Flooring</TableHead>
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
                        <TableCell>
                          <div className="max-w-[200px]">
                            <p className="font-medium truncate">
                              {row.building_type}
                            </p>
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
                        <TableCell className="text-right text-blue-600 font-medium">
                          {formatNumber(row.analysis_rm_per_sqm)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatNumber(row.analysis_rm_per_sqft)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatRM(row.me_cost_rm)}
                        </TableCell>
                        <TableCell className="text-center">
                          {formatPercentage(row.me_percentage)}
                        </TableCell>
                        <TableCell className="max-w-[120px] truncate">
                          {row.roof_type || '-'}
                        </TableCell>
                        <TableCell className="max-w-[120px] truncate">
                          {row.ceiling_type || '-'}
                        </TableCell>
                        <TableCell className="max-w-[120px] truncate">
                          {row.wall_type || '-'}
                        </TableCell>
                        <TableCell className="max-w-[120px] truncate">
                          {row.flooring_type || '-'}
                        </TableCell>
                        <TableCell className="max-w-[150px] truncate">
                          {row.remarks || '-'}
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