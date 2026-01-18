'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  Home,
  Building2,
  Hotel,
  Factory,
  Layers,
  Wrench,
  MapPin,
  TrendingUp,
  TrendingDown,
  ChevronDown,
  ChevronUp,
  Info,
  BookOpen,
} from 'lucide-react';
import {
  buildingCostData,
  regionInfo,
  type CostCategory,
  type BuildingCostItem,
  type CostRange,
} from '@/data/buildingCostData';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';

const categoryIcons: Record<string, React.ReactNode> = {
  home: <Home className="h-5 w-5" />,
  building: <Building2 className="h-5 w-5" />,
  hotel: <Hotel className="h-5 w-5" />,
  factory: <Factory className="h-5 w-5" />,
  layers: <Layers className="h-5 w-5" />,
  wrench: <Wrench className="h-5 w-5" />,
};

const categoryColors: Record<string, string> = {
  Domestic: 'from-blue-500 to-blue-600',
  'Office / Commercial': 'from-purple-500 to-purple-600',
  Hotels: 'from-amber-500 to-amber-600',
  Industrial: 'from-slate-500 to-slate-600',
  Others: 'from-emerald-500 to-emerald-600',
  'Ancillary Facilities': 'from-rose-500 to-rose-600',
};

const categoryBgColors: Record<string, string> = {
  Domestic: 'bg-blue-50 dark:bg-blue-950/30',
  'Office / Commercial': 'bg-purple-50 dark:bg-purple-950/30',
  Hotels: 'bg-amber-50 dark:bg-amber-950/30',
  Industrial: 'bg-slate-50 dark:bg-slate-950/30',
  Others: 'bg-emerald-50 dark:bg-emerald-950/30',
  'Ancillary Facilities': 'bg-rose-50 dark:bg-rose-950/30',
};

