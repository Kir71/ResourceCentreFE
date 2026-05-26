'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Search, RotateCcw } from 'lucide-react';
import {
  useRcStore,
  type District,
} from '@/store/rc/rcStore';

export interface FilterConfig {
  showState?: boolean;
  showDistrict?: boolean;
  showYear?: boolean;
  showBuildingType?: boolean;
  showCategory?: boolean;
  showDevelopmentType?: boolean;
  showSoilType?: boolean;
  showTerrainType?: boolean;
  showMinCost?: boolean;
  showMaxCost?: boolean;
}

interface TableFiltersProps {
  config: FilterConfig;
  onSearch: (filters: Record<string, string | number>) => void;
  onReset: () => void;
}

export default function TableFilters({
  config,
  onSearch,
  onReset,
}: TableFiltersProps) {
  const {
    states,
    buildingTypes,
    developmentTypes,
    soilTypes,
    terrainTypes,
    fetchLookups,
    fetchDistrictsByState,
  } = useRcStore();

  type FilterValue = string | number;
  const [districts, setDistricts] = useState<District[]>([]);
  const [filters, setFilters] = useState<Record<string, FilterValue>>({});
  const [loadingDistricts, setLoadingDistricts] = useState(false);

  // Get unique categories from building types
  const categories = [...new Set(buildingTypes.map((bt) => bt.category))];

  // Fetch lookups on mount
  useEffect(() => {
    fetchLookups();
  }, [fetchLookups]);

  // Fetch districts when state changes
  useEffect(() => {
    const loadDistricts = async () => {
      const stateId = filters.state_id;
      if (typeof stateId === 'number') {
        setLoadingDistricts(true);
        const districtData = await fetchDistrictsByState(stateId);
        setDistricts(districtData);
        setLoadingDistricts(false);
      } else {
        setDistricts([]);
      }
    };
    loadDistricts();
  }, [filters.state_id, fetchDistrictsByState]);

  const handleFilterChange = (
    key: string,
    value: string | number | null | undefined
  ) => {
    setFilters((prev) => {
      const newFilters = { ...prev };
      if (value === '' || value === null || value === undefined) {
        delete newFilters[key];
      } else {
        newFilters[key] = value;
      }
      // Reset district if state changes
      if (key === 'state_id') {
        delete newFilters.district_id;
      }
      return newFilters;
    });
  };

  const handleSearch = () => {
    onSearch(filters);
  };

  const handleReset = () => {
    setFilters({});
    setDistricts([]);
    onReset();
  };

  return (
    <Card className="mb-4">
      <CardContent className="pt-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {/* State Filter */}
          {config.showState && (
            <div className="space-y-1.5">
              <Label htmlFor="state" className="text-sm font-medium">
                State
              </Label>
              <Select
                value={filters.state_id?.toString() || ''}
                onValueChange={(value) =>
                  handleFilterChange('state_id', value ? parseInt(value) : null)
                }
              >
                <SelectTrigger id="state">
                  <SelectValue placeholder="Select State" />
                </SelectTrigger>
                <SelectContent>
                  {states.map((state) => (
                    <SelectItem key={state.id} value={state.id.toString()}>
                      {state.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* District Filter */}
          {config.showDistrict && (
            <div className="space-y-1.5">
              <Label htmlFor="district" className="text-sm font-medium">
                District
              </Label>
              <Select
                value={filters.district_id?.toString() || ''}
                onValueChange={(value) =>
                  handleFilterChange(
                    'district_id',
                    value ? parseInt(value) : null
                  )
                }
                disabled={!filters.state_id || loadingDistricts}
              >
                <SelectTrigger id="district">
                  <SelectValue
                    placeholder={
                      loadingDistricts ? 'Loading...' : 'Select District'
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {districts.map((district) => (
                    <SelectItem
                      key={district.id}
                      value={district.id.toString()}
                    >
                      {district.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Year Filter */}
          {config.showYear && (
            <div className="space-y-1.5">
              <Label htmlFor="year" className="text-sm font-medium">
                Year
              </Label>
              <Select
                value={filters.year?.toString() || ''}
                onValueChange={(value) =>
                  handleFilterChange('year', value ? parseInt(value) : null)
                }
              >
                <SelectTrigger id="year">
                  <SelectValue placeholder="Select Year" />
                </SelectTrigger>
                <SelectContent>
                  {[2024, 2023, 2022, 2021, 2020].map((year) => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Building Type Filter */}
          {config.showBuildingType && (
            <div className="space-y-1.5">
              <Label htmlFor="buildingType" className="text-sm font-medium">
                Building Type
              </Label>
              <Select
                value={filters.building_type_id?.toString() || ''}
                onValueChange={(value) =>
                  handleFilterChange(
                    'building_type_id',
                    value ? parseInt(value) : null
                  )
                }
              >
                <SelectTrigger id="buildingType">
                  <SelectValue placeholder="Select Building Type" />
                </SelectTrigger>
                <SelectContent>
                  {buildingTypes.map((bt) => (
                    <SelectItem key={bt.id} value={bt.id.toString()}>
                      {bt.name_en}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Category Filter */}
          {config.showCategory && (
            <div className="space-y-1.5">
              <Label htmlFor="category" className="text-sm font-medium">
                Category
              </Label>
              <Select
                value={typeof filters.category === 'string' ? filters.category : ''}
                onValueChange={(value) =>
                  handleFilterChange('category', value || null)
                }
              >
                <SelectTrigger id="category">
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Development Type Filter */}
          {config.showDevelopmentType && (
            <div className="space-y-1.5">
              <Label htmlFor="developmentType" className="text-sm font-medium">
                Development Type
              </Label>
              <Select
                value={filters.development_type_id?.toString() || ''}
                onValueChange={(value) =>
                  handleFilterChange(
                    'development_type_id',
                    value ? parseInt(value) : null
                  )
                }
              >
                <SelectTrigger id="developmentType">
                  <SelectValue placeholder="Select Development Type" />
                </SelectTrigger>
                <SelectContent>
                  {developmentTypes.map((dt) => (
                    <SelectItem key={dt.id} value={dt.id.toString()}>
                      {dt.name_en}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Soil Type Filter */}
          {config.showSoilType && (
            <div className="space-y-1.5">
              <Label htmlFor="soilType" className="text-sm font-medium">
                Soil Type
              </Label>
              <Select
                value={filters.soil_type_id?.toString() || ''}
                onValueChange={(value) =>
                  handleFilterChange(
                    'soil_type_id',
                    value ? parseInt(value) : null
                  )
                }
              >
                <SelectTrigger id="soilType">
                  <SelectValue placeholder="Select Soil Type" />
                </SelectTrigger>
                <SelectContent>
                  {soilTypes.map((st) => (
                    <SelectItem key={st.id} value={st.id.toString()}>
                      {st.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Terrain Type Filter */}
          {config.showTerrainType && (
            <div className="space-y-1.5">
              <Label htmlFor="terrainType" className="text-sm font-medium">
                Terrain Type
              </Label>
              <Select
                value={filters.terrain_type_id?.toString() || ''}
                onValueChange={(value) =>
                  handleFilterChange(
                    'terrain_type_id',
                    value ? parseInt(value) : null
                  )
                }
              >
                <SelectTrigger id="terrainType">
                  <SelectValue placeholder="Select Terrain Type" />
                </SelectTrigger>
                <SelectContent>
                  {terrainTypes.map((tt) => (
                    <SelectItem key={tt.id} value={tt.id.toString()}>
                      {tt.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Min Cost Filter */}
          {config.showMinCost && (
            <div className="space-y-1.5">
              <Label htmlFor="minCost" className="text-sm font-medium">
                Min Cost (RM)
              </Label>
              <Input
                id="minCost"
                type="number"
                placeholder="0"
                value={filters.min_cost || ''}
                onChange={(e) =>
                  handleFilterChange(
                    'min_cost',
                    e.target.value ? parseFloat(e.target.value) : null
                  )
                }
              />
            </div>
          )}

          {/* Max Cost Filter */}
          {config.showMaxCost && (
            <div className="space-y-1.5">
              <Label htmlFor="maxCost" className="text-sm font-medium">
                Max Cost (RM)
              </Label>
              <Input
                id="maxCost"
                type="number"
                placeholder="0"
                value={filters.max_cost || ''}
                onChange={(e) =>
                  handleFilterChange(
                    'max_cost',
                    e.target.value ? parseFloat(e.target.value) : null
                  )
                }
              />
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 mt-4">
          <Button onClick={handleSearch} className="gap-2">
            <Search className="h-4 w-4" />
            Search
          </Button>
          <Button variant="outline" onClick={handleReset} className="gap-2">
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
