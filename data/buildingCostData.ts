export interface CostRange {
  min: number | null;
  max: number | null;
}

export interface BuildingCostItem {
  no: number;
  name: string;
  kualaLumpur: CostRange;
  johorBahru: CostRange;
  pulauPinang: CostRange;
  bcism: CostRange;
}

export interface CostCategory {
  category: string;
  icon: string;
  items: BuildingCostItem[];
}

export const buildingCostData: CostCategory[] = [
  {
    category: "Domestic",
    icon: "home",
    items: [
      { no: 1, name: "Detached houses (mass housing)", kualaLumpur: { min: 255.48, max: 351.17 }, johorBahru: { min: 255.95, max: 325.16 }, pulauPinang: { min: 249.91, max: 313.08 }, bcism: { min: null, max: null } },
      { no: 2, name: "Detached houses (high end)", kualaLumpur: { min: 357.21, max: 440.82 }, johorBahru: { min: 321.44, max: 438.04 }, pulauPinang: { min: 315.41, max: 433.39 }, bcism: { min: null, max: null } },
      { no: 3, name: "2-storey bungalows", kualaLumpur: { min: null, max: null }, johorBahru: { min: null, max: null }, pulauPinang: { min: null, max: null }, bcism: { min: 301.93, max: 318.66 } },
      { no: 4, name: "Terraced houses", kualaLumpur: { min: 95.69, max: 156.08 }, johorBahru: { min: 98.94, max: 157.94 }, pulauPinang: { min: 95.23, max: 143.54 }, bcism: { min: null, max: null } },
      { no: 5, name: "2-storey terrace houses", kualaLumpur: { min: null, max: null }, johorBahru: { min: null, max: null }, pulauPinang: { min: null, max: null }, bcism: { min: 102.19, max: 138.43 } },
      { no: 6, name: "Average standard apartments, high rise", kualaLumpur: { min: 133.78, max: 265.24 }, johorBahru: { min: 137.50, max: 246.66 }, pulauPinang: { min: 139.35, max: 213.21 }, bcism: { min: null, max: null } },
      { no: 7, name: "Luxury apartments, high rise", kualaLumpur: { min: 304.72, max: 633.13 }, johorBahru: { min: 304.26, max: 529.55 }, pulauPinang: { min: 277.32, max: 608.51 }, bcism: { min: 266.63, max: 333.52 } },
      { no: 8, name: "Low cost housing", kualaLumpur: { min: 57.60, max: 70.61 }, johorBahru: { min: 56.21, max: 72.00 }, pulauPinang: { min: 58.53, max: 71.07 }, bcism: { min: null, max: null } },
      { no: 9, name: "Low cost flats, low rise (<6 levels)", kualaLumpur: { min: 84.08, max: 100.34 }, johorBahru: { min: 82.22, max: 99.87 }, pulauPinang: { min: 77.57, max: 88.26 }, bcism: { min: null, max: null } },
      { no: 10, name: "Low cost flats, high rise (<15 levels)", kualaLumpur: { min: 100.80, max: 132.85 }, johorBahru: { min: 101.73, max: 128.67 }, pulauPinang: { min: 106.37, max: 129.14 }, bcism: { min: null, max: null } },
    ],
  },
  {
    category: "Office / Commercial",
    icon: "building",
    items: [
      { no: 1, name: "Average standard offices, high rise", kualaLumpur: { min: 255.02, max: 337.24 }, johorBahru: { min: 241.08, max: 333.52 }, pulauPinang: { min: 231.33, max: 271.28 }, bcism: { min: null, max: null } },
      { no: 2, name: "Prestige offices, high rise", kualaLumpur: { min: 399.02, max: 572.28 }, johorBahru: { min: 402.73, max: 550.92 }, pulauPinang: { min: 324.70, max: 419.46 }, bcism: { min: null, max: null } },
      { no: 3, name: "Shopping centres", kualaLumpur: { min: 294.97, max: 449.65 }, johorBahru: { min: 290.79, max: 440.36 }, pulauPinang: { min: 244.80, max: 377.19 }, bcism: { min: null, max: null } },
      { no: 4, name: "3-storey offices, owner operated", kualaLumpur: { min: null, max: null }, johorBahru: { min: null, max: null }, pulauPinang: { min: null, max: null }, bcism: { min: 145.86, max: 288.00 } },
      { no: 5, name: "Shop offices", kualaLumpur: { min: null, max: null }, johorBahru: { min: null, max: null }, pulauPinang: { min: null, max: null }, bcism: { min: 128.21, max: 175.59 } },
    ],
  },
  {
    category: "Hotels",
    icon: "hotel",
    items: [
      { no: 1, name: "Resort hotels, inclusive of F.F.&E.", kualaLumpur: { min: 461.26, max: 585.29 }, johorBahru: { min: 458.94, max: 568.10 }, pulauPinang: { min: 409.24, max: 504.93 }, bcism: { min: null, max: null } },
      { no: 2, name: "3-star budget hotels, ditto", kualaLumpur: { min: 429.68, max: 632.21 }, johorBahru: { min: 430.61, max: 622.45 }, pulauPinang: { min: 399.95, max: 540.23 }, bcism: { min: null, max: null } },
      { no: 3, name: "5-star luxury hotels, ditto", kualaLumpur: { min: 822.19, max: 1102.76 }, johorBahru: { min: 820.33, max: 1069.78 }, pulauPinang: { min: 797.57, max: 886.30 }, bcism: { min: null, max: null } },
    ],
  },
  {
    category: "Industrial",
    icon: "factory",
    items: [
      { no: 1, name: "Light duty flatted factories", kualaLumpur: { min: 151.90, max: 179.30 }, johorBahru: { min: 144.93, max: 169.55 }, pulauPinang: { min: 148.18, max: 167.69 }, bcism: { min: 141.21, max: 185.81 } },
      { no: 2, name: "Heavy duty flatted factories and warehouses", kualaLumpur: { min: 183.95, max: 217.39 }, johorBahru: { min: 176.05, max: 216.46 }, pulauPinang: { min: 184.88, max: 228.08 }, bcism: { min: 169.08, max: 236.90 } },
      { no: 3, name: "Single storey conventional factory of structural steelwork", kualaLumpur: { min: 137.96, max: 194.17 }, johorBahru: { min: 135.17, max: 192.31 }, pulauPinang: { min: 146.32, max: 194.17 }, bcism: { min: null, max: null } },
      { no: 4, name: "Owner operated factories, low rise", kualaLumpur: { min: 182.09, max: 231.79 }, johorBahru: { min: 183.48, max: 229.94 }, pulauPinang: { min: 181.63, max: 237.83 }, bcism: { min: null, max: null } },
    ],
  },
  {
    category: "Others",
    icon: "layers",
    items: [
      { no: 1, name: "Basement car parks (<3 levels)", kualaLumpur: { min: 132.39, max: 235.97 }, johorBahru: { min: 137.03, max: 222.04 }, pulauPinang: { min: 135.17, max: 188.13 }, bcism: { min: null, max: null } },
      { no: 2, name: "Elevated car parks (<4 levels)", kualaLumpur: { min: 86.86, max: 153.29 }, johorBahru: { min: 90.12, max: 143.07 }, pulauPinang: { min: 88.72, max: 113.34 }, bcism: { min: null, max: null } },
      { no: 3, name: "Elevated car parks", kualaLumpur: { min: null, max: null }, johorBahru: { min: null, max: null }, pulauPinang: { min: null, max: null }, bcism: { min: 71.54, max: 81.75 } },
      { no: 4, name: "Primary and Secondary schools", kualaLumpur: { min: 108.23, max: 138.43 }, johorBahru: { min: 107.30, max: 130.99 }, pulauPinang: { min: 106.37, max: 111.48 }, bcism: { min: null, max: null } },
      { no: 5, name: "Student hostels", kualaLumpur: { min: 127.28, max: 161.65 }, johorBahru: { min: 125.42, max: 159.33 }, pulauPinang: { min: 129.14, max: 160.26 }, bcism: { min: null, max: null } },
      { no: 6, name: "Sports clubs inclusive of F.F.&E.", kualaLumpur: { min: 255.02, max: 325.16 }, johorBahru: { min: 247.59, max: 322.84 }, pulauPinang: { min: 253.63, max: 314.01 }, bcism: { min: null, max: null } },
      { no: 7, name: "General hospitals - public sector", kualaLumpur: { min: 353.59, max: 514.12 }, johorBahru: { min: null, max: null }, pulauPinang: { min: null, max: null }, bcism: { min: null, max: null } },
      { no: 8, name: "Restaurants", kualaLumpur: { min: null, max: null }, johorBahru: { min: null, max: null }, pulauPinang: { min: null, max: null }, bcism: { min: 193.24, max: 204.39 } },
      { no: 9, name: "Multi-purpose halls", kualaLumpur: { min: null, max: null }, johorBahru: { min: null, max: null }, pulauPinang: { min: null, max: null }, bcism: { min: 207.17, max: 246.19 } },
      { no: 10, name: "Mosques", kualaLumpur: { min: null, max: null }, johorBahru: { min: null, max: null }, pulauPinang: { min: null, max: null }, bcism: { min: 221.11, max: 354.89 } },
    ],
  },
  {
    category: "Ancillary Facilities",
    icon: "wrench",
    items: [
      { no: 1, name: "Saunas (2.4x2.4x2.286m, approx. 5.76 sqm or 60 sqft)", kualaLumpur: { min: 16000, max: null }, johorBahru: { min: null, max: null }, pulauPinang: { min: null, max: null }, bcism: { min: null, max: null } },
      { no: 2, name: "Swimming Pools (262.6 sqm or 2,830 sqft)", kualaLumpur: { min: 1380000, max: null }, johorBahru: { min: null, max: null }, pulauPinang: { min: null, max: null }, bcism: { min: null, max: null } },
      { no: 3, name: "Squash Courts", kualaLumpur: { min: 70000, max: null }, johorBahru: { min: null, max: null }, pulauPinang: { min: null, max: null }, bcism: { min: null, max: null } },
      { no: 4, name: "Tennis Courts", kualaLumpur: { min: 125000, max: null }, johorBahru: { min: null, max: null }, pulauPinang: { min: null, max: null }, bcism: { min: null, max: null } },
    ],
  },
];

export const regionInfo = {
  kualaLumpur: { name: "Kuala Lumpur", year: 2024, source: "JUBM & Arcadis" },
  johorBahru: { name: "Johor Bahru", year: 2024, source: "JUBM & Arcadis" },
  pulauPinang: { name: "Pulau Pinang", year: 2024, source: "JUBM & Arcadis" },
  bcism: { name: "BCISM", year: 2023, source: "BCISM Costbook" },
};