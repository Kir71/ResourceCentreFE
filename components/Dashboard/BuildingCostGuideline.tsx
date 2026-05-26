'use client';

import { Fragment, useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { toast } from 'sonner';
import {
  buildingCostData,
  categories,
  getDataByCategory,
  type Category,
} from '@/data/buildingCostData';

const formatRM = (value?: number) =>
  value !== undefined
    ? `RM ${value.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : '-';

export default function BuildingCostGuideline() {
  const [exportingWorkbook, setExportingWorkbook] = useState(false);

  const handleExport = async () => {
    if (!buildingCostData || buildingCostData.length === 0) {
      toast.error('No data available to export');
      return;
    }

    setExportingWorkbook(true);
    try {
      const rows = buildingCostData.map((row) => ({
        No: row.no,
        Category: row.category,
        'Building Type': row.type,
        'KL Min (RM)': row.klMin ?? '-',
        'KL Max (RM)': row.klMax ?? '-',
        'JB Min (RM)': row.jbMin ?? '-',
        'JB Max (RM)': row.jbMax ?? '-',
        'PP Min (RM)': row.ppMin ?? '-',
        'PP Max (RM)': row.ppMax ?? '-',
        'BCISM Min (RM)': row.bcismMin ?? '-',
        'BCISM Max (RM)': row.bcismMax ?? '-',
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
      link.download = `building_cost_guideline_${new Date().toISOString().slice(0, 10)}.csv`;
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

  return (
    <Card className="mt-6">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <CardTitle className="text-lg font-semibold">
              Building Cost Guideline (RM / ft²)
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Source: JUBM & Arcadis Construction Cost Handbook Malaysia 2024, BCISM
              Costbook 2023
            </p>
          </div>
          <Button
            variant="outline"
            onClick={handleExport}
            disabled={buildingCostData.length === 0 || exportingWorkbook}
          >
            <Download className="mr-2 h-4 w-4" />
            {exportingWorkbook ? 'Exporting...' : 'Export Excel'}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="overflow-x-auto">
        <Table className="border">
          {/* ===== Header row 1 (grouped) ===== */}
          <TableHeader>
            <TableRow className="bg-slate-50 hover:bg-slate-50">
              <TableHead rowSpan={2} className="w-[50px] text-center border-b border-r border-slate-200 bg-slate-50">
                No.
              </TableHead>
              <TableHead rowSpan={2} className="min-w-[260px] border-b border-r border-slate-200 bg-slate-50">
                Building Type
              </TableHead>

              <TableHead colSpan={2} className="text-center border-b border-r border-slate-200 bg-slate-50">
                Kuala Lumpur (2024)
              </TableHead>
              <TableHead colSpan={2} className="text-center border-b border-r border-slate-200 bg-slate-50">
                Johor Bahru (2024)
              </TableHead>
              <TableHead colSpan={2} className="text-center border-b border-r border-slate-200 bg-slate-50">
                Pulau Pinang (2024)
              </TableHead>
              <TableHead colSpan={2} className="text-center border-b border-slate-200 bg-slate-50">
                BCISM (2023)
              </TableHead>
            </TableRow>

            {/* ===== Header row 2 (Min / Max) ===== */}
            <TableRow className="bg-slate-50 hover:bg-slate-50">
              {Array.from({ length: 4 }).map((_, i) => (
                <Fragment key={i}>
                  <TableHead className="text-center border-b border-r border-slate-200 bg-slate-50">
                    Min (RM)
                  </TableHead>
                  <TableHead className="text-center border-b border-r border-slate-200 bg-slate-50">
                    Max (RM)
                  </TableHead>
                </Fragment>
              ))}
            </TableRow>
          </TableHeader>

          {/* ===== Body with category sections ===== */}
          <TableBody>
            {categories.map((category) => {
              const categoryData = getDataByCategory(category);
              return (
                <Fragment key={category}>
                  {/* Category Header Row */}
                  <TableRow className="bg-primary/10 border-b border-r border-slate-200 bg-slate-50">
                    <TableCell
                      colSpan={10}
                      className="font-semibold text-primary border"
                    >
                      {category.toUpperCase()}
                    </TableCell>
                  </TableRow>

                  {/* Category Data Rows */}
                  {categoryData.map((row) => (
                    <TableRow key={`${category}-${row.no}`}>
                      <TableCell className="text-center border">
                        {row.no}
                      </TableCell>
                      <TableCell className="border">{row.type}</TableCell>

                      <TableCell className="text-right border">
                        {formatRM(row.klMin)}
                      </TableCell>
                      <TableCell className="text-right border">
                        {formatRM(row.klMax)}
                      </TableCell>

                      <TableCell className="text-right border">
                        {formatRM(row.jbMin)}
                      </TableCell>
                      <TableCell className="text-right border">
                        {formatRM(row.jbMax)}
                      </TableCell>

                      <TableCell className="text-right border">
                        {formatRM(row.ppMin)}
                      </TableCell>
                      <TableCell className="text-right border">
                        {formatRM(row.ppMax)}
                      </TableCell>

                      <TableCell className="text-right border">
                        {formatRM(row.bcismMin)}
                      </TableCell>
                      <TableCell className="text-right border">
                        {formatRM(row.bcismMax)}
                      </TableCell>
                    </TableRow>
                  ))}
                </Fragment>
              );
            })}
          </TableBody>
        </Table>

        {/* Footer note */}
        <p className="text-xs text-muted-foreground mt-4">
          Note: Ancillary Facilities costs are in total RM (not per m²). Updated:
          January 2026
        </p>
      </CardContent>
    </Card>
  );
}
