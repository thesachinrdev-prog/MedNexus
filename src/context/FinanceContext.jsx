import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from 'react';
import dayjs from 'dayjs';
import { calculateInvoiceTotals, generateNextId } from '../utils/formatters';
import {
  aggregateDepartmentRevenue,
  aggregateFinancialMetrics,
  aggregatePaymentMethods,
  aggregatePeriodComparisons,
  buildCollectionsSummary,
  buildRevenueVsExpenseSeries,
  getRefundableAmount,
  getRefundedTotalForInvoice,
} from '../services/financeCalculations';
import {
  loadFinanceState,
  resetFinanceStorage,
  saveFinanceState,
} from '../services/financeStorage';
import { buildFinanceSeedData } from '../data/financeSeedData';

export const FinanceContext = createContext(null);

export const FINANCE_ACTIONS = {
  HYDRATE: 'HYDRATE',
  CREATE_INVOICE: 'CREATE_INVOICE',
  UPDATE_INVOICE: 'UPDATE_INVOICE',
  CANCEL_INVOICE: 'CANCEL_INVOICE',
  DELETE_INVOICE: 'DELETE_INVOICE',
  RECORD_PAYMENT: 'RECORD_PAYMENT',
  RECORD_ADVANCE_PAYMENT: 'RECORD_ADVANCE_PAYMENT',
  VERIFY_TRANSACTION: 'VERIFY_TRANSACTION',
  MARK_TRANSACTION_FAILED: 'MARK_TRANSACTION_FAILED',
  CREATE_CLAIM: 'CREATE_CLAIM',
  UPDATE_CLAIM_STATUS: 'UPDATE_CLAIM_STATUS',
  ADD_EXPENSE: 'ADD_EXPENSE',
  UPDATE_EXPENSE: 'UPDATE_EXPENSE',
  APPROVE_EXPENSE: 'APPROVE_EXPENSE',
  MARK_EXPENSE_PAID: 'MARK_EXPENSE_PAID',
  DELETE_EXPENSE: 'DELETE_EXPENSE',
  REQUEST_REFUND: 'REQUEST_REFUND',
  PROCESS_REFUND: 'PROCESS_REFUND',
  LOG_FOLLOW_UP: 'LOG_FOLLOW_UP',
  ADD_SERVICE_ITEM: 'ADD_SERVICE_ITEM',
  UPDATE_SERVICE_ITEM: 'UPDATE_SERVICE_ITEM',
  UPDATE_TAX_CONFIG: 'UPDATE_TAX_CONFIG',
  PUSH_AUDIT: 'PUSH_AUDIT',
  RESET_DEMO_DATA: 'RESET_DEMO_DATA',
};

function appendAudit(logs = [], action, target, detail, actor = 'Finance Controller') {
  return [
    {
      id: `AUD-${Date.now().toString().slice(-4)}-${Math.floor(Math.random() * 90 + 10)}`,
      action,
      target,
      actor,
      timestamp: dayjs().format('YYYY-MM-DD HH:mm'),
      detail,
    },
    ...(logs || []),
  ];
}

function resolveInvoicePaymentStatus(paidAmount, totalAmount, existingStatus) {
  if (existingStatus === 'Cancelled' || existingStatus === 'Refunded') {
    return existingStatus;
  }
  const total = Number(totalAmount) || 0;
  const paid = Number(paidAmount) || 0;
  if (total > 0 && paid >= total) return 'Paid';
  if (paid > 0) return 'Partially Paid';
  return 'Unpaid';
}

