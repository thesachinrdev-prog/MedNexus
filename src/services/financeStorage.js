import { buildFinanceSeedData } from '../data/financeSeedData';

export const FINANCE_STORAGE_VERSION = 2;
export const FINANCE_STORAGE_KEY = 'mednexus_finance_v2';
const LEGACY_FINANCE_KEYS = ['mednexus_finance_state_v1', 'mednexus_finance_v1'];

const REQUIRED_ARRAY_KEYS = [
  'invoices',
  'paymentTransactions',
  'insuranceProviders',
  'insuranceClaims',
  'expenses',
  'refunds',
  'serviceCatalog',
  'paymentFollowUps',
  'financeAuditLogs',
];

function hydrateValidState(candidate, fallbackSeed) {
  if (!candidate || typeof candidate !== 'object') return null;

  const result = { ...fallbackSeed };
  for (const key of REQUIRED_ARRAY_KEYS) {
    if (Array.isArray(candidate[key])) {
      // Preserve valid non-empty arrays (or empty array except core invoices)
      if (key === 'invoices' && candidate[key].length === 0) {
        return null;
      }
      result[key] = candidate[key];
    }
  }

  if (candidate.taxConfig && typeof candidate.taxConfig === 'object') {
    result.taxConfig = { ...fallbackSeed.taxConfig, ...candidate.taxConfig };
  }

  return result;
}

export function loadFinanceState() {
  const seed = buildFinanceSeedData();
  if (typeof window === 'undefined' || !window.localStorage) {
    return seed;
  }

  try {
    const rawV2 = window.localStorage.getItem(FINANCE_STORAGE_KEY);
    if (rawV2) {
      const parsedV2 = JSON.parse(rawV2);
      const dataPayload = parsedV2?.version === FINANCE_STORAGE_VERSION ? parsedV2.data : parsedV2;
      const hydrated = hydrateValidState(dataPayload, seed);
      if (hydrated) return hydrated;
    }

    // Safe migration path from v1 storage keys if present
    for (const legacyKey of LEGACY_FINANCE_KEYS) {
      const rawV1 = window.localStorage.getItem(legacyKey);
      if (rawV1) {
        const parsedV1 = JSON.parse(rawV1);
        const hydratedV1 = hydrateValidState(parsedV1, seed);
        if (hydratedV1) {
          saveFinanceState(hydratedV1);
          return hydratedV1;
        }
      }
    }
  } catch {
    // Corrupted localStorage entries recover cleanly to curated demonstration defaults
  }

  return seed;
}

export function saveFinanceState(state) {
  if (typeof window === 'undefined' || !window.localStorage || !state) return false;
  try {
    const payload = {
      version: FINANCE_STORAGE_VERSION,
      updatedAt: new Date().toISOString(),
      data: {
        invoices: state.invoices || [],
        paymentTransactions: state.paymentTransactions || [],
        insuranceProviders: state.insuranceProviders || [],
        insuranceClaims: state.insuranceClaims || [],
        expenses: state.expenses || [],
        refunds: state.refunds || [],
        serviceCatalog: state.serviceCatalog || [],
        taxConfig: state.taxConfig || {},
        paymentFollowUps: state.paymentFollowUps || [],
        financeAuditLogs: state.financeAuditLogs || [],
      },
    };
    window.localStorage.setItem(FINANCE_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function resetFinanceStorage() {
  const freshSeed = buildFinanceSeedData();
  saveFinanceState(freshSeed);
  return freshSeed;
}
