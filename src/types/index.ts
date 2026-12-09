export type LanguageCode = 'en' | 'hi' | 'mr';

export type CropCategory = 'grain' | 'pulse' | 'oilseed' | 'vegetable' | 'cash_crop' | 'spice';

export interface Crop {
  id: string;
  slug: string;
  category: CropCategory;
  unit: 'quintal';
  grades: string[];
  typicalYieldNote: string;
}

export interface Mandi {
  id: string;
  name: string;
  state: string;
  district: string;
  address: string;
  pinCode: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  indicativeTransportPerQuintal: number;
  indicativeLoadingPerQuintal: number;
  indicativeMarketFeePct: number;
  marketHours: string;
  marketDays: string[];
  facilities: string[];
  supportedCropIds: string[];
}

export interface MandiPriceEntry {
  id: string;
  mandiId: string;
  cropId: string;
  date: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  arrivalsQuintals: number | null;
  grade: string | null;
  previousModalPrice: number;
  updatedAt: string;
  sourceType: 'sample';
}

export interface DailyPricePoint {
  date: string;
  minPrice: number;
  modalPrice: number;
  maxPrice: number;
  arrivalsQuintals: number;
}

export interface PriceTrendRecord {
  mandiId: string;
  cropId: string;
  points: DailyPricePoint[];
}

export type TrendTimeframe = 'daily' | 'weekly' | 'monthly';

export interface ProfitCalculationInput {
  cropId: string;
  mandiId: string;
  quantityQuintals: number;
  sellingPricePerQuintal: number;
  transportationExpense: number;
  loadingUnloadingExpense: number;
  otherDeductions: number;
}

export interface ProfitCalculationResult {
  grossRevenue: number;
  totalExpenses: number;
  estimatedNetRevenue: number;
  netRealizationPerQuintal: number;
  expenseSharePct: number;
  netMarginPct: number;
  breakdown: {
    transportation: number;
    loadingUnloading: number;
    otherDeductions: number;
  };
}

export interface ValidationIssue {
  field: string;
  messageKey: string;
}

export interface UserPreferences {
  language: LanguageCode;
  preferredState: string;
  preferredDistrict: string;
  preferredCropId: string;
  savedMandiIds: string[];
  savedCropIds: string[];
  priceDropAlerts: boolean;
  weeklySummaryEnabled: boolean;
}

export interface BrowserTestCaseResult {
  id: string;
  suite: string;
  name: string;
  status: 'passed' | 'failed' | 'skipped';
  durationMs: number;
  errorMessage?: string;
  assertions: number;
}

export interface BrowserTestSuiteRun {
  executedAt: string;
  environment: 'browser_runtime';
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  durationMs: number;
  results: BrowserTestCaseResult[];
}

export type AuditCategoryId =
  'codeQuality' | 'security' | 'efficiency' | 'testing' | 'accessibility' | 'problemAlignment';

export type AuditCheckStatus = 'pass' | 'warn' | 'fail' | 'not_assessed';

export interface AuditCheckItem {
  id: string;
  category: AuditCategoryId;
  title: string;
  status: AuditCheckStatus;
  pointsAwarded: number;
  maxPoints: number;
  evidence: string;
  source: 'cli_tool' | 'static_scan' | 'runtime_test' | 'verification';
  recommendation?: string;
}

export interface AuditCategorySummary {
  id: AuditCategoryId;
  label: string;
  score: number;
  maxScore: number;
  checks: AuditCheckItem[];
}

export interface CliAuditSnapshot {
  generatedAt: string;
  commitStage: 'baseline' | 'final';
  vitest: {
    executed: boolean;
    total: number;
    passed: number;
    failed: number;
    skipped: number;
    durationMs: number;
    testFiles: number;
  };
  typecheck: {
    executed: boolean;
    passed: boolean;
    errorCount: number;
  };
  eslint: {
    executed: boolean;
    errorCount: number;
    warningCount: number;
  };
  npmAudit: {
    executed: boolean;
    critical: number;
    high: number;
    moderate: number;
    low: number;
    note?: string;
  };
  build: {
    executed: boolean;
    passed: boolean;
    totalDistKb: number;
    largestChunkKb: number;
    chunks: { name: string; sizeKb: number }[];
  };
  securityScan: {
    dangerouslySetInnerHtmlCount: number;
    evalUsageCount: number;
    hardcodedSecretMatches: number;
    externalBlankLinksWithoutRelCount: number;
  };
  accessibilityCheck: {
    axeTestedRoutes: number;
    axeViolations: number;
  };
  initialBaseline?: {
    recordedAt: string;
    totalScore: number;
    categoryScores: Record<AuditCategoryId, number>;
    findings: string[];
  };
  categories: AuditCategorySummary[];
  totalScore: number;
  maxScore: number;
  limitations: string[];
}