export function financeReducer(state, action) {
  switch (action.type) {
    case FINANCE_ACTIONS.HYDRATE:
      return { ...state, ...action.payload };

    case FINANCE_ACTIONS.RESET_DEMO_DATA:
      return action.payload || buildFinanceSeedData();

    case FINANCE_ACTIONS.CREATE_INVOICE: {
      const { invoice, initialTransaction, auditDetail } = action.payload;
      if (!invoice?.id || state.invoices.some((i) => i.id === invoice.id)) {
        return state;
      }
      return {
        ...state,
        invoices: [invoice, ...state.invoices],
        paymentTransactions: initialTransaction
          ? [initialTransaction, ...state.paymentTransactions]
          : state.paymentTransactions,
        financeAuditLogs: appendAudit(
          state.financeAuditLogs,
          'Invoice Created',
          invoice.id,
          auditDetail
        ),
      };
    }

    case FINANCE_ACTIONS.UPDATE_INVOICE: {
      const { id, patch, totalAmount, paidAmount, paymentStatus } = action.payload;
      const target = state.invoices.find((i) => i.id === id);
      if (!target || target.paymentStatus === 'Cancelled') return state;

      return {
        ...state,
        invoices: state.invoices.map((inv) =>
          inv.id === id
            ? { ...inv, ...patch, totalAmount, paidAmount, paymentStatus }
            : inv
        ),
        financeAuditLogs: appendAudit(
          state.financeAuditLogs,
          'Invoice Modified',
          id,
          `Updated invoice charges/terms. New total ₹${totalAmount.toLocaleString('en-IN')}`
        ),
      };
    }

    case FINANCE_ACTIONS.CANCEL_INVOICE: {
      const { id, reason } = action.payload;
      return {
        ...state,
        invoices: state.invoices.map((inv) =>
          inv.id === id
            ? {
                ...inv,
                paymentStatus: 'Cancelled',
                cancelReason: reason,
                cancelledAt: dayjs().format('YYYY-MM-DD HH:mm'),
              }
            : inv
        ),
        financeAuditLogs: appendAudit(
          state.financeAuditLogs,
          'Invoice Cancelled',
          id,
          `Reason: ${reason}`
        ),
      };
    }

    case FINANCE_ACTIONS.DELETE_INVOICE: {
      const { id } = action.payload;
      return {
        ...state,
        invoices: state.invoices.filter((i) => i.id !== id),
        financeAuditLogs: appendAudit(
          state.financeAuditLogs,
          'Invoice Deleted',
          id,
          'Removed cancelled or draft invoice entry.'
        ),
      };
    }

    case FINANCE_ACTIONS.RECORD_PAYMENT: {
      const { invoiceId, transaction, appliedToInvoice, resolvedMethod } = action.payload;
      if (!transaction?.id) return state;

      // Guard against duplicate transaction IDs or identical active reference on the same invoice
      const isDuplicate = state.paymentTransactions.some(
        (t) =>
          t.id === transaction.id ||
          (transaction.reference &&
            t.invoiceId === invoiceId &&
            t.reference === transaction.reference &&
            t.status !== 'Failed')
      );
      if (isDuplicate) return state;

      const isConfirmed =
        transaction.status === 'Verified' ||
        transaction.status === 'Completed' ||
        transaction.status === 'Advance Credit';

      let nextInvoices = state.invoices;
      if (isConfirmed && invoiceId && appliedToInvoice > 0) {
        nextInvoices = state.invoices.map((inv) => {
          if (inv.id !== invoiceId || inv.paymentStatus === 'Cancelled') return inv;
          const newPaid = Math.min(
            Number(inv.totalAmount) || 0,
            (Number(inv.paidAmount) || 0) + appliedToInvoice
          );
          const nextStatus = resolveInvoicePaymentStatus(
            newPaid,
            inv.totalAmount,
            inv.paymentStatus
          );
          return {
            ...inv,
            paidAmount: newPaid,
            paymentStatus: nextStatus,
            paymentMethod: resolvedMethod || inv.paymentMethod,
          };
        });
      }

      return {
        ...state,
        invoices: nextInvoices,
        paymentTransactions: [transaction, ...state.paymentTransactions],
        financeAuditLogs: appendAudit(
          state.financeAuditLogs,
          transaction.status === 'Failed'
            ? 'Payment Failed'
            : transaction.status === 'Pending'
            ? 'Payment Pending Verification'
            : 'Payment Collected',
          `${transaction.id}${invoiceId ? ` · ${invoiceId}` : ''}`,
          `₹${Number(transaction.amount || 0).toLocaleString('en-IN')} via ${transaction.method} (${transaction.status})`
        ),
      };
    }

    case FINANCE_ACTIONS.RECORD_ADVANCE_PAYMENT: {
      const { transaction, auditDetail } = action.payload;
      if (state.paymentTransactions.some((t) => t.id === transaction.id)) {
        return state;
      }
      return {
        ...state,
        paymentTransactions: [transaction, ...state.paymentTransactions],
        financeAuditLogs: appendAudit(
          state.financeAuditLogs,
          'Advance Deposit',
          transaction.id,
          auditDetail
        ),
      };
    }

    case FINANCE_ACTIONS.VERIFY_TRANSACTION: {
      const { txnId } = action.payload;
      const txn = state.paymentTransactions.find((t) => t.id === txnId);
      if (!txn || txn.status === 'Verified' || txn.status === 'Failed') {
        return state;
      }

      let nextInvoices = state.invoices;
      if (txn.invoiceId && txn.type !== 'Refund') {
        const inv = state.invoices.find((i) => i.id === txn.invoiceId);
        if (inv && inv.paymentStatus !== 'Cancelled') {
          const remaining = Math.max(
            0,
            (Number(inv.totalAmount) || 0) - (Number(inv.paidAmount) || 0)
          );
          const applyAmt = Math.min(remaining, Number(txn.amount) || 0);
          if (applyAmt > 0) {
            const newPaid = (Number(inv.paidAmount) || 0) + applyAmt;
            nextInvoices = state.invoices.map((i) =>
              i.id === inv.id
                ? {
                    ...i,
                    paidAmount: newPaid,
                    paymentStatus: resolveInvoicePaymentStatus(
                      newPaid,
                      i.totalAmount,
                      i.paymentStatus
                    ),
                    paymentMethod: txn.method || i.paymentMethod,
                  }
                : i
            );
          }
        }
      }

      return {
        ...state,
        invoices: nextInvoices,
        paymentTransactions: state.paymentTransactions.map((t) =>
          t.id === txnId ? { ...t, status: 'Verified' } : t
        ),
        financeAuditLogs: appendAudit(
          state.financeAuditLogs,
          'Transaction Verified',
          txnId,
          `Reconciled ₹${Number(txn.amount || 0).toLocaleString('en-IN')} (${txn.method}).`
        ),
      };
    }

    case FINANCE_ACTIONS.MARK_TRANSACTION_FAILED: {
      const { txnId, reason } = action.payload;
      const txn = state.paymentTransactions.find((t) => t.id === txnId);
      if (!txn || txn.status !== 'Pending') return state;

      return {
        ...state,
        paymentTransactions: state.paymentTransactions.map((t) =>
          t.id === txnId
            ? {
                ...t,
                status: 'Failed',
                failureReason: reason || 'Marked failed at reconciliation',
              }
            : t
        ),
        financeAuditLogs: appendAudit(
          state.financeAuditLogs,
          'Payment Marked Failed',
          txnId,
          reason || 'Verification declined without posting revenue.'
        ),
      };
    }

    case FINANCE_ACTIONS.CREATE_CLAIM: {
      const { claim } = action.payload;
      if (state.insuranceClaims.some((c) => c.id === claim.id)) return state;
      return {
        ...state,
        insuranceClaims: [claim, ...state.insuranceClaims],
        financeAuditLogs: appendAudit(
          state.financeAuditLogs,
          'Insurance Claim Created',
          claim.id,
          `Claim ₹${claim.claimedAmount.toLocaleString('en-IN')} filed for ${claim.invoiceId}`
        ),
      };
    }

    case FINANCE_ACTIONS.UPDATE_CLAIM_STATUS: {
      const { claimId, nextStatus, approvedAmount, rejectionReason, settlementTxn, applyAmt } =
        action.payload;
      const target = state.insuranceClaims.find((c) => c.id === claimId);
      if (!target || target.status === 'Settled' || target.status === 'Rejected') {
        return state;
      }

      const nextClaims = state.insuranceClaims.map((c) =>
        c.id === claimId
          ? {
              ...c,
              status: nextStatus,
              approvedAmount: nextStatus === 'Rejected' ? 0 : approvedAmount,
              settledDate: nextStatus === 'Settled' ? dayjs().format('YYYY-MM-DD') : c.settledDate,
              rejectionReason:
                nextStatus === 'Rejected'
                  ? rejectionReason || 'Policy exclusion'
                  : c.rejectionReason,
            }
          : c
      );

      let nextInvoices = state.invoices;
      let nextTxns = state.paymentTransactions;

      if (nextStatus === 'Settled' && settlementTxn && applyAmt > 0) {
        const duplicateSettlement = state.paymentTransactions.some(
          (t) =>
            t.claimId === claimId ||
            t.reference === `TPA-${claimId}`
        );
        if (!duplicateSettlement) {
          nextTxns = [settlementTxn, ...state.paymentTransactions];
          nextInvoices = state.invoices.map((inv) => {
            if (inv.id !== target.invoiceId || inv.paymentStatus === 'Cancelled') return inv;
            const newPaid = Math.min(
              Number(inv.totalAmount) || 0,
              (Number(inv.paidAmount) || 0) + applyAmt
            );
            return {
              ...inv,
              paidAmount: newPaid,
              paymentStatus: resolveInvoicePaymentStatus(
                newPaid,
                inv.totalAmount,
                inv.paymentStatus
              ),
              paymentMethod: 'Insurance',
            };
          });
        }
      }

      return {
        ...state,
        insuranceClaims: nextClaims,
        invoices: nextInvoices,
        paymentTransactions: nextTxns,
        financeAuditLogs: appendAudit(
          state.financeAuditLogs,
          'Claim Status Updated',
          claimId,
          `Moved ${claimId} to ${nextStatus}${approvedAmount ? ` (₹${approvedAmount.toLocaleString('en-IN')})` : ''}`
        ),
      };
    }

    case FINANCE_ACTIONS.ADD_EXPENSE: {
      const { expense } = action.payload;
      if (state.expenses.some((e) => e.id === expense.id)) return state;
      return {
        ...state,
        expenses: [expense, ...state.expenses],
        financeAuditLogs: appendAudit(
          state.financeAuditLogs,
          'Expense Logged',
          expense.id,
          `${expense.title} · ₹${expense.amount.toLocaleString('en-IN')} (${expense.category})`
        ),
      };
    }

    case FINANCE_ACTIONS.UPDATE_EXPENSE: {
      const { id, patch } = action.payload;
      return {
        ...state,
        expenses: state.expenses.map((e) =>
          e.id === id ? { ...e, ...patch, amount: Number(patch.amount ?? e.amount) || 0 } : e
        ),
        financeAuditLogs: appendAudit(
          state.financeAuditLogs,
          'Expense Updated',
          id,
          `Modified expense voucher ${patch.title || id}`
        ),
      };
    }

    case FINANCE_ACTIONS.APPROVE_EXPENSE: {
      const { id, approvalStatus, paymentStatus } = action.payload;
      return {
        ...state,
        expenses: state.expenses.map((e) => {
          if (e.id !== id) return e;
          const nextPaymentStatus =
            approvalStatus === 'Rejected'
              ? 'Cancelled'
              : paymentStatus || e.paymentStatus || 'Pending';
          return {
            ...e,
            approvalStatus,
            paymentStatus: nextPaymentStatus,
          };
        }),
        financeAuditLogs: appendAudit(
          state.financeAuditLogs,
          'Expense Approval',
          id,
          `Marked expense ${approvalStatus}${paymentStatus ? ` · Payment ${paymentStatus}` : ''}`
        ),
      };
    }

    case FINANCE_ACTIONS.MARK_EXPENSE_PAID: {
      const { id } = action.payload;
      const target = state.expenses.find((e) => e.id === id);
      if (!target || target.approvalStatus !== 'Approved') return state;
      return {
        ...state,
        expenses: state.expenses.map((e) =>
          e.id === id ? { ...e, paymentStatus: 'Paid' } : e
        ),
        financeAuditLogs: appendAudit(
          state.financeAuditLogs,
          'Expense Disbursed',
          id,
          `Disbursed ₹${target.amount.toLocaleString('en-IN')} to ${target.vendor}`
        ),
      };
    }

    case FINANCE_ACTIONS.DELETE_EXPENSE: {
      const { id } = action.payload;
      return {
        ...state,
        expenses: state.expenses.filter((e) => e.id !== id),
        financeAuditLogs: appendAudit(
          state.financeAuditLogs,
          'Expense Deleted',
          id,
          'Removed hospital expense entry.'
        ),
      };
    }

    case FINANCE_ACTIONS.REQUEST_REFUND: {
      const { refund } = action.payload;
      if (state.refunds.some((r) => r.id === refund.id)) return state;
      return {
        ...state,
        refunds: [refund, ...state.refunds],
        financeAuditLogs: appendAudit(
          state.financeAuditLogs,
          'Refund Requested',
          refund.id,
          `₹${refund.amount.toLocaleString('en-IN')} against ${refund.invoiceId}: ${refund.reason}`
        ),
      };
    }

    case FINANCE_ACTIONS.PROCESS_REFUND: {
      const { refundId, nextStatus, approvedBy, refundTxn, markInvoiceRefunded, invoiceId } =
        action.payload;
      const target = state.refunds.find((r) => r.id === refundId);
      if (!target || target.status !== 'Pending') return state;

      const isCompleted = nextStatus === 'Processed' || nextStatus === 'Approved';
      const duplicateTxn =
        isCompleted &&
        state.paymentTransactions.some((t) => t.refundId === refundId);

      const nextRefunds = state.refunds.map((r) =>
        r.id === refundId
          ? {
              ...r,
              status: nextStatus,
              processedDate: isCompleted ? dayjs().format('YYYY-MM-DD') : r.processedDate,
              approvedBy: approvedBy || r.approvedBy,
            }
          : r
      );

      let nextInvoices = state.invoices;
      if (isCompleted && markInvoiceRefunded && invoiceId) {
        nextInvoices = state.invoices.map((i) =>
          i.id === invoiceId ? { ...i, paymentStatus: 'Refunded' } : i
        );
      }

      return {
        ...state,
        refunds: nextRefunds,
        invoices: nextInvoices,
        paymentTransactions:
          isCompleted && refundTxn && !duplicateTxn
            ? [refundTxn, ...state.paymentTransactions]
            : state.paymentTransactions,
        financeAuditLogs: appendAudit(
          state.financeAuditLogs,
          `Refund ${nextStatus}`,
          `${refundId} · ${target.invoiceId}`,
          `₹${target.amount.toLocaleString('en-IN')} (${target.reason})`
        ),
      };
    }

    case FINANCE_ACTIONS.LOG_FOLLOW_UP: {
      const { entry } = action.payload;
      return {
        ...state,
        paymentFollowUps: [entry, ...state.paymentFollowUps],
        financeAuditLogs: appendAudit(
          state.financeAuditLogs,
          'Follow-Up Logged',
          entry.invoiceId,
          `${entry.channel}: ${entry.note}`
        ),
      };
    }

    case FINANCE_ACTIONS.ADD_SERVICE_ITEM: {
      const { item } = action.payload;
      return {
        ...state,
        serviceCatalog: [item, ...state.serviceCatalog],
        financeAuditLogs: appendAudit(
          state.financeAuditLogs,
          'Tariff Added',
          item.code || item.id,
          `${item.name} · ₹${item.unitPrice.toLocaleString('en-IN')}`
        ),
      };
    }

    case FINANCE_ACTIONS.UPDATE_SERVICE_ITEM: {
      const { id, patch } = action.payload;
      return {
        ...state,
        serviceCatalog: state.serviceCatalog.map((s) =>
          s.id === id
            ? { ...s, ...patch, unitPrice: Number(patch.unitPrice ?? s.unitPrice) || 0 }
            : s
        ),
        financeAuditLogs: appendAudit(
          state.financeAuditLogs,
          'Tariff Updated',
          id,
          `Updated tariff for ${patch.name || id} (historical invoices preserved).`
        ),
      };
    }

    case FINANCE_ACTIONS.UPDATE_TAX_CONFIG: {
      return {
        ...state,
        taxConfig: { ...state.taxConfig, ...action.payload },
        financeAuditLogs: appendAudit(
          state.financeAuditLogs,
          'Tax & Rules Updated',
          'TAX-CONFIG',
          'Updated GST / discount / credit policy thresholds.'
        ),
      };
    }

    case FINANCE_ACTIONS.PUSH_AUDIT: {
      const { actName, target, detail, actor } = action.payload;
      return {
        ...state,
        financeAuditLogs: appendAudit(state.financeAuditLogs, actName, target, detail, actor),
      };
    }

    default:
      return state;
  }
}

