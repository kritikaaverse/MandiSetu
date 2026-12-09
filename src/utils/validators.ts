import { MAX_SAFE_INPUT_VALUE } from '../config/defaults';
import type { ProfitCalculationInput, ValidationIssue } from '../types';

export function parseSafeNonNegativeNumber(raw: string): number {
  const trimmed = raw.trim();
  if (trimmed === '') return NaN;
  const num = Number(trimmed);
  if (!Number.isFinite(num)) return NaN;
  return num;
}

export function validateProfitInput(input: ProfitCalculationInput): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const maxVal = MAX_SAFE_INPUT_VALUE;

  if (!input.cropId.trim()) {
    issues.push({ field: 'cropId', messageKey: 'validation.cropRequired' });
  }
  if (!input.mandiId.trim()) {
    issues.push({ field: 'mandiId', messageKey: 'validation.mandiRequired' });
  }

  if (!Number.isFinite(input.quantityQuintals) || input.quantityQuintals <= 0) {
    issues.push({ field: 'quantityQuintals', messageKey: 'validation.quantityPositive' });
  } else if (input.quantityQuintals > maxVal) {
    issues.push({ field: 'quantityQuintals', messageKey: 'validation.valueTooLarge' });
  }

  if (!Number.isFinite(input.sellingPricePerQuintal) || input.sellingPricePerQuintal <= 0) {
    issues.push({ field: 'sellingPricePerQuintal', messageKey: 'validation.pricePositive' });
  } else if (input.sellingPricePerQuintal > maxVal) {
    issues.push({ field: 'sellingPricePerQuintal', messageKey: 'validation.valueTooLarge' });
  }

  const expenseFields: Array<{ key: keyof ProfitCalculationInput; label: string }> = [
    { key: 'transportationExpense', label: 'transportationExpense' },
    { key: 'loadingUnloadingExpense', label: 'loadingUnloadingExpense' },
    { key: 'otherDeductions', label: 'otherDeductions' },
  ];

  for (const { key, label } of expenseFields) {
    const val = input[key] as number;
    if (!Number.isFinite(val) || val < 0) {
      issues.push({ field: label, messageKey: 'validation.nonNegative' });
    } else if (val > maxVal) {
      issues.push({ field: label, messageKey: 'validation.valueTooLarge' });
    }
  }

  return issues;
}
