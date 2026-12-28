import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CreditCard, CheckCircle2, Eye, Download, Printer, Receipt, ShieldCheck } from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { useUser } from '../../../context/UserContext';
import PageHeader from '../../../components/common/PageHeader';
import Badge from '../../../components/common/Badge';
import Modal from '../../../components/common/Modal';
import { calculateInvoiceTotals, formatDate, formatINR } from '../../../utils/formatters';
import {
  CARD,
  INPUT,
  LABEL,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  PatientReveal,
  PatientFilterBar,
  EmptyMessage,
} from '../patientUi';

export default function PatientBilling() {
  const { activePatientId } = useUser();
  const {
    patients,
    settings,
    invoices,
    paymentTransactions = [],
    insuranceClaims = [],
    insuranceProviders = [],
    recordPayment,
    addToast,
  } = useHospital();

  const [searchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');
  const [billingSection, setBillingSection] = useState(
    requestedTab === 'history' || requestedTab === 'insurance' ? requestedTab : 'invoices'
  );

  useEffect(() => {
    if (requestedTab === 'history' || requestedTab === 'insurance' || requestedTab === 'invoices') {
      setBillingSection(requestedTab);
    } else if (!requestedTab) {
      setBillingSection('invoices');
    }
  }, [requestedTab]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [viewInv, setViewInv] = useState(null);
  const [payInv, setPayInv] = useState(null);
  const [method, setMethod] = useState('UPI');

  const patient = patients.find((p) => p.id === activePatientId);

  const myInvoices = useMemo(
    () =>
      invoices
        .filter((invoice) => invoice.patientId === activePatientId)
        .sort((a, b) => (b.invoiceDate || '').localeCompare(a.invoiceDate || '')),
    [invoices, activePatientId]
  );

  const myTransactions = useMemo(
    () =>
      paymentTransactions
        .filter((t) => t.patientId === activePatientId)
        .sort((a, b) => (b.date || '').localeCompare(a.date || '')),
    [paymentTransactions, activePatientId]
  );

  const myClaims = useMemo(
    () =>
      insuranceClaims
        .filter((c) => c.patientId === activePatientId)
        .sort((a, b) => (b.submittedDate || '').localeCompare(a.submittedDate || '')),
    [insuranceClaims, activePatientId]
  );

  const filteredInvoices = useMemo(() => {
    if (statusFilter === 'All') return myInvoices;
    return myInvoices.filter((inv) => inv.paymentStatus === statusFilter);
  }, [myInvoices, statusFilter]);

  const metrics = useMemo(() => {
    const totalBilled = myInvoices.reduce((sum, inv) => sum + (Number(inv.totalAmount) || 0), 0);
    const totalPaid = myInvoices.reduce((sum, inv) => sum + (Number(inv.paidAmount) || 0), 0);
    const totalDue = myInvoices.reduce(
      (sum, inv) => sum + Math.max(0, (Number(inv.totalAmount) || 0) - (Number(inv.paidAmount) || 0)),
      0
    );
    const pendingList = myInvoices.filter(
      (inv) => (Number(inv.totalAmount) || 0) - (Number(inv.paidAmount) || 0) > 0
    );
    const recentTransactions = myInvoices
      .filter((inv) => (Number(inv.paidAmount) || 0) > 0)
      .slice(0, 5);

    return {
      totalBilled,
      totalPaid,
      totalDue,
      pendingCount: pendingList.length,
      firstPending: pendingList[0] || null,
      recentTransactions,
    };
  }, [myInvoices]);

  const downloadInvoicePDF = (inv) => {
    const doc = new jsPDF();
    const totals = calculateInvoiceTotals(inv.items || [], inv.taxPercent || 0, inv.discount || 0);
    const due = Math.max(0, (Number(inv.totalAmount) || 0) - (Number(inv.paidAmount) || 0));

    doc.setFontSize(16);
    doc.setTextColor(23, 43, 58);
    doc.text(settings?.hospitalName || 'MedNexus Medical Centre', 14, 20);

    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    doc.text(settings?.address || 'Madurai, Tamil Nadu', 14, 26);
    doc.text(`GSTIN: ${settings?.gstin || '33AABCM4821F1Z5'}   |   Invoice: ${inv.id}`, 14, 32);
    doc.text(`Issued: ${formatDate(inv.invoiceDate)}   |   Department: ${inv.department}`, 14, 38);
    doc.text(`Patient: ${patient?.fullName || inv.patientId} (${inv.patientId})`, 14, 44);

    autoTable(doc, {
      startY: 51,
      head: [['Description', 'Category', 'Qty', 'Unit Price', 'Line Total']],
      body: (inv.items || []).map((item) => [
        item.description,
        item.category || 'Medical Service',
        item.quantity,
        `INR ${Number(item.unitPrice).toLocaleString('en-IN')}`,
        `INR ${(Number(item.quantity) * Number(item.unitPrice)).toLocaleString('en-IN')}`,
      ]),
      styles: { fontSize: 9 },
      headStyles: { fillColor: [20, 127, 128] },
    });

    const y = (doc.lastAutoTable?.finalY || 95) + 10;
    doc.setFontSize(10);
    doc.setTextColor(23, 43, 58);
    doc.text(`Subtotal: INR ${totals.subtotal.toLocaleString('en-IN')}`, 14, y);
    doc.text(`Tax (${inv.taxPercent || 0}%): INR ${totals.taxAmount.toLocaleString('en-IN')}`, 14, y + 6);
    doc.text(`Total Paid: INR ${(Number(inv.paidAmount) || 0).toLocaleString('en-IN')}`, 14, y + 12);
    doc.setFontSize(11);
    doc.text(`Balance Due: INR ${due.toLocaleString('en-IN')} (${inv.paymentStatus})`, 14, y + 20);

    doc.save(`MedNexus-${inv.id}.pdf`);
    addToast(`Downloaded statement ${inv.id}.pdf`, 'success', 'Statement Ready');
  };

  return (
    <PatientReveal className="space-y-6">
      <PageHeader
        title="Billing & Payments"
        subtitle="Review outstanding balances, settled transactions, and itemized hospital statements."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Healthcare-Fintech Balance Card */}
        <div className="lg:col-span-5 rounded-[14px] bg-[#0F2433] border border-[#1E3B4E] p-6 text-white flex flex-col justify-between shadow-[0_12px_32px_-14px_rgba(15,36,51,0.45)]">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5EEAD4]">
                Outstanding Balance
              </p>
              <span className="text-[11px] text-[#94A3B8]">
                {metrics.pendingCount > 0
                  ? `${metrics.pendingCount} unpaid`
                  : 'Settled'}
              </span>
            </div>
            <p className="text-[34px] font-semibold tracking-[-0.03em] text-white tabular-nums leading-none mt-3">
              {formatINR(metrics.totalDue)}
            </p>
            <p className="text-xs text-[#94A3B8] mt-2">
              {metrics.pendingCount > 0
                ? `${metrics.pendingCount} hospital statement${metrics.pendingCount > 1 ? 's' : ''} awaiting settlement`
                : 'All hospital invoices are settled'}
            </p>
          </div>

          {metrics.firstPending && (
            <button
              type="button"
              onClick={() => setPayInv(metrics.firstPending)}
              className="mt-5 inline-flex items-center justify-center gap-2 h-10 px-4 rounded-[10px] bg-[#147F80] hover:bg-[#199596] text-white text-xs font-semibold transition-colors w-fit"
            >
              <CreditCard className="w-3.5 h-3.5" />
              Pay {metrics.firstPending.id} (
              {formatINR(
                Math.max(0, metrics.firstPending.totalAmount - metrics.firstPending.paidAmount)
              )}
              )
            </button>
          )}
        </div>

        {/* Summary Metrics Grid */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className={`${CARD} p-5 flex flex-col justify-between`}>
            <p className="text-xs font-medium text-[#64748B]">Total Paid</p>
            <div>
              <p className="text-2xl font-semibold text-[#16A37A] mt-2 tabular-nums">
                {formatINR(metrics.totalPaid)}
              </p>
              <p className="text-[11px] text-[#64748B] mt-1">Applied to account</p>
            </div>
          </div>

          <div className={`${CARD} p-5 flex flex-col justify-between`}>
            <p className="text-xs font-medium text-[#64748B]">Total Billed</p>
            <div>
              <p className="text-2xl font-semibold text-[#172B3A] mt-2 tabular-nums">
                {formatINR(metrics.totalBilled)}
              </p>
              <p className="text-[11px] text-[#64748B] mt-1">
                Across {myInvoices.length} invoice{myInvoices.length === 1 ? '' : 's'}
              </p>
            </div>
          </div>

          <div className={`${CARD} p-5 flex flex-col justify-between`}>
            <p className="text-xs font-medium text-[#64748B]">Pending Statements</p>
            <div>
              <p
                className={`text-2xl font-semibold mt-2 tabular-nums ${
                  metrics.pendingCount > 0 ? 'text-[#E5A23C]' : 'text-[#16A37A]'
                }`}
              >
                {metrics.pendingCount}
              </p>
              <p className="text-[11px] text-[#64748B] mt-1">
                {metrics.pendingCount > 0 ? 'Action needed' : 'Up to date'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <PatientFilterBar
        tabs={[
          { id: 'invoices', label: 'Invoices & Summary', count: myInvoices.length },
          { id: 'history', label: 'Payment History', count: myTransactions.length },
          { id: 'insurance', label: 'Insurance & Claims', count: myClaims.length },
        ]}
        activeId={billingSection}
        onChange={setBillingSection}
      />

      {billingSection === 'history' ? (
        <div className={`${CARD} overflow-hidden`}>
          <div className="px-5 py-4 border-b border-[#E5EDF1]">
            <h2 className="text-[15px] font-semibold text-[#172B3A]">Verified Payment History</h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Complete ledger of settled receipts and transaction references synced with Hospital Finance
            </p>
          </div>
          {myTransactions.length === 0 ? (
            <EmptyMessage
              icon={Receipt}
              title="No payment transactions recorded"
              description="Settled invoice receipts and transaction references will appear here."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
                  <tr>
                    <th className="px-5 py-3">Transaction Ref</th>
                    <th className="px-4 py-3">Invoice</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Method</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F6F9]">
                  {myTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-[#FAFBFC]">
                      <td className="px-5 py-3 font-mono font-semibold text-[#147F80]">{tx.id}</td>
                      <td className="px-4 py-3 font-mono text-[#172B3A]">{tx.invoiceId}</td>
                      <td className="px-4 py-3 text-[#64748B]">{formatDate(tx.date)}</td>
                      <td className="px-4 py-3 text-[#172B3A]">{tx.department}</td>
                      <td className="px-4 py-3 text-[#64748B]">{tx.method}</td>
                      <td className="px-4 py-3 text-right font-semibold text-[#159B76] tabular-nums">
                        {formatINR(tx.amount)}
                      </td>
                      <td className="px-5 py-3">
                        <Badge status={tx.status || 'Completed'} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : billingSection === 'insurance' ? (
        <div className={`${CARD} overflow-hidden`}>
          <div className="px-5 py-4 border-b border-[#E5EDF1]">
            <h2 className="text-[15px] font-semibold text-[#172B3A]">Insurance Coverage &amp; Claims</h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Cashless &amp; reimbursement claim records synchronized with hospital TPA desk
            </p>
          </div>
          {myClaims.length === 0 ? (
            <EmptyMessage
              icon={ShieldCheck}
              title="No active insurance claims on file"
              description="Accepted TPA panels at MedNexus: Star Health, HDFC ERGO, ICICI Lombard, and CGHS."
            />
          ) : (
            <div className="divide-y divide-[#F1F6F9]">
              {myClaims.map((claim) => {
                const provider = insuranceProviders.find((p) => p.id === claim.providerId);
                return (
                  <div
                    key={claim.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAFBFC]"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-[#147F80]">
                          {claim.id}
                        </span>
                        <Badge status={claim.status} />
                      </div>
                      <p className="text-sm font-semibold text-[#172B3A] mt-1">
                        {provider?.name || claim.providerName || 'Hospital Insurance Partner'}
                      </p>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        Policy {claim.policyNumber || 'On file'} · Submitted {formatDate(claim.submittedDate)} · Linked Invoice {claim.invoiceId}
                      </p>
                    </div>
                    <div className="text-left sm:text-right tabular-nums">
                      <p className="text-[11px] text-[#64748B]">Claimed / Approved</p>
                      <p className="text-sm font-semibold text-[#172B3A]">
                        {formatINR(claim.claimedAmount || claim.claimAmount)} ·{' '}
                        <span className="text-[#159B76]">
                          {formatINR(claim.approvedAmount || 0)} approved
                        </span>
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 bg-white rounded-xl border border-[#E5EDF1] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5EDF1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-semibold text-[#172B3A]">Invoice History</h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Itemized hospital billing statements
              </p>
            </div>

            <div className="inline-flex rounded-md border border-[#E5EDF1] bg-[#FAFBFC] p-0.5 text-xs">
              {['All', 'Paid', 'Partially Paid', 'Pending', 'Overdue'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded font-medium transition-colors ${
                    statusFilter === st
                      ? 'bg-white text-[#172B3A] shadow-sm'
                      : 'text-[#64748B] hover:text-[#172B3A]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {filteredInvoices.length === 0 ? (
            <EmptyMessage
              icon={Receipt}
              title="No matching invoices"
              description="Adjust the status filter or check back once statements are generated."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
                  <tr>
                    <th className="px-5 py-3">Invoice ID</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Description</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F6F9]">
                  {filteredInvoices.map((inv) => {
                    const due = Math.max(
                      0,
                      (Number(inv.totalAmount) || 0) - (Number(inv.paidAmount) || 0)
                    );
                    const primaryDesc =
                      inv.items?.[0]?.description || `${inv.department} Services`;

                    return (
                      <tr key={inv.id} className="hover:bg-[#FAFBFC] transition-colors">
                        <td className="px-5 py-3.5 font-mono font-semibold text-[#147F80] whitespace-nowrap">
                          {inv.id}
                        </td>
                        <td className="px-4 py-3.5 text-[#64748B] whitespace-nowrap">
                          {formatDate(inv.invoiceDate)}
                        </td>
                        <td className="px-4 py-3.5 min-w-[180px]">
                          <p className="font-medium text-[#172B3A] truncate max-w-[220px]">
                            {primaryDesc}
                          </p>
                          <p className="text-[11px] text-[#64748B]">
                            {inv.department} · {(inv.items || []).length} line item
                            {(inv.items || []).length === 1 ? '' : 's'}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap tabular-nums">
                          <p className="font-semibold text-[#172B3A]">
                            {formatINR(inv.totalAmount)}
                          </p>
                          {due > 0 && (
                            <p className="text-[10.5px] text-[#D99A35] font-medium">
                              Due {formatINR(due)}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <Badge status={inv.paymentStatus} />
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setViewInv(inv)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#FAFBFC] text-[11.5px] font-medium text-[#172B3A]"
                            >
                              <Eye className="w-3.5 h-3.5 text-[#147F80]" />
                              View
                            </button>
                            {due > 0 && (
                              <button
                                type="button"
                                onClick={() => setPayInv(inv)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[11.5px] font-medium"
                              >
                                Pay
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="xl:col-span-4 bg-white rounded-xl border border-[#E5EDF1] p-5">
          <h2 className="text-[15px] font-semibold text-[#172B3A]">Recent Transactions</h2>
          <p className="text-xs text-[#64748B] mt-0.5">Payments applied to your account</p>

          {metrics.recentTransactions.length === 0 ? (
            <p className="text-xs text-[#64748B] py-8 text-center">
              No completed payment transactions recorded yet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-[#F1F6F9]">
              {metrics.recentTransactions.map((tx) => (
                <div
                  key={`tx-${tx.id}`}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#172B3A] truncate">
                      {tx.id} · {tx.department}
                    </p>
                    <p className="text-[11px] text-[#64748B] mt-0.5">
                      {formatDate(tx.invoiceDate)} · {tx.paymentMethod || 'UPI'}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-semibold text-[#159B70] tabular-nums">
                      {formatINR(tx.paidAmount)}
                    </p>
                    <p className="text-[10.5px] text-[#64748B]">{tx.paymentStatus}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      )}

      <Modal
        isOpen={Boolean(viewInv)}
        onClose={() => setViewInv(null)}
        title={`Hospital Statement · ${viewInv?.id || ''}`}
        subtitle={
          viewInv
            ? `${viewInv.department} · Issued ${formatDate(viewInv.invoiceDate)}`
            : ''
        }
        size="md"
        footer={
          viewInv && (
            <>
              <button
                type="button"
                onClick={() => downloadInvoicePDF(viewInv)}
                className={SECONDARY_BUTTON}
              >
                <Download className="w-3.5 h-3.5 text-[#147F80]" />
                Download PDF
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className={SECONDARY_BUTTON}
              >
                <Printer className="w-3.5 h-3.5" />
                Print
              </button>
              {Math.max(0, viewInv.totalAmount - viewInv.paidAmount) > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const target = viewInv;
                    setViewInv(null);
                    setPayInv(target);
                  }}
                  className={PRIMARY_BUTTON}
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  Pay Balance
                </button>
              )}
            </>
          )
        }
      >
        {viewInv && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] text-xs space-y-2">
              <div className="flex items-start justify-between gap-2 pb-2 border-b border-[#E5EDF1]">
                <div>
                  <p className="font-semibold text-[#172B3A]">
                    {settings?.hospitalName || 'MedNexus Medical Centre'}
                  </p>
                  <p className="text-[11px] text-[#64748B]">
                    {settings?.address || 'Madurai, Tamil Nadu'}
                  </p>
                </div>
                <Badge status={viewInv.paymentStatus} />
              </div>
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <p className="font-medium text-[#172B3A]">
                  Patient: {patient?.fullName || viewInv.patientId} ({viewInv.patientId})
                </p>
                <p className="text-[#64748B]">Method: {viewInv.paymentMethod || 'Pending'}</p>
              </div>
            </div>

            <div className="border border-[#E5EDF1] rounded-lg overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[#64748B]">
                  <tr>
                    <th className="px-3.5 py-2.5 font-medium">Service Description</th>
                    <th className="px-3.5 py-2.5 font-medium text-right">Qty</th>
                    <th className="px-3.5 py-2.5 font-medium text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F6F9]">
                  {(viewInv.items || []).map((item, idx) => (
                    <tr key={`${item.description}-${idx}`}>
                      <td className="px-3.5 py-2.5">
                        <p className="font-medium text-[#172B3A]">{item.description}</p>
                        {item.category && (
                          <p className="text-[10.5px] text-[#64748B]">{item.category}</p>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 text-right text-[#64748B] tabular-nums">
                        {item.quantity}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-semibold text-[#172B3A] tabular-nums">
                        {formatINR(item.quantity * item.unitPrice)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {(() => {
              const totals = calculateInvoiceTotals(
                viewInv.items || [],
                viewInv.taxPercent || 0,
                viewInv.discount || 0
              );
              const due = Math.max(0, viewInv.totalAmount - viewInv.paidAmount);
              return (
                <div className="p-3.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#64748B]">
                    <span>Subtotal</span>
                    <span className="tabular-nums">{formatINR(totals.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#64748B]">
                    <span>Tax ({viewInv.taxPercent || 0}%)</span>
                    <span className="tabular-nums">{formatINR(totals.taxAmount)}</span>
                  </div>
                  {(viewInv.discount || 0) > 0 && (
                    <div className="flex justify-between text-[#159B70]">
                      <span>Discount</span>
                      <span className="tabular-nums">- {formatINR(viewInv.discount)}</span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-[#E5EDF1] flex justify-between font-semibold text-[#172B3A]">
                    <span>Total Billed</span>
                    <span className="tabular-nums">{formatINR(viewInv.totalAmount)}</span>
                  </div>
                  <div className="flex justify-between text-[#159B70]">
                    <span>Paid to Date</span>
                    <span className="tabular-nums">{formatINR(viewInv.paidAmount)}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-[#172B3A]">
                    <span>Balance Due</span>
                    <span className="tabular-nums">{formatINR(due)}</span>
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </Modal>

      <Modal
        isOpen={Boolean(payInv)}
        onClose={() => setPayInv(null)}
        title={`Settle Invoice · ${payInv?.id || ''}`}
        subtitle="Demonstration payment workflow"
        size="sm"
        footer={
          <button
            type="button"
            disabled={!payInv}
            onClick={() => {
              if (!payInv) return;
              const due = Math.max(0, payInv.totalAmount - payInv.paidAmount);
              recordPayment(payInv.id, due, method);
              setPayInv(null);
            }}
            className={PRIMARY_BUTTON}
          >
            <CheckCircle2 className="w-4 h-4" />
            Confirm Demo Payment
          </button>
        }
      >
        {payInv && (
          <div className="space-y-4">
            <div className="p-4 bg-[#FAFBFC] border border-[#E5EDF1] rounded-xl">
              <p className="text-xs text-[#64748B]">Outstanding Amount</p>
              <p className="text-2xl font-semibold text-[#172B3A] mt-2 tabular-nums">
                {formatINR(Math.max(0, payInv.totalAmount - payInv.paidAmount))}
              </p>
            </div>

            <div>
              <label className={LABEL}>Payment Method</label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className={INPUT}
              >
                <option value="UPI">UPI</option>
                <option value="Card">Debit / Credit Card</option>
                <option value="Bank Transfer">NetBanking</option>
              </select>
            </div>

            <p className="text-[11px] text-[#94A3B8]">
              This is a demonstration payment workflow. No real financial transaction is processed.
            </p>
          </div>
        )}
      </Modal>
    </PatientReveal>
  );
}
