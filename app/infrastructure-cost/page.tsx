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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { TrafficCone, Loader2, Info } from 'lucide-react';
import { useRcStore } from '@/store/rc/rcStore';
import TableFilters, { type FilterConfig } from '@/components/rc/TableFilters';
import TablePagination from '@/components/rc/TablePagination';

const formatRM = (value: number | null | undefined) =>
  value != null ? `RM ${value.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '-';

const formatNumber = (value: number | null | undefined) =>
  value != null ? value.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-';

export default function InfrastructureCostPage() {
  const {
    infrastructureCosts,
    infrastructureCostPagination,
    infrastructureCostLoading,
    infrastructureCostError,
    fetchInfrastructureCosts,
    searchInfrastructureCosts,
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
    fetchInfrastructureCosts(1, currentLimit);
  }, [fetchInfrastructureCosts, currentLimit]);

  const handleSearch = (filters: Record<string, any>) => {
    setCurrentFilters(filters);
    searchInfrastructureCosts({ ...filters, page: 1, limit: currentLimit });
  };

  const handleReset = () => {
    setCurrentFilters({});
    fetchInfrastructureCosts(1, currentLimit);
  };

  const handlePageChange = (page: number) => {
    if (Object.keys(currentFilters).length > 0) {
      searchInfrastructureCosts({ ...currentFilters, page, limit: currentLimit });
    } else {
      fetchInfrastructureCosts(page, currentLimit);
    }
  };

  const handleLimitChange = (limit: number) => {
    setCurrentLimit(limit);
    if (Object.keys(currentFilters).length > 0) {
      searchInfrastructureCosts({ ...currentFilters, page: 1, limit });
    } else {
      fetchInfrastructureCosts(1, limit);
    }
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
      <div className="flex items-center gap-3 mb-6">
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

      {/* Filters */}
      <TableFilters
        config={filterConfig}
        onSearch={handleSearch}
        onReset={handleReset}
      />

      {/* Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Infrastructure Cost Data</CardTitle>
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
          ) : infrastructureCosts.length === 0 ? (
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
                      <TableHead className="text-right">Total Cost</TableHead>
                      <TableHead className="text-right">Land Area (Ha)</TableHead>
                      <TableHead className="text-right">Land Area (ft²)</TableHead>
                      <TableHead className="text-right">No. of Units</TableHead>
                      <TableHead className="text-right">RM/Ha</TableHead>
                      <TableHead className="text-right">RM/ft²</TableHead>
                      <TableHead className="text-right">RM/Unit</TableHead>
                      <TableHead className="text-right">Cost Less Contribution</TableHead>
                      <TableHead className="text-right">Analysis (RM/ft²)</TableHead>
                      <TableHead>Development Type</TableHead>
                      <TableHead>Soil Type</TableHead>
                      <TableHead>Terrain</TableHead>
                      <TableHead>Remarks</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {infrastructureCosts.map((row, index) => (
                      <TableRow key={row.id} className="hover:bg-muted/30">
                        <TableCell className="text-center font-medium">
                          {((infrastructureCostPagination?.page || 1) - 1) *
                            (infrastructureCostPagination?.limit || 50) +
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
                pagination={infrastructureCostPagination}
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