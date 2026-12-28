import dayjs from 'dayjs';
import { INITIAL_INVOICES } from './mockData';
import {
  INITIAL_PAYMENT_TRANSACTIONS,
  INITIAL_INSURANCE_PROVIDERS,
  INITIAL_INSURANCE_CLAIMS,
  EXPENSE_CATEGORIES,
  INITIAL_EXPENSES,
  INITIAL_REFUNDS,
  INITIAL_SERVICE_CATALOG,
  INITIAL_TAX_CONFIG,
  INITIAL_FINANCE_FOLLOWUPS,
  INITIAL_FINANCE_AUDIT_LOGS,
} from './mockFinanceData';

const d = (offset) => dayjs().add(offset, 'day').format('YYYY-MM-DD');

export { EXPENSE_CATEGORIES };

/**
 * Normalize seeded payment transactions with explicit failed & insurance settlement records
 * so every Finance workspace operates against coherent, double-count-safe demonstration entities.
 */
export function buildFinanceSeedData() {
  const normalizedTxns = INITIAL_PAYMENT_TRANSACTIONS.map((txn) => {
    // Reconcile TPA settled claim CLM-7002 cleanly as Verified instead of Pending
    if (txn.id === 'TXN-9007' && txn.reference === 'TPA-STAR-884210') {
      return {
        ...txn,
        status: 'Verified',
        claimId: 'CLM-7002',
        reference: 'TPA-CLM-7002',
        notes: 'Verified TPA NEFT settlement for claim CLM-7002 (Star Health)',
      };
    }
    return { ...txn };
  });

  // Include a clean failed gateway attempt sample & processed refund transaction matching RFD-4001
  const seedExtraTxns = [
    {
      id: 'TXN-9014',
      invoiceId: 'INV-8011',
      patientId: 'PAT-1015',
      department: 'General Medicine',
      amount: 14070,
      method: 'UPI',
      reference: 'UPI-FAIL-772104',
      date: d(-1),
      type: 'Payment Attempt',
      status: 'Failed',
      failureReason: 'UPI daily issuer limit exceeded at patient bank',
      recordedBy: 'Billing Counter #1',
      notes: 'Failed UPI attempt; invoice balance remains unpaid',
    },
    {
      id: 'TXN-9015',
      invoiceId: 'INV-8009',
      patientId: 'PAT-1005',
      department: 'Pediatrics',
      amount: 450,
      method: 'UPI',
      reference: 'RFD-REF-4001',
      originalTransactionId: 'TXN-9008',
      refundId: 'RFD-4001',
      date: d(-1),
      type: 'Refund',
      status: 'Verified',
      recordedBy: 'Finance Controller',
      notes: 'Completed refund transaction linked to TXN-9008 (Duplicate throat swab reversal)',
    },
  ];

  // Normalize invoice status labels consistently (`Pending` unpaid treated cleanly as `Unpaid` where paidAmount === 0 and not overdue)
  const normalizedInvoices = INITIAL_INVOICES.map((inv) => ({ ...inv }));

  return {
    invoices: normalizedInvoices,
    paymentTransactions: [...seedExtraTxns.reverse(), ...normalizedTxns],
    insuranceProviders: INITIAL_INSURANCE_PROVIDERS.map((p) => ({ ...p })),
    insuranceClaims: INITIAL_INSURANCE_CLAIMS.map((c) => ({ ...c })),
    expenses: INITIAL_EXPENSES.map((e) => ({ ...e })),
    refunds: INITIAL_REFUNDS.map((r) => ({ ...r })),
    serviceCatalog: INITIAL_SERVICE_CATALOG.map((s) => ({ ...s })),
    taxConfig: { ...INITIAL_TAX_CONFIG },
    paymentFollowUps: INITIAL_FINANCE_FOLLOWUPS.map((f) => ({ ...f })),
    financeAuditLogs: INITIAL_FINANCE_AUDIT_LOGS.map((l) => ({ ...l })),
  };
}