const formatCurrency = (value: number | null, isAncillary: boolean = false): string => {
  if (value === null) return '-';
  if (isAncillary) {
    return new Intl.NumberFormat('en-MY', {
      style: 'currency',
      currency: 'MYR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  }
  return `RM ${value.toFixed(2)}`;
};

const CostRangeDisplay = ({
  range,
  isAncillary = false,
}: {
  range: CostRange;
  isAncillary?: boolean;
}) => {
  if (range.min === null && range.max === null) {
    return <span className="text-gray-400 text-sm">N/A</span>;
  }

  return (
    <div className="flex flex-col gap-0.5">
      {range.min !== null && (
        <div className="flex items-center gap-1.5 text-sm">
          <TrendingDown className="h-3 w-3 text-green-500" />
          <span className="text-gray-600 dark:text-gray-300">
            {formatCurrency(range.min, isAncillary)}
          </span>
        </div>
      )}
      {range.max !== null && (
        <div className="flex items-center gap-1.5 text-sm">
          <TrendingUp className="h-3 w-3 text-red-500" />
          <span className="text-gray-600 dark:text-gray-300">
            {formatCurrency(range.max, isAncillary)}
          </span>
        </div>
      )}
    </div>
  );
};

const BuildingTypeCard = ({
  item,
  isAncillary = false,
}: {
  item: BuildingCostItem;
  isAncillary?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const hasAnyData =
    item.kualaLumpur.min !== null ||
    item.johorBahru.min !== null ||
    item.pulauPinang.min !== null ||
    item.bcism.min !== null;

  if (!hasAnyData) return null;

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div className="border rounded-lg bg-white dark:bg-gray-900 shadow-sm hover:shadow-md transition-all duration-200">
        <CollapsibleTrigger className="w-full">
          <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded-lg transition-colors">
            <div className="flex items-center gap-3">
              <span className="flex items-center justify-center w-7 h-7 rounded-full bg-gray-100 dark:bg-gray-800 text-xs font-semibold text-gray-600 dark:text-gray-300">
                {item.no}
              </span>
              <span className="font-medium text-gray-800 dark:text-gray-200 text-left text-sm">
                {item.name}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {item.kualaLumpur.min !== null && (
                <Badge variant="secondary" className="text-xs hidden sm:flex">
                  KL
                </Badge>
              )}
              {item.johorBahru.min !== null && (
                <Badge variant="secondary" className="text-xs hidden sm:flex">
                  JB
                </Badge>
              )}
              {item.pulauPinang.min !== null && (
                <Badge variant="secondary" className="text-xs hidden sm:flex">
                  PP
                </Badge>
              )}
              {item.bcism.min !== null && (
                <Badge variant="outline" className="text-xs hidden sm:flex">
                  BCISM
                </Badge>
              )}
              {isOpen ? (
                <ChevronUp className="h-4 w-4 text-gray-400" />
              ) : (
                <ChevronDown className="h-4 w-4 text-gray-400" />
              )}
            </div>
          </div>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="px-4 pb-4 pt-0">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-2">
              {/* Kuala Lumpur */}
              {(item.kualaLumpur.min !== null || item.kualaLumpur.max !== null) && (
                <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900">
                  <div className="flex items-center gap-1.5 mb-2">
                    <MapPin className="h-3.5 w-3.5 text-blue-600" />
                    <span className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                      Kuala Lumpur
                    </span>
                  </div>
                  <CostRangeDisplay range={item.kualaLumpur} isAncillary={isAncillary} />
                </div>
              )}

              {/* Johor Bahru */}
              {(item.johorBahru.min !== null || item.johorBahru.max !== null) && (
                <div className="p-3 rounded-lg bg-green-50 dark:bg-green-950/30 border border-green-100 dark:border-green-900">
                  <div className="flex items-center gap-1.5 mb-2">
                    <MapPin className="h-3.5 w-3.5 text-green-600" />
                    <span className="text-xs font-semibold text-green-700 dark:text-green-400">
                      Johor Bahru
                    </span>
                  </div>
                  <CostRangeDisplay range={item.johorBahru} isAncillary={isAncillary} />
                </div>
              )}

              {/* Pulau Pinang */}
              {(item.pulauPinang.min !== null || item.pulauPinang.max !== null) && (
                <div className="p-3 rounded-lg bg-orange-50 dark:bg-orange-950/30 border border-orange-100 dark:border-orange-900">
                  <div className="flex items-center gap-1.5 mb-2">
                    <MapPin className="h-3.5 w-3.5 text-orange-600" />
                    <span className="text-xs font-semibold text-orange-700 dark:text-orange-400">
                      Pulau Pinang
                    </span>
                  </div>
                  <CostRangeDisplay range={item.pulauPinang} isAncillary={isAncillary} />
                </div>
              )}

              {/* BCISM */}
              {(item.bcism.min !== null || item.bcism.max !== null) && (
                <div className="p-3 rounded-lg bg-purple-50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900">
                  <div className="flex items-center gap-1.5 mb-2">
                    <BookOpen className="h-3.5 w-3.5 text-purple-600" />
                    <span className="text-xs font-semibold text-purple-700 dark:text-purple-400">
                      BCISM 2023
                    </span>
                  </div>
                  <CostRangeDisplay range={item.bcism} isAncillary={isAncillary} />
                </div>
              )}
            </div>
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
};

const CategorySection = ({ category }: { category: CostCategory }) => {
  const isAncillary = category.category === 'Ancillary Facilities';
  const validItems = category.items.filter(
    (item) =>
      item.kualaLumpur.min !== null ||
      item.johorBahru.min !== null ||
      item.pulauPinang.min !== null ||
      item.bcism.min !== null
  );

  return (
    <div className="space-y-3">
      <div
        className={`flex items-center gap-2 p-3 rounded-lg ${categoryBgColors[category.category]}`}
      >
        <div
          className={`p-2 rounded-lg bg-gradient-to-br ${categoryColors[category.category]} text-white`}
        >
          {categoryIcons[category.icon]}
        </div>
        <div>
          <h3 className="font-semibold text-gray-800 dark:text-gray-200">
            {category.category}
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {validItems.length} building types
          </p>
        </div>
      </div>
      <div className="space-y-2">
        {category.items.map((item) => (
          <BuildingTypeCard
            key={`${category.category}-${item.no}`}
            item={item}
            isAncillary={isAncillary}
          />
        ))}
      </div>
    </div>
  );
};

const BuildingCostGuideline = () => {
  const [selectedRegion, setSelectedRegion] = useState<string>('all');

  return (
    <Card className="w-full shadow-lg border-0 bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-950">
      <CardHeader className="pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <CardTitle className="text-xl font-bold text-gray-800 dark:text-gray-100">
                Building Cost Guideline
              </CardTitle>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                Cost per square meter (RM/sqm)
              </p>
            </div>
          </div>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-100 dark:bg-gray-800 cursor-help">
                  <Info className="h-4 w-4 text-gray-500" />
                  <span className="text-xs text-gray-600 dark:text-gray-300">
                    Updated: Jan 2026
                  </span>
                </div>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                <p className="text-sm">
                  <strong>Sources:</strong>
                  <br />
                  1. JUBM & Arcadis Construction Cost Handbook Malaysia 2024
                  <br />
                  2. BCISM Costbook 2023
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        {/* Region Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-6">
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900">
            <div className="flex items-center gap-2 mb-1">
              <MapPin className="h-4 w-4 text-blue-600" />
              <span className="font-semibold text-sm text-blue-700 dark:text-blue-400">
                Kuala Lumpur
              </span>
            </div>
            <p className="text-xs text-gray-500">JUBM & Arcadis 2024</p>
          </div>
          <div className="p-3 rounded-xl bg-green-50 dark:bg-green-950/30 border border-green-100 dark:border-green-900">
            <div className="flex items-center gap-2 mb-1">
              <MapPin className="h-4 w-4 text-green-600" />
              <span className="font-semibold text-sm text-green-700 dark:text-green-400">
                Johor Bahru
              </span>
            </div>
            <p className="text-xs text-gray-500">JUBM & Arcadis 2024</p>
          </div>
          <div className="p-3 rounded-xl bg-orange-50 dark:bg-orange-950/30 border border-orange-100 dark:border-orange-900">
            <div className="flex items-center gap-2 mb-1">
              <MapPin className="h-4 w-4 text-orange-600" />
              <span className="font-semibold text-sm text-orange-700 dark:text-orange-400">
                Pulau Pinang
              </span>
            </div>
            <p className="text-xs text-gray-500">JUBM & Arcadis 2024</p>
          </div>
          <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900">
            <div className="flex items-center gap-2 mb-1">
              <BookOpen className="h-4 w-4 text-purple-600" />
              <span className="font-semibold text-sm text-purple-700 dark:text-purple-400">
                BCISM
              </span>
            </div>
            <p className="text-xs text-gray-500">Costbook 2023</p>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <Tabs defaultValue="Domestic" className="w-full">
          <TabsList className="flex flex-wrap h-auto gap-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl mb-6">
            {buildingCostData.map((category) => (
              <TabsTrigger
                key={category.category}
                value={category.category}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700 data-[state=active]:shadow-sm text-xs font-medium transition-all"
              >
                {categoryIcons[category.icon]}
                <span className="hidden sm:inline">{category.category}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {buildingCostData.map((category) => (
            <TabsContent
              key={category.category}
              value={category.category}
              className="mt-0 focus-visible:outline-none"
            >
              <CategorySection category={category} />
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default BuildingCostGuideline;