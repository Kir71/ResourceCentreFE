'use client';

import { Fragment } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">
          Building Cost Guideline (RM / ft²)
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Source: JUBM & Arcadis Construction Cost Handbook Malaysia 2024, BCISM
          Costbook 2023
        </p>
      </CardHeader>

      <CardContent className="overflow-x-auto">
        <Table className="border">
          {/* ===== Header row 1 (grouped) ===== */}
          <TableHeader>
            <TableRow className="bg-muted">
              <TableHead rowSpan={2} className="text-center border w-[50px]">
                No.
              </TableHead>
              <TableHead rowSpan={2} className="border min-w-[260px]">
                Building Type
              </TableHead>

              <TableHead colSpan={2} className="text-center border">
                Kuala Lumpur (2024)
              </TableHead>
              <TableHead colSpan={2} className="text-center border">
                Johor Bahru (2024)
              </TableHead>
              <TableHead colSpan={2} className="text-center border">
                Pulau Pinang (2024)
              </TableHead>
              <TableHead colSpan={2} className="text-center border">
                BCISM (2023)
              </TableHead>
            </TableRow>

            {/* ===== Header row 2 (Min / Max) ===== */}
            <TableRow className="bg-muted/70">
              {Array.from({ length: 4 }).map((_, i) => (
                <Fragment key={i}>
                  <TableHead className="text-center border">
                    Min (RM)
                  </TableHead>
                  <TableHead className="text-center border">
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
                  <TableRow className="bg-primary/10">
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