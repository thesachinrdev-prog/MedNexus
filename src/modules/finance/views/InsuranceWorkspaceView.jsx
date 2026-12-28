import React, { useMemo, useState } from 'react';
import {
  Building2,
  ShieldCheck,
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  Eye,
  Mail,
  Phone,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { useFinance } from '../../../hooks/useFinance';
import DataTable from '../../../components/tables/DataTable';
import Badge from '../../../components/common/Badge';
import Modal from '../../../components/common/Modal';
import {
  FinanceSurface,
  FinanceDrawer,
  FinanceKpiCard,
} from '../components/FinanceUI';
import { formatDate, formatINR, getInvoiceOutstanding } from '../../../utils/finance';

const CLAIM_STATUSES = [
  'All',
  'Draft',
  'Submitted',
  'Under Review',
  'Approved',
  'Rejected',
  'Settled',
];

export default function InsuranceWorkspaceView({ mode = 'claims' }) {
  const { getPatientById } = useHospital();
  const {
    insuranceProviders,
    insuranceClaims,
    invoices,
    createInsuranceClaim,
    updateInsuranceClaimStatus,
  } = useFinance();

  const [tab, setTab] = useState(mode === 'providers' ? 'providers' : 'claims');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [approveAmt, setApproveAmt] = useState('');

  // Claim form state
  const openInvoices = useMemo(
    () => invoices.filter((i) => i.paymentStatus !== 'Cancelled'),
    [invoices]
  );
  const [formInvoiceId, setFormInvoiceId] = useState(openInvoices[0]?.id || '');
  const [formProviderId, setFormProviderId] = useState(insuranceProviders[0]?.id || '');
  const [formPolicyNo, setFormPolicyNo] = useState('');
  const [formClaimType, setFormClaimType] = useState('Cashless Pre-Auth');
  const [formCoverage, setFormCoverage] = useState('80');
  const [formClaimedAmount, setFormClaimedAmount] = useState('');
  const [formNotes, setFormNotes] = useState('');

  const activeTab = mode === 'providers' ? 'providers' : tab;

  const summary = useMemo(() => {
    const totalClaimed = insuranceClaims.reduce((s, c) => s + (Number(c.claimedAmount) || 0), 0);
    const settled = insuranceClaims
      .filter((c) => c.status === 'Settled')
      .reduce((s, c) => s + (Number(c.approvedAmount) || 0), 0);
    const inReview = insuranceClaims.filter(
      (c) => c.status === 'Submitted' || c.status === 'Under Review'
    ).length;
    const approvedAwaiting = insuranceClaims
      .filter((c) => c.status === 'Approved')
      .reduce((s, c) => s + (Number(c.approvedAmount) || 0), 0);
    return { totalClaimed, settled, inReview, approvedAwaiting };
  }, [insuranceClaims]);

  const filteredClaims = useMemo(() => {
    const q = search.trim().toLowerCase();
    return insuranceClaims.filter((c) => {
      const pat = getPatientById(c.patientId);
      const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        c.id.toLowerCase().includes(q) ||
        c.invoiceId.toLowerCase().includes(q) ||
        String(c.policyNumber || '').toLowerCase().includes(q) ||
        String(c.providerName || '').toLowerCase().includes(q) ||
        String(pat?.fullName || '').toLowerCase().includes(q)
      );
    });
  }, [insuranceClaims, search, statusFilter, getPatientById]);

  const columns = useMemo(
    () => [
      {
        key: 'id',
        label: 'Claim ID',
        sortable: true,
        render: (r) => (
          <div>
            <span className="font-mono text-xs font-semibold text-[#172B3A]">{r.id}</span>
            <p className="text-[11px] font-mono text-[#147F80]">{r.invoiceId}</p>
          </div>
        ),
      },
      {
        key: 'patientId',
        label: 'Patient & Policy',
        sortable: true,
        render: (r) => {
          const pat = getPatientById(r.patientId);
          return (
            <div>
              <p className="text-xs font-semibold text-[#172B3A]">{pat?.fullName || r.patientId}</p>
              <p className="text-[11px] font-mono text-[#64748B]">
                {r.policyNumber} · {r.coveragePercent}% cover
              </p>
            </div>
          );
        },
      },
      {
        key: 'providerName',
        label: 'Insurer / TPA',
        sortable: true,
        render: (r) => (
          <div>
            <p className="text-xs font-medium text-[#172B3A]">{r.providerName}</p>
            <p className="text-[11px] text-[#64748B]">{r.claimType}</p>
          </div>
        ),
      },
      {
        key: 'claimedAmount',
        label: 'Claimed',
        align: 'right',
        sortable: true,
        render: (r) => (
          <span className="text-xs font-semibold text-[#172B3A] tabular-nums">
            {formatINR(r.claimedAmount)}
          </span>
        ),
      },
      {
        key: 'approvedAmount',
        label: 'Approved',
        align: 'right',
        sortable: true,
        render: (r) => (
          <span className="text-xs font-semibold text-[#16A37A] tabular-nums">
            {r.approvedAmount ? formatINR(r.approvedAmount) : '—'}
          </span>
        ),
      },
      {
        key: 'submittedDate',
        label: 'Submitted',
        sortable: true,
        render: (r) => <span className="text-xs text-[#64748B]">{formatDate(r.submittedDate)}</span>,
      },
      {
        key: 'status',
        label: 'Status',
        sortable: true,
        render: (r) => <Badge status={r.status} />,
      },
      {
        key: 'actions',
        label: 'Inspect',
        align: 'right',
        render: (r) => (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedClaim(r);
              setApproveAmt(String(r.approvedAmount || r.claimedAmount));
              setRejectReason(r.rejectionReason || '');
            }}
            className="p-1.5 rounded-[8px] text-[#64748B] hover:text-[#147F80] hover:bg-[#F0FDFA]"
            title="Inspect claim drawer"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
        ),
      },
    ],
    [getPatientById]
  );

  const handleCreateClaim = (e) => {
    e.preventDefault();
    const inv = invoices.find((i) => i.id === formInvoiceId);
    if (!inv || !formPolicyNo.trim()) return;
    createInsuranceClaim({
      invoiceId: inv.id,
      patientId: inv.patientId,
      providerId: formProviderId,
      policyNumber: formPolicyNo.trim(),
      claimType: formClaimType,
      coveragePercent: Number(formCoverage) || 80,
      claimedAmount: Number(formClaimedAmount) || getInvoiceOutstanding(inv) || inv.totalAmount,
      status: 'Submitted',
      notes: formNotes.trim() || 'Initial claim submission from Billing Desk.',
    });
    setClaimModalOpen(false);
    setFormPolicyNo('');
    setFormNotes('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-[-0.02em] text-[#172B3A]">
            Insurance &amp; TPA Claim Desk
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Coordinate cashless pre-authorizations, empaneled TPA directories, claim approvals &amp; invoice settlements.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 rounded-[10px] bg-white border border-[#E5EDF1]">
            <button
              type="button"
              onClick={() => setTab('claims')}
              className={`px-3 py-1.5 rounded-[8px] text-xs font-medium ${
                activeTab === 'claims' ? 'bg-[#147F80] text-white' : 'text-[#64748B]'
              }`}
            >
              Claims ({insuranceClaims.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('providers')}
              className={`px-3 py-1.5 rounded-[8px] text-xs font-medium ${
                activeTab === 'providers' ? 'bg-[#147F80] text-white' : 'text-[#64748B]'
              }`}
            >
              Providers ({insuranceProviders.length})
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              const firstInv = openInvoices[0];
              setFormInvoiceId(firstInv?.id || '');
              setFormClaimedAmount(String(firstInv ? getInvoiceOutstanding(firstInv) || firstInv.totalAmount : 0));
              setClaimModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[10px] bg-[#147F80] hover:bg-[#0F6B6C] text-white text-xs font-semibold shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            New Claim
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <FinanceKpiCard
          label="Total Claimed"
          value={summary.totalClaimed}
          icon={ShieldCheck}
          tone="teal"
          sublabel={`${insuranceClaims.length} active claims`}
        />
        <FinanceKpiCard
          label="Settled to Hospital"
          value={summary.settled}
          icon={CheckCircle2}
          tone="emerald"
          sublabel="Credited directly to invoices"
        />
        <FinanceKpiCard
          label="Approved Awaiting Payout"
          value={summary.approvedAwaiting}
          icon={Building2}
          tone="navy"
          sublabel="Cleared for NEFT batch"
        />
        <FinanceKpiCard
          label="Under Review / Submitted"
          value={summary.inReview}
          isCurrency={false}
          icon={ShieldCheck}
          tone="amber"
          sublabel="Awaiting TPA medical officer"
        />
      </div>

      {activeTab === 'providers' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {insuranceProviders.map((prov) => (
            <div
              key={prov.id}
              className="bg-white rounded-[12px] border border-[#E5EDF1] p-5 shadow-[0_1px_2px_rgba(23,43,58,0.03)] space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#147F80]">
                    {prov.code}
                  </span>
                  <h3 className="text-sm font-semibold text-[#172B3A] mt-0.5">{prov.name}</h3>
                  <p className="text-[11px] text-[#64748B]">{prov.type}</p>
                </div>
                <Badge status={prov.status} />
              </div>

              <div className="grid grid-cols-2 gap-2.5 p-3 rounded-[10px] bg-[#F7F9FA] border border-[#E5EDF1] text-xs">
                <div>
                  <p className="text-[11px] text-[#64748B]">Avg Settlement</p>
                  <p className="font-semibold text-[#172B3A] tabular-nums">{prov.avgSettlementDays} Days</p>
                </div>
                <div>
                  <p className="text-[11px] text-[#64748B]">Active Policies</p>
                  <p className="font-semibold text-[#172B3A] tabular-nums">{prov.activePolicies}</p>
                </div>
              </div>

              <div className="space-y-1 text-[11.5px] text-[#64748B]">
                <p className="inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#147F80]" />
                  {prov.contactEmail}
                </p>
                <p className="inline-flex items-center gap-1.5 block">
                  <Phone className="w-3.5 h-3.5 text-[#147F80]" />
                  {prov.helpline}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <FinanceSurface noPadding>
          <div className="p-4 border-b border-[#E5EDF1] flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Claim ID, Policy No, Invoice ID, Patient or TPA..."
                className="w-full h-9 pl-9 pr-3 text-xs bg-[#F7F9FA] border border-[#E5EDF1] rounded-[10px]"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-[10px] bg-white"
            >
              {CLAIM_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st === 'All' ? 'All Claim Statuses' : st}
                </option>
              ))}
            </select>
          </div>
          <div className="p-4">
            <DataTable
              columns={columns}
              data={filteredClaims}
              pageSize={8}
              onRowClick={(r) => {
                setSelectedClaim(r);
                setApproveAmt(String(r.approvedAmount || r.claimedAmount));
                setRejectReason(r.rejectionReason || '');
              }}
            />
          </div>
        </FinanceSurface>
      )}

      {/* New Insurance Claim Modal */}
      <Modal
        isOpen={claimModalOpen}
        onClose={() => setClaimModalOpen(false)}
        title="Submit Insurance / TPA Claim"
        subtitle="Link patient policy coverage to a hospital invoice for pre-auth or settlement tracking."
      >
        <form onSubmit={handleCreateClaim} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Linked Invoice *</label>
            <select
              value={formInvoiceId}
              onChange={(e) => {
                const inv = invoices.find((i) => i.id === e.target.value);
                setFormInvoiceId(e.target.value);
                if (inv) setFormClaimedAmount(String(getInvoiceOutstanding(inv) || inv.totalAmount));
              }}
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px] bg-white"
            >
              {openInvoices.map((inv) => {
                const pat = getPatientById(inv.patientId);
                return (
                  <option key={inv.id} value={inv.id}>
                    {inv.id} · {pat?.fullName || inv.patientId} ({formatINR(inv.totalAmount)})
                  </option>
                );
              })}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Provider / TPA *</label>
              <select
                value={formProviderId}
                onChange={(e) => setFormProviderId(e.target.value)}
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px] bg-white"
              >
                {insuranceProviders.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Policy Number *</label>
              <input
                type="text"
                required
                value={formPolicyNo}
                onChange={(e) => setFormPolicyNo(e.target.value)}
                placeholder="e.g., SH-8841-9022-IND"
                className="w-full h-9 px-3 text-xs font-mono border border-[#E5EDF1] rounded-[10px]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Claim Type</label>
              <select
                value={formClaimType}
                onChange={(e) => setFormClaimType(e.target.value)}
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px] bg-white"
              >
                <option value="Cashless Pre-Auth">Cashless Pre-Auth</option>
                <option value="Cashless Settlement">Cashless Settlement</option>
                <option value="Reimbursement Claim">Reimbursement Claim</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Claimed Amount (INR)</label>
              <input
                type="number"
                min="1"
                required
                value={formClaimedAmount}
                onChange={(e) => setFormClaimedAmount(e.target.value)}
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px] tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Coverage (%)</label>
              <input
                type="number"
                min="10"
                max="100"
                value={formCoverage}
                onChange={(e) => setFormCoverage(e.target.value)}
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Clinical Notes</label>
              <input
                type="text"
                value={formNotes}
                onChange={(e) => setFormNotes(e.target.value)}
                placeholder="Discharge summary & diagnostics attached"
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setClaimModalOpen(false)}
              className="px-4 py-2 rounded-[10px] border border-[#E5EDF1] text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-[10px] bg-[#147F80] hover:bg-[#0F6B6C] text-xs font-semibold text-white"
            >
              Submit Claim
            </button>
          </div>
        </form>
      </Modal>

      {/* Claim Details & Approval Drawer */}
      <FinanceDrawer
        isOpen={Boolean(selectedClaim)}
        onClose={() => setSelectedClaim(null)}
        title={selectedClaim ? `Insurance Claim · ${selectedClaim.id}` : 'Claim Detail'}
        subtitle={
          selectedClaim
            ? `${selectedClaim.providerName} · Policy ${selectedClaim.policyNumber}`
            : ''
        }
      >
        {(() => {
          const activeClaim = selectedClaim
            ? insuranceClaims.find((c) => c.id === selectedClaim.id) || selectedClaim
            : null;
          if (!activeClaim) return null;
          return (
            <div className="space-y-5">
              <div className="p-4 rounded-[12px] bg-[#F7F9FA] border border-[#E5EDF1] flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase font-semibold text-[#64748B]">Claimed Value</p>
                  <p className="text-xl font-semibold text-[#172B3A] tabular-nums mt-0.5">
                    {formatINR(activeClaim.claimedAmount)}
                  </p>
                  {activeClaim.approvedAmount > 0 && (
                    <p className="text-[11px] text-[#0F766E] font-medium tabular-nums mt-0.5">
                      Approved / Settled: {formatINR(activeClaim.approvedAmount)}
                    </p>
                  )}
                </div>
                <Badge status={activeClaim.status} />
              </div>

              <dl className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-[10px] border border-[#E5EDF1]">
                  <dt className="text-[#64748B]">Patient</dt>
                  <dd className="font-semibold text-[#172B3A] mt-1">
                    {getPatientById(activeClaim.patientId)?.fullName || activeClaim.patientId}
                  </dd>
                </div>
                <div className="p-3 rounded-[10px] border border-[#E5EDF1]">
                  <dt className="text-[#64748B]">Linked Invoice</dt>
                  <dd className="font-mono font-semibold text-[#147F80] mt-1">
                    {activeClaim.invoiceId}
                  </dd>
                </div>
                <div className="p-3 rounded-[10px] border border-[#E5EDF1]">
                  <dt className="text-[#64748B]">Coverage Limit</dt>
                  <dd className="font-semibold text-[#172B3A] mt-1">{activeClaim.coveragePercent}%</dd>
                </div>
                <div className="p-3 rounded-[10px] border border-[#E5EDF1]">
                  <dt className="text-[#64748B]">Submitted</dt>
                  <dd className="font-medium text-[#172B3A] mt-1">
                    {formatDate(activeClaim.submittedDate)}
                  </dd>
                </div>
              </dl>

              {activeClaim.notes && (
                <div className="p-3.5 rounded-[10px] border border-[#E5EDF1] text-xs">
                  <p className="font-semibold text-[#64748B] uppercase text-[10.5px] mb-1">TPA Notes</p>
                  <p className="text-[#172B3A]">{activeClaim.notes}</p>
                </div>
              )}

              {activeClaim.rejectionReason && (
                <div className="p-3.5 rounded-[10px] bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#DC5555]">
                  <strong>Rejection Reason:</strong> {activeClaim.rejectionReason}
                </div>
              )}

              {activeClaim.status === 'Approved' && (
                <div className="p-3 rounded-[10px] bg-[#ECFDF5] border border-[#A7F3D0] text-xs text-[#0F766E]">
                  Claim pre-authorized for <strong>{formatINR(activeClaim.approvedAmount)}</strong>. Click{' '}
                  <strong>Settle &amp; Post Payment</strong> once TPA cash remittance is received to credit
                  invoice {activeClaim.invoiceId}.
                </div>
              )}

              {activeClaim.status === 'Settled' && (
                <div className="p-3.5 rounded-[10px] bg-[#F0FDF4] border border-[#BBF7D0] text-xs text-[#15803D]">
                  <strong>Settled &amp; Reconciled:</strong>{' '}
                  {formatINR(activeClaim.approvedAmount || activeClaim.claimedAmount)} credited to{' '}
                  <span className="font-mono">{activeClaim.invoiceId}</span>
                  {activeClaim.settlementTransactionId ? ` (Ref ${activeClaim.settlementTransactionId})` : ''}.
                </div>
              )}

              {activeClaim.status !== 'Settled' && activeClaim.status !== 'Rejected' && (
                <div className="p-4 rounded-[12px] border border-[#E5EDF1] space-y-3 bg-[#F7F9FA]">
                  <p className="text-xs font-semibold text-[#172B3A]">Update Claim Decision</p>
                  <div>
                    <label className="block text-[11px] text-[#64748B] mb-1">
                      Approved / Settlement Amount (INR)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max={activeClaim.claimedAmount}
                      value={approveAmt}
                      onChange={(e) => setApproveAmt(e.target.value)}
                      className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-[10px] tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#64748B] mb-1">
                      Rejection Note (only if rejecting)
                    </label>
                    <input
                      type="text"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Optional policy exclusion reason..."
                      className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-[10px]"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {activeClaim.status !== 'Under Review' && activeClaim.status !== 'Approved' && (
                      <button
                        type="button"
                        onClick={() => updateInsuranceClaimStatus(activeClaim.id, 'Under Review')}
                        className="px-3 py-1.5 rounded-[8px] border border-[#E5EDF1] bg-white text-xs font-medium text-[#172B3A]"
                      >
                        Mark Under Review
                      </button>
                    )}
                    {activeClaim.status !== 'Approved' && (
                      <button
                        type="button"
                        onClick={() => {
                          const amt = Number(approveAmt) || activeClaim.claimedAmount;
                          updateInsuranceClaimStatus(activeClaim.id, 'Approved', { approvedAmount: amt });
                        }}
                        className="px-3 py-1.5 rounded-[8px] border border-[#A7F3D0] bg-[#ECFDF5] text-xs font-semibold text-[#16A37A]"
                      >
                        Approve Claim
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const amt = Number(approveAmt) || activeClaim.approvedAmount || activeClaim.claimedAmount;
                        updateInsuranceClaimStatus(activeClaim.id, 'Settled', { approvedAmount: amt });
                      }}
                      className="px-3 py-1.5 rounded-[8px] bg-[#147F80] text-white text-xs font-semibold"
                    >
                      Settle &amp; Post Payment
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const reason = rejectReason.trim() || 'Non-payable consumables / policy exclusion';
                        updateInsuranceClaimStatus(activeClaim.id, 'Rejected', { rejectionReason: reason });
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] bg-[#FEF2F2] border border-[#FECACA] text-xs font-semibold text-[#DC5555]"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })()}
      </FinanceDrawer>
    </div>
  );
}
