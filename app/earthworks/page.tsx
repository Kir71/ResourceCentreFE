'use client';

import { useEffect, useState } from 'react';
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
import { Tractor, Loader2 } from 'lucide-react';
import { useRcStore } from '@/store/rc/rcStore';
import TableFilters, { type FilterConfig } from '@/components/rc/TableFilters';
import TablePagination from '@/components/rc/TablePagination';

const formatRM = (value: number | null | undefined) =>
  value != null ? `RM ${value.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '-';

const formatNumber = (value: number | null | undefined) =>
  value != null ? value.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-';

export default function EarthworksPage() {
  const {
    earthworksCosts,
    earthworksCostPagination,
    earthworksCostLoading,
    earthworksCostError,
    fetchEarthworksCosts,
    searchEarthworksCosts,
  } = useRcStore();

  const [currentFilters, setCurrentFilters] = useState<Record<string, any>>({});
  const [currentLimit, setCurrentLimit] = useState(50);

  const filterConfig: FilterConfig = {
    showState: true,
    showDistrict: true,
    showYear: true,
    showDevelopmentType: true,
    showSoilType: true,
    showTerrainType: true,
    showMinCost: true,
    showMaxCost: true,
  };

  useEffect(() => {
    fetchEarthworksCosts(1, currentLimit);
  }, [fetchEarthworksCosts, currentLimit]);

  const handleSearch = (filters: Record<string, any>) => {
    setCurrentFilters(filters);
    searchEarthworksCosts({ ...filters, page: 1, limit: currentLimit });
  };

  const handleReset = () => {
    setCurrentFilters({});
    fetchEarthworksCosts(1, currentLimit);
  };

  const handlePageChange = (page: number) => {
    if (Object.keys(currentFilters).length > 0) {
      searchEarthworksCosts({ ...currentFilters, page, limit: currentLimit });
    } else {
      fetchEarthworksCosts(page, currentLimit);
    }
  };

  const handleLimitChange = (limit: number) => {
    setCurrentLimit(limit);
    if (Object.keys(currentFilters).length > 0) {
      searchEarthworksCosts({ ...currentFilters, page: 1, limit });
    } else {
      fetchEarthworksCosts(1, limit);
    }
  };

  return (
    <div className="p-4 max-w-full">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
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

      {/* Filters */}
      <TableFilters
        config={filterConfig}
        onSearch={handleSearch}
        onReset={handleReset}
      />

      {/* Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Earthworks Cost Data</CardTitle>
        </CardHeader>
        <CardContent>
          {earthworksCostLoading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : earthworksCostError ? (
            <div className="text-center py-12 text-red-500">
              {earthworksCostError}
            </div>
          ) : earthworksCosts.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No data found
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
                      <TableHead className="text-right">Earthworks Cost</TableHead>
                      <TableHead className="text-right">Land Area (Ha)</TableHead>
                      <TableHead className="text-right">Land Area (ft²)</TableHead>
                      <TableHead className="text-right">No. of Units</TableHead>
                      <TableHead className="text-right">RM/Ha</TableHead>
                      <TableHead className="text-right">RM/ft²</TableHead>
                      <TableHead className="text-right">RM/Unit</TableHead>
                      <TableHead>Development Type</TableHead>
                      <TableHead>Soil Type</TableHead>
                      <TableHead>Terrain</TableHead>
                      <TableHead>Remarks</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {earthworksCosts.map((row, index) => (
                      <TableRow key={row.id} className="hover:bg-muted/30">
                        <TableCell className="text-center font-medium">
                          {((earthworksCostPagination?.page || 1) - 1) *
                            (earthworksCostPagination?.limit || 50) +
                            index +
                            1}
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
                        <TableCell className="text-right text-amber-600 font-medium">
                          {formatNumber(row.analysis_rm_per_ha)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatNumber(row.analysis_rm_per_sqft)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatNumber(row.analysis_rm_per_unit)}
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
                pagination={earthworksCostPagination}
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