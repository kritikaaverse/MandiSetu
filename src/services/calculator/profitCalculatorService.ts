import type {
  Mandi,
  ProfitCalculationInput,
  ProfitCalculationResult,
  ValidationIssue,
} from '../../types';
import { validateProfitInput } from '../../utils/validators';

export interface ProfitComputationResponse {
  valid: boolean;
  issues: ValidationIssue[];
  result: ProfitCalculationResult | null;
}

export function calculateProfit(input: ProfitCalculationInput): ProfitComputationResponse {
  const issues = validateProfitInput(input);
  if (issues.length > 0 || input.quantityQuintals <= 0) {
    return { valid: false, issues, result: null };
  }

  const grossRevenue = input.quantityQuintals * input.sellingPricePerQuintal;
  const totalExpenses =
    input.transportationExpense + input.loadingUnloadingExpense + input.otherDeductions;
  const estimatedNetRevenue = grossRevenue - totalExpenses;
  const netRealizationPerQuintal = estimatedNetRevenue / input.quantityQuintals;

  const expenseSharePct = grossRevenue > 0 ? (totalExpenses / grossRevenue) * 100 : 0;
  const netMarginPct = grossRevenue > 0 ? (estimatedNetRevenue / grossRevenue) * 100 : 0;

  return {
    valid: true,
    issues: [],
    result: {
      grossRevenue,
      totalExpenses,
      estimatedNetRevenue,
      netRealizationPerQuintal,
      expenseSharePct,
      netMarginPct,
      breakdown: {
        transportation: input.transportationExpense,
        loadingUnloading: input.loadingUnloadingExpense,
        otherDeductions: input.otherDeductions,
      },
    },
  };
}

export function estimateDefaultExpensesForMandi(
  mandi: Mandi,
  quantityQuintals: number,
  modalPrice: number,
): {
  transportationExpense: number;
  loadingUnloadingExpense: number;
  otherDeductions: number;
} {
  const safeQty = Math.max(1, Number.isFinite(quantityQuintals) ? quantityQuintals : 1);
  const safePrice = Math.max(0, Number.isFinite(modalPrice) ? modalPrice : 0);

  const transportationExpense = Math.round(mandi.indicativeTransportPerQuintal * safeQty);
  const loadingUnloadingExpense = Math.round(mandi.indicativeLoadingPerQuintal * safeQty);
  const otherDeductions = Math.round((safeQty * safePrice * mandi.indicativeMarketFeePct) / 100);

  return {
    transportationExpense,
    loadingUnloadingExpense,
    otherDeductions,
  };
}
