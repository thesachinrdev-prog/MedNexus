import { useMemo } from 'react';
import { useHospital } from '../context/HospitalContext';
import { resolveDateRange } from '../utils/analytics/dateRangeUtils';
import {
  buildFinancialSeries,
  computeFinancialAnalytics,
  computeOperationalAnalytics,
} from '../services/analytics/analyticsEngine';

export function useHospitalAnalytics({
  preset = 'all',
  customStart = '',
  customEnd = '',
  compareMode = 'prev-period',
  granularity = 'monthly',
} = {}) {
  const hospital = useHospital();

  const dateWindow = useMemo(
    () =>
      resolveDateRange({
        preset,
        customStart,
        customEnd,
        compareMode,
      }),
    [preset, customStart, customEnd, compareMode]
  );

  const financial = useMemo(
    () =>
      computeFinancialAnalytics({
        invoices: hospital.invoices,
        paymentTransactions: hospital.paymentTransactions,
        expenses: hospital.expenses,
        refunds: hospital.refunds,
        insuranceClaims: hospital.insuranceClaims,
        dateWindow,
      }),
    [
      hospital.invoices,
      hospital.paymentTransactions,
      hospital.expenses,
      hospital.refunds,
      hospital.insuranceClaims,
      dateWindow,
    ]
  );

  const financialSeries = useMemo(
    () =>
      buildFinancialSeries({
        invoices: hospital.invoices,
        paymentTransactions: hospital.paymentTransactions,
        expenses: hospital.expenses,
        refunds: hospital.refunds,
        granularity,
        startDate: dateWindow.startDate,
        endDate: dateWindow.endDate,
      }),
    [
      hospital.invoices,
      hospital.paymentTransactions,
      hospital.expenses,
      hospital.refunds,
      granularity,
      dateWindow.startDate,
      dateWindow.endDate,
    ]
  );

  const operational = useMemo(
    () =>
      computeOperationalAnalytics({
        patients: hospital.patients,
        doctors: hospital.doctors,
        appointments: hospital.appointments,
        opVisits: hospital.opVisits,
        admissions: hospital.admissions,
        wards: hospital.wards,
        beds: hospital.beds,
        allocationHistory: hospital.allocationHistory,
        labRequests: hospital.labRequests,
        medicines: hospital.medicines,
        pharmacyTransactions: hospital.pharmacyTransactions,
        prescriptions: hospital.prescriptions,
        dateWindow,
      }),
    [
      hospital.patients,
      hospital.doctors,
      hospital.appointments,
      hospital.opVisits,
      hospital.admissions,
      hospital.wards,
      hospital.beds,
      hospital.allocationHistory,
      hospital.labRequests,
      hospital.medicines,
      hospital.pharmacyTransactions,
      hospital.prescriptions,
      dateWindow,
    ]
  );

  return {
    dateWindow,
    financial,
    financialSeries,
    operational,
    hospital,
  };
}
