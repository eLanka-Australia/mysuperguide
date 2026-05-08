export type EofyInput = {
  income: number;
  employerContributions: number;
  extraContributions: number;
};

export type EofyResult = {
  concessionalCap: number;
  totalConcessionalContributions: number;
  remainingCap: number;
  estimatedTaxSaving: number;
  warning: string | null;
};

export function calculateEofyContribution(input: EofyInput): EofyResult {
  const concessionalCap = 30000;

  const totalConcessionalContributions =
    input.employerContributions + input.extraContributions;

  const remainingCap = concessionalCap - totalConcessionalContributions;

  const marginalTaxRate = estimateMarginalTaxRate(input.income);
  const contributionsTaxRate = 0.15;

  const estimatedTaxSaving =
    remainingCap > 0
      ? remainingCap * (marginalTaxRate - contributionsTaxRate)
      : 0;

  return {
    concessionalCap,
    totalConcessionalContributions,
    remainingCap,
    estimatedTaxSaving: Math.max(0, Math.round(estimatedTaxSaving)),
    warning:
      remainingCap < 0
        ? "You may have exceeded the concessional contributions cap."
        : null,
  };
}

function estimateMarginalTaxRate(income: number): number {
  if (income <= 18200) return 0;
  if (income <= 45000) return 0.16;
  if (income <= 135000) return 0.3;
  if (income <= 190000) return 0.37;
  return 0.45;
}