export interface DealerKPI {
  opco: string;
  code: string;
  name: string;
  asm: string;
  districtCode: number | null;
  district: string;
  areaOffice: string;
  tso: string;
  category: string;
  scheme: string;
  dealerStatus: string;
  target: number | null;
  monthlyAvg: number | null;
  growthSlab: string | null;
  qdPayout: number | null;
  growthPct: Array<number | null>;
  growthTargets: Array<number | null>;
  growthPotential: Array<number | null>;
  monthSales: Array<number | null>;
  quarterSales: number | null;
  growthBalances: Array<number | null>;
  ppBaseShare: number | null;
  ppTargets: Array<number | null>;
  ppSales: Array<number | null>;
  ppTotal: number | null;
  ppBalances: Array<number | null>;
  ppSlab: string | null;
  ppPayouts: Array<number | null>;
  billingStatus: string | null;
  prorataTarget: number | null;
  prorataAchievement: number | null;
  mtdTotal: number | null;
  mtdPP: number | null;
  ppShare: number | null;
  weekly: Array<[number | null, number | null, number | null, number | null]>;
  promoEligible: string | null;
  promoTarget: number | null;
  promoEarlySale: number | null;
  promoExtraBalance: number | null;
  promoSaleTo7: number | null;
  promoAchievement: number | null;
  promoSlab: string | null;
  promoBaseRate: number | null;
  promoExtraRate: number | null;
  promoTotalRate: number | null;
  promoNextSlab: string | null;
  promoNextBalance: number | null;
  promoMtdSale: number | null;
  promoTargetBalance: number | null;
  promoQualification: string | null;
  promoPotential: number | null;
  promoFinal: number | null;
}

export interface DealerRecord {
  k: DealerKPI;
  raw: Array<[string, string, string | number | null]>;
  ms: Array<[string, string | number | null]>;
  mst: Record<string, string | number | null>;
}

export interface PortalMeta {
  title: string;
  version: string;
  workbook: string;
  snapshot: string;
  dealerCount: number;
  growthRates: number[];
  qdThresholds: number[];
  qdRates: Record<string, number[]>;
  sourceSheets: string[];
}

export interface SampleDealer {
  code: string;
  opco: string;
  district: string;
}

export interface PortalInfo {
  title: string;
  snapshot: string;
  dealerCount: number;
  sourceSheets: string[];
  sampleDealers: SampleDealer[];
  customPasscodeEnabled: boolean;
}

export interface SimResult {
  v: number;
  qr: number;
  gr: number;
  tier: number;
  quantity: number;
  growth: number;
  total: number;
}

export type PortalSectionId =
  | 'overview'
  | 'missing'
  | 'coach'
  | 'schemes'
  | 'payouts'
  | 'simulator'
  | 'milestones'
  | 'all';