export function FinanceProvider({ children }) {
  const [state, dispatch] = useReducer(financeReducer, undefined, loadFinanceState);
  const stateRef = useRef(state);
  stateRef.current = state;

  const bridgeRef = useRef({
    addToast: null,
    pushActivity: null,
    getPatientById: null,
  });

  const registerHospitalBridge = useCallback((bridge) => {
    bridgeRef.current = { ...bridgeRef.current, ...bridge };
  }, []);

  useEffect(() => {
    saveFinanceState(state);
  }, [state]);

  const notify = useCallback((msg, type = 'info', title) => {
    bridgeRef.current?.addToast?.(msg, type, title);
  }, []);

  const recordActivity = useCallback((type, title, desc) => {
    bridgeRef.current?.pushActivity?.(type, title, desc);
  }, []);

  const resolvePatientName = useCallback(
    (patientId) => bridgeRef.current?.getPatientById?.(patientId)?.fullName || patientId,
    []
  );

  const createInvoice = useCallback(
    (data) => {
      const cur = stateRef.current;
      const prefix = cur.taxConfig?.invoicePrefix || 'INV';
      const id = generateNextId(prefix, cur.invoices, 8001);
      const { totalAmount } = calculateInvoiceTotals(data.items, data.taxPercent, data.discount);
      const paidAmount = Math.min(totalAmount, Math.max(0, Number(data.paidAmount) || 0));
      const paymentStatus = resolveInvoicePaymentStatus(paidAmount, totalAmount);

      const newInvoice = {
        ...data,
        id,
        billingType: data.billingType || 'OP',
        department: data.department || 'General Medicine',
        invoiceDate: data.invoiceDate || dayjs().format('YYYY-MM-DD'),
        dueDate:
          data.dueDate ||
          dayjs(data.invoiceDate || dayjs())
            .add(cur.taxConfig?.paymentTermsDays || 3, 'day')
            .format('YYYY-MM-DD'),
        totalAmount,
        paidAmount,
        paymentStatus,
      };

      let initialTransaction = null;
      if (paidAmount > 0) {
        const txnId = generateNextId('TXN', cur.paymentTransactions, 9001);
        initialTransaction = {
          id: txnId,
          invoiceId: id,
          patientId: data.patientId,
          department: newInvoice.department,
          amount: paidAmount,
          method: data.paymentMethod || 'UPI',
          reference: data.paymentReference || `POS-${Date.now().toString().slice(-6)}`,
          date: newInvoice.invoiceDate,
          type: paidAmount >= totalAmount ? 'Full Payment' : 'Partial Payment',
          status: 'Verified',
          recordedBy: 'Finance Desk',
          notes: `Initial collection at invoice creation (${id})`,
        };
      }

      const patName = resolvePatientName(data.patientId);
      dispatch({
        type: FINANCE_ACTIONS.CREATE_INVOICE,
        payload: {
          invoice: newInvoice,
          initialTransaction,
          auditDetail: `Issued ${newInvoice.billingType} invoice ₹${totalAmount.toLocaleString('en-IN')} for ${patName}`,
        },
      });

      recordActivity(
        'payment',
        'Invoice generated',
        `${id} created for ${patName} (₹${totalAmount.toLocaleString('en-IN')})`
      );
      notify(`Invoice ${id} created successfully.`, 'success', 'Invoice Generated');
      return newInvoice;
    },
    [notify, recordActivity, resolvePatientName]
  );

  const updateInvoice = useCallback(
    (id, data) => {
      const cur = stateRef.current;
      const existing = cur.invoices.find((i) => i.id === id);
      if (!existing || existing.paymentStatus === 'Cancelled') {
        notify('Cancelled or missing invoices cannot be modified.', 'error', 'Action Blocked');
        return false;
      }
      const { totalAmount } = calculateInvoiceTotals(data.items, data.taxPercent, data.discount);
      const paidAmount = Math.min(totalAmount, Math.max(0, Number(data.paidAmount) || 0));
      const paymentStatus = resolveInvoicePaymentStatus(paidAmount, totalAmount, data.paymentStatus);

      dispatch({
        type: FINANCE_ACTIONS.UPDATE_INVOICE,
        payload: { id, patch: data, totalAmount, paidAmount, paymentStatus },
      });
      notify(`Invoice ${id} updated.`, 'success');
      return true;
    },
    [notify]
  );

  const cancelInvoice = useCallback(
    (id, reason = 'Cancelled by finance desk') => {
      dispatch({ type: FINANCE_ACTIONS.CANCEL_INVOICE, payload: { id, reason } });
      notify(`Invoice ${id} cancelled.`, 'info', 'Invoice Cancelled');
    },
    [notify]
  );

  const deleteInvoice = useCallback(
    (id) => {
      dispatch({ type: FINANCE_ACTIONS.DELETE_INVOICE, payload: { id } });
      notify(`Invoice ${id} deleted.`, 'info');
    },
    [notify]
  );

  const recordPayment = useCallback(
    (id, amountToPay, paymentMethod, options = {}) => {
      const cur = stateRef.current;
      const inv = cur.invoices.find((i) => i.id === id);
      if (!inv) {
        notify(`Referenced invoice ${id} does not exist.`, 'error', 'Invalid Reference');
        return null;
      }
      if (inv.paymentStatus === 'Cancelled') {
        notify('Cannot record payment against a cancelled invoice.', 'error', 'Action Blocked');
        return null;
      }
      const numericAmount = Number(amountToPay);
      if (!numericAmount || numericAmount <= 0) {
        notify('Please enter a valid payment amount greater than ₹0.', 'error', 'Invalid Amount');
        return null;
      }

      const desiredStatus = options.status || 'Verified';
      const remaining = Math.max(
        0,
        (Number(inv.totalAmount) || 0) - (Number(inv.paidAmount) || 0)
      );

      if (desiredStatus !== 'Failed' && numericAmount > remaining && !options.allowAdvance) {
        notify(
          `Payment cannot exceed remaining balance of ₹${remaining.toLocaleString('en-IN')}.`,
          'error',
          'Balance Exceeded'
        );
        return null;
      }

      const resolvedMethod = paymentMethod || inv.paymentMethod || 'UPI';
      const refCode =
        options.reference ||
        `${resolvedMethod.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-6)}`;

      const duplicate = cur.paymentTransactions.some(
        (t) =>
          (options.claimId && t.claimId === options.claimId) ||
          (refCode &&
            t.invoiceId === id &&
            t.reference === refCode &&
            t.status !== 'Failed')
      );
      if (duplicate) {
        notify(
          `Duplicate transaction reference ${refCode} detected for ${id}.`,
          'error',
          'Duplicate Prevented'
        );
        return null;
      }

      const appliedToInvoice = desiredStatus === 'Failed' || desiredStatus === 'Pending'
        ? 0
        : Math.min(remaining, numericAmount);
      const advanceSurplus =
        desiredStatus === 'Failed' || desiredStatus === 'Pending'
          ? 0
          : Math.max(0, numericAmount - remaining);
      const newPaid = Math.min(
        Number(inv.totalAmount) || 0,
        (Number(inv.paidAmount) || 0) + appliedToInvoice
      );

      const txnId = generateNextId('TXN', cur.paymentTransactions, 9001);
      const txnDate = options.date || dayjs().format('YYYY-MM-DD');

      const transaction = {
        id: txnId,
        invoiceId: id,
        patientId: inv.patientId,
        department: inv.department || 'General Medicine',
        amount: numericAmount,
        method: resolvedMethod,
        reference: refCode,
        claimId: options.claimId || undefined,
        date: txnDate,
        type:
          desiredStatus === 'Failed'
            ? 'Payment Attempt'
            : advanceSurplus > 0
            ? 'Advance Payment'
            : newPaid >= inv.totalAmount
            ? 'Full Payment'
            : 'Partial Payment',
        status: desiredStatus,
        failureReason: desiredStatus === 'Failed' ? options.failureReason || 'Gateway declined' : undefined,
        recordedBy: options.recordedBy || 'Finance Desk',
        notes:
          options.notes ||
          (desiredStatus === 'Failed'
            ? `Failed payment attempt recorded for ${id}`
            : advanceSurplus > 0
            ? `Invoice settled + ₹${advanceSurplus.toLocaleString('en-IN')} advance credit`
            : `Payment recorded for ${id}`),
      };

      dispatch({
        type: FINANCE_ACTIONS.RECORD_PAYMENT,
        payload: {
          invoiceId: id,
          transaction,
          appliedToInvoice,
          resolvedMethod,
        },
      });

      if (desiredStatus === 'Failed') {
        notify(`Logged failed payment attempt ${txnId} for ${id}.`, 'warning', 'Payment Failed');
      } else if (desiredStatus === 'Pending') {
        notify(
          `Payment ${txnId} logged as Pending verification (not yet added to collections).`,
          'info',
          'Verification Pending'
        );
      } else {
        const patName = resolvePatientName(inv.patientId);
        recordActivity(
          'payment',
          'Payment received',
          `₹${numericAmount.toLocaleString('en-IN')} via ${resolvedMethod} for ${id} (${patName})`
        );
        notify(
          `Payment of ₹${numericAmount.toLocaleString('en-IN')} recorded for ${id}.`,
          'success',
          'Payment Recorded'
        );
      }

      return transaction;
    },
    [notify, recordActivity, resolvePatientName]
  );

  const recordAdvancePayment = useCallback(
    ({ patientId, amount, method = 'UPI', reference = '', department = 'General Medicine', notes = '' }) => {
      const cur = stateRef.current;
      const numericAmount = Number(amount);
      if (!patientId || !numericAmount || numericAmount <= 0) {
        notify('Select a patient and enter a valid advance amount.', 'error');
        return null;
      }
      const txnId = generateNextId('TXN', cur.paymentTransactions, 9001);
      const transaction = {
        id: txnId,
        invoiceId: null,
        patientId,
        department,
        amount: numericAmount,
        method,
        reference: reference || `ADV-${Date.now().toString().slice(-6)}`,
        date: dayjs().format('YYYY-MM-DD'),
        type: 'Advance Payment',
        status: 'Advance Credit',
        recordedBy: 'Finance Desk',
        notes: notes || 'Patient advance deposit credit',
      };
      const patName = resolvePatientName(patientId);
      dispatch({
        type: FINANCE_ACTIONS.RECORD_ADVANCE_PAYMENT,
        payload: {
          transaction,
          auditDetail: `₹${numericAmount.toLocaleString('en-IN')} advance recorded for ${patName}`,
        },
      });
      notify(
        `Advance payment ${txnId} of ₹${numericAmount.toLocaleString('en-IN')} recorded.`,
        'success',
        'Advance Credit'
      );
      return transaction;
    },
    [notify, resolvePatientName]
  );

  const verifyTransaction = useCallback(
    (txnId) => {
      const txn = stateRef.current.paymentTransactions.find((t) => t.id === txnId);
      if (!txn || txn.status === 'Verified' || txn.status === 'Failed') return false;
      dispatch({ type: FINANCE_ACTIONS.VERIFY_TRANSACTION, payload: { txnId } });
      notify(`Transaction ${txnId} verified & reconciled into collections.`, 'success');
      return true;
    },
    [notify]
  );

  const markTransactionFailed = useCallback(
    (txnId, reason = 'Settlement verification failed') => {
      const txn = stateRef.current.paymentTransactions.find((t) => t.id === txnId);
      if (!txn || txn.status !== 'Pending') return false;
      dispatch({
        type: FINANCE_ACTIONS.MARK_TRANSACTION_FAILED,
        payload: { txnId, reason },
      });
      notify(`Transaction ${txnId} marked as Failed.`, 'warning');
      return true;
    },
    [notify]
  );

  const createInsuranceClaim = useCallback(
    (data) => {
      const cur = stateRef.current;
      const inv = cur.invoices.find((i) => i.id === data.invoiceId);
      if (!inv || inv.paymentStatus === 'Cancelled') {
        notify('Select a valid active invoice for the insurance claim.', 'error');
        return null;
      }
      const id = generateNextId('CLM', cur.insuranceClaims, 7001);
      const prov = cur.insuranceProviders.find((p) => p.id === data.providerId);
      const claim = {
        ...data,
        id,
        patientId: inv.patientId,
        providerName: prov?.name || data.providerName || 'Insurance TPA',
        claimedAmount: Number(data.claimedAmount) || 0,
        approvedAmount: Number(data.approvedAmount) || 0,
        coveragePercent: Number(data.coveragePercent) || 80,
        submittedDate: data.submittedDate || dayjs().format('YYYY-MM-DD'),
        status: data.status || 'Submitted',
        rejectionReason: '',
      };
      dispatch({ type: FINANCE_ACTIONS.CREATE_CLAIM, payload: { claim } });
      notify(`Insurance claim ${id} submitted.`, 'success', 'Claim Filed');
      return claim;
    },
    [notify]
  );

  const updateInsuranceClaimStatus = useCallback(
    (claimId, nextStatus, { approvedAmount, rejectionReason } = {}) => {
      const cur = stateRef.current;
      const target = cur.insuranceClaims.find((c) => c.id === claimId);
      if (!target) return false;
      if (target.status === 'Settled' || target.status === 'Rejected') {
        notify(
          `Claim ${claimId} is already ${target.status} and cannot be processed again.`,
          'error',
          'Transition Blocked'
        );
        return false;
      }

      const numericApproved =
        approvedAmount !== undefined
          ? Number(approvedAmount) || 0
          : nextStatus === 'Settled' || nextStatus === 'Approved'
          ? target.approvedAmount || target.claimedAmount
          : target.approvedAmount;

      let settlementTxn = null;
      let applyAmt = 0;

      if (nextStatus === 'Settled' && numericApproved > 0 && target.invoiceId) {
        const alreadySettled = cur.paymentTransactions.some(
          (t) => t.claimId === claimId || t.reference === `TPA-${claimId}`
        );
        if (alreadySettled) {
          notify(`Settlement for ${claimId} is already recorded.`, 'error', 'Duplicate Blocked');
          return false;
        }
        const inv = cur.invoices.find((i) => i.id === target.invoiceId);
        if (inv && inv.paymentStatus !== 'Cancelled') {
          const remaining = Math.max(
            0,
            (Number(inv.totalAmount) || 0) - (Number(inv.paidAmount) || 0)
          );
          applyAmt = Math.min(remaining, numericApproved);
          if (applyAmt > 0) {
            const txnId = generateNextId('TXN', cur.paymentTransactions, 9001);
            settlementTxn = {
              id: txnId,
              invoiceId: inv.id,
              patientId: inv.patientId,
              department: inv.department || 'General Medicine',
              amount: applyAmt,
              method: 'Insurance',
              reference: `TPA-${claimId}`,
              claimId,
              date: dayjs().format('YYYY-MM-DD'),
              type: applyAmt >= remaining ? 'Full Payment' : 'Partial Payment',
              status: 'Verified',
              recordedBy: 'Insurance Desk',
              notes: `Insurance settlement for claim ${claimId} (${target.providerName})`,
            };
          }
        }
      }

      dispatch({
        type: FINANCE_ACTIONS.UPDATE_CLAIM_STATUS,
        payload: {
          claimId,
          nextStatus,
          approvedAmount: numericApproved,
          rejectionReason,
          settlementTxn,
          applyAmt,
        },
      });
      notify(`Claim ${claimId} updated to ${nextStatus}.`, 'success');
      return true;
    },
    [notify]
  );

  const addExpense = useCallback(
    (data) => {
      const cur = stateRef.current;
      const numericAmount = Number(data.amount) || 0;
      if (!data.title?.trim() || numericAmount <= 0) {
        notify('Expense title and positive amount are required.', 'error');
        return null;
      }
      const id = generateNextId('EXP', cur.expenses, 5001);
      const approvalStatus = data.approvalStatus || 'Pending';
      const paymentStatus =
        approvalStatus === 'Approved' ? data.paymentStatus || 'Pending' : 'Pending';

      const expense = {
        ...data,
        id,
        amount: numericAmount,
        date: data.date || dayjs().format('YYYY-MM-DD'),
        approvalStatus,
        paymentStatus,
        recurring: Boolean(data.recurring),
      };
      dispatch({ type: FINANCE_ACTIONS.ADD_EXPENSE, payload: { expense } });
      notify(`Expense ${id} recorded.`, 'success', 'Expense Added');
      return expense;
    },
    [notify]
  );

  const updateExpense = useCallback(
    (id, data) => {
      dispatch({ type: FINANCE_ACTIONS.UPDATE_EXPENSE, payload: { id, patch: data } });
      notify(`Expense ${id} updated.`, 'success');
    },
    [notify]
  );

  const approveExpense = useCallback(
    (id, approvalStatus = 'Approved', paymentStatus) => {
      dispatch({
        type: FINANCE_ACTIONS.APPROVE_EXPENSE,
        payload: { id, approvalStatus, paymentStatus },
      });
      notify(`Expense ${id} marked ${approvalStatus}.`, 'info');
    },
    [notify]
  );

  const markExpensePaid = useCallback(
    (id) => {
      const target = stateRef.current.expenses.find((e) => e.id === id);
      if (!target || target.approvalStatus !== 'Approved') {
        notify('Expense must be Approved before marking Paid.', 'error', 'Approval Required');
        return false;
      }
      dispatch({ type: FINANCE_ACTIONS.MARK_EXPENSE_PAID, payload: { id } });
      notify(`Expense ${id} disbursed and included in operating expenditure.`, 'success');
      return true;
    },
    [notify]
  );

  const deleteExpense = useCallback(
    (id) => {
      dispatch({ type: FINANCE_ACTIONS.DELETE_EXPENSE, payload: { id } });
      notify(`Expense ${id} deleted.`, 'info');
    },
    [notify]
  );

  const requestRefund = useCallback(
    (data) => {
      const cur = stateRef.current;
      const inv = cur.invoices.find((i) => i.id === data.invoiceId);
      const maxEligible = getRefundableAmount(inv, cur.refunds, true);
      const amt = Number(data.amount) || 0;
      if (!inv || amt <= 0 || amt > maxEligible) {
        notify(
          `Refund request cannot exceed eligible refundable amount of ₹${maxEligible.toLocaleString('en-IN')}.`,
          'error',
          'Refund Limit Exceeded'
        );
        return null;
      }
      const id = generateNextId('RFD', cur.refunds, 4001);
      const linkedTxn =
        cur.paymentTransactions.find((t) => t.id === data.transactionId) ||
        cur.paymentTransactions.find(
          (t) =>
            t.invoiceId === inv.id &&
            t.type !== 'Refund' &&
            (t.status === 'Verified' || t.status === 'Completed')
        );

      const refund = {
        ...data,
        id,
        transactionId: linkedTxn?.id || data.transactionId || 'Counter Receipt',
        patientId: inv.patientId,
        amount: amt,
        requestedDate: data.requestedDate || dayjs().format('YYYY-MM-DD'),
        processedDate: '',
        status: 'Pending',
        approvedBy: '',
      };
      dispatch({ type: FINANCE_ACTIONS.REQUEST_REFUND, payload: { refund } });
      notify(`Refund request ${id} submitted (pending approval).`, 'success', 'Refund Requested');
      return refund;
    },
    [notify]
  );

  const processRefund = useCallback(
    (refundId, nextStatus, approvedBy = 'Finance Controller') => {
      const cur = stateRef.current;
      const target = cur.refunds.find((r) => r.id === refundId);
      if (!target || target.status !== 'Pending') {
        notify(`Refund ${refundId} has already been processed.`, 'error', 'Duplicate Prevented');
        return false;
      }
      const inv = cur.invoices.find((i) => i.id === target.invoiceId);
      const isCompleted = nextStatus === 'Processed' || nextStatus === 'Approved';

      let refundTxn = null;
      let markInvoiceRefunded = false;

      if (isCompleted) {
        const alreadyRefunded = getRefundedTotalForInvoice(target.invoiceId, cur.refunds);
        const remainingRefundable = Math.max(
          0,
          (Number(inv?.paidAmount) || 0) - alreadyRefunded
        );
        if (target.amount > remainingRefundable) {
          notify(
            `Cannot approve ₹${target.amount.toLocaleString('en-IN')}; only ₹${remainingRefundable.toLocaleString('en-IN')} remains refundable.`,
            'error',
            'Refund Limit Exceeded'
          );
          return false;
        }

        const txnId = generateNextId('TXN', cur.paymentTransactions, 9001);
        refundTxn = {
          id: txnId,
          invoiceId: target.invoiceId,
          patientId: target.patientId,
          department: inv?.department || 'General Medicine',
          amount: Number(target.amount),
          method: target.method || 'UPI',
          reference: `RFD-REF-${refundId.replace(/\D/g, '')}`,
          originalTransactionId: target.transactionId || 'Counter Receipt',
          refundId,
          date: dayjs().format('YYYY-MM-DD'),
          type: 'Refund',
          status: 'Verified',
          recordedBy: approvedBy,
          notes: `Processed refund ${refundId} (${target.reason})`,
        };

        markInvoiceRefunded =
          alreadyRefunded + Number(target.amount) >= (Number(inv?.paidAmount) || 0) &&
          Number(inv?.paidAmount) > 0;
      }

      dispatch({
        type: FINANCE_ACTIONS.PROCESS_REFUND,
        payload: {
          refundId,
          nextStatus,
          approvedBy,
          refundTxn,
          markInvoiceRefunded,
          invoiceId: inv?.id,
        },
      });
      notify(
        `Refund ${refundId} marked ${nextStatus}.`,
        nextStatus === 'Rejected' ? 'info' : 'success'
      );
      return true;
    },
    [notify]
  );

  const logPaymentFollowUp = useCallback(
    (data) => {
      const cur = stateRef.current;
      const id = generateNextId('FUP', cur.paymentFollowUps, 301);
      const entry = {
        ...data,
        id,
        status: data.status || 'Scheduled',
        loggedBy: data.loggedBy || 'Collections Desk',
      };
      dispatch({ type: FINANCE_ACTIONS.LOG_FOLLOW_UP, payload: { entry } });
      notify(`Follow-up logged for ${entry.invoiceId}.`, 'success');
      return entry;
    },
    [notify]
  );

  const addServiceCatalogItem = useCallback(
    (data) => {
      const cur = stateRef.current;
      const id = generateNextId('SRV', cur.serviceCatalog, 101);
      const item = {
        ...data,
        id,
        unitPrice: Number(data.unitPrice) || 0,
        active: data.active !== false,
      };
      dispatch({ type: FINANCE_ACTIONS.ADD_SERVICE_ITEM, payload: { item } });
      notify(`Service tariff ${item.name} added.`, 'success');
      return item;
    },
    [notify]
  );

  const updateServiceCatalogItem = useCallback(
    (id, data) => {
      dispatch({ type: FINANCE_ACTIONS.UPDATE_SERVICE_ITEM, payload: { id, patch: data } });
      notify('Service pricing updated. Historical invoices remain unchanged.', 'success');
    },
    [notify]
  );

  const updateTaxConfig = useCallback(
    (patch) => {
      dispatch({ type: FINANCE_ACTIONS.UPDATE_TAX_CONFIG, payload: patch });
      notify('Tax and discount configuration saved.', 'success');
    },
    [notify]
  );

  const pushFinanceAudit = useCallback((actName, target, detail, actor) => {
    dispatch({
      type: FINANCE_ACTIONS.PUSH_AUDIT,
      payload: { actName, target, detail, actor },
    });
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = resetFinanceStorage();
    dispatch({ type: FINANCE_ACTIONS.RESET_DEMO_DATA, payload: fresh });
    notify('Financial demonstration dataset restored cleanly.', 'info', 'Demo Reset');
    return fresh;
  }, [notify]);

  // Derived centralized selectors shared across all pages & widgets
  const metrics = useMemo(
    () =>
      aggregateFinancialMetrics({
        invoices: state.invoices,
        expenses: state.expenses,
        refunds: state.refunds,
        transactions: state.paymentTransactions,
      }),
    [state.invoices, state.expenses, state.refunds, state.paymentTransactions]
  );

  const collections = useMemo(
    () =>
      buildCollectionsSummary({
        transactions: state.paymentTransactions,
        invoices: state.invoices,
        refunds: state.refunds,
      }),
    [state.paymentTransactions, state.invoices, state.refunds]
  );

  const departmentRevenue = useMemo(
    () => aggregateDepartmentRevenue(state.invoices, state.paymentTransactions),
    [state.invoices, state.paymentTransactions]
  );

  const paymentMethodAnalytics = useMemo(
    () => aggregatePaymentMethods(state.paymentTransactions, state.invoices),
    [state.paymentTransactions, state.invoices]
  );

  const monthlySeries = useMemo(
    () =>
      buildRevenueVsExpenseSeries({
        invoices: state.invoices,
        expenses: state.expenses,
        transactions: state.paymentTransactions,
        refunds: state.refunds,
        period: '12m',
      }),
    [state.invoices, state.expenses, state.paymentTransactions, state.refunds]
  );

  const periodComparisons = useMemo(
    () => aggregatePeriodComparisons(metrics, monthlySeries),
    [metrics, monthlySeries]
  );

  const value = useMemo(
    () => ({
      ...state,
      payments: state.paymentTransactions,
      transactions: state.paymentTransactions,
      collections,
      metrics,
      departmentRevenue,
      paymentMethodAnalytics,
      periodComparisons,
      createInvoice,
      updateInvoice,
      cancelInvoice,
      deleteInvoice,
      recordPayment,
      recordAdvancePayment,
      verifyTransaction,
      markTransactionFailed,
      createInsuranceClaim,
      updateInsuranceClaimStatus,
      addExpense,
      updateExpense,
      approveExpense,
      markExpensePaid,
      deleteExpense,
      requestRefund,
      processRefund,
      logPaymentFollowUp,
      addServiceCatalogItem,
      updateServiceCatalogItem,
      updateTaxConfig,
      pushFinanceAudit,
      resetDemoData,
      registerHospitalBridge,
    }),
    [
      state,
      collections,
      metrics,
      departmentRevenue,
      paymentMethodAnalytics,
      periodComparisons,
      createInvoice,
      updateInvoice,
      cancelInvoice,
      deleteInvoice,
      recordPayment,
      recordAdvancePayment,
      verifyTransaction,
      markTransactionFailed,
      createInsuranceClaim,
      updateInsuranceClaimStatus,
      addExpense,
      updateExpense,
      approveExpense,
      markExpensePaid,
      deleteExpense,
      requestRefund,
      processRefund,
      logPaymentFollowUp,
      addServiceCatalogItem,
      updateServiceCatalogItem,
      updateTaxConfig,
      pushFinanceAudit,
      resetDemoData,
      registerHospitalBridge,
    ]
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}
