import React, { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import {
  FileText,
  FilePlus2,
  Search,
  Plus,
  Trash2,
  Eye,
  Edit3,
  Ban,
  CreditCard,
  Download,
  Printer,
  Sparkles,
  CheckCircle2,
  User,
} from 'lucide-react';
import { useFinance } from '../../../hooks/useFinance';
import { useHospital } from '../../../context/HospitalContext';
import DataTable from '../../../components/tables/DataTable';
import Badge from '../../../components/common/Badge';
import Modal from '../../../components/common/Modal';
import InvoiceFormModal from '../../../components/forms/InvoiceFormModal';
import {
  FinanceSurface,
  FinanceDrawer,
  FinanceEmptyState,
} from '../components/FinanceUI';
import {
  calculateInvoiceTotals,
  getInvoiceStatus,
  getInvoiceOutstanding,
  exportExcelCompatibleCSV,
  formatDate,
  formatINR,
} from '../../../utils/finance';
import { downloadInvoicePDF } from '../../../utils/financePdf';

const INVOICE_STATUS_FILTERS = [
  'All',
  'Paid',
  'Partially Paid',
  'Unpaid',
  'Overdue',
  'Cancelled',
  'Refunded',
];

const CHARGE_CATEGORIES = [
  'Consultation',
  'Laboratory Tests',
  'Pharmacy',
  'Room Charges',
  'Procedures',
  'Other Services',
];

export function CreateInvoiceWorkbench({ onCreated, initialPatientId = '' }) {
  const {
    patients,
    doctors,
    departments,
    admissions,
    beds,
    opVisits,
    labRequests,
    prescriptions,
    settings,
  } = useHospital();
  const {
    serviceCatalog,
    taxConfig,
    createInvoice,
  } = useFinance();

  const [patientQuery, setPatientQuery] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState(
    initialPatientId || patients[0]?.id || ''
  );
  const [billingType, setBillingType] = useState('OP');
  const [department, setDepartment] = useState(departments[0]?.name || 'Cardiology');
  const [invoiceDate, setInvoiceDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [dueDate, setDueDate] = useState(
    dayjs().add(taxConfig?.paymentTermsDays || 3, 'day').format('YYYY-MM-DD')
  );
  const [items, setItems] = useState([
    {
      category: 'Consultation',
      description: 'Specialist Consultation Fee',
      quantity: 1,
      unitPrice: 1200,
    },
  ]);
  const [discount, setDiscount] = useState(0);
  const [taxPercent, setTaxPercent] = useState(
    taxConfig?.defaultGstPercent ?? settings?.consultationSettings?.defaultTaxPercent ?? 5
  );
  const [paidAmount, setPaidAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [catalogPick, setCatalogPick] = useState('');

  const matchedPatients = useMemo(() => {
    const q = patientQuery.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter(
      (p) =>
        p.fullName.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        String(p.phone || '').toLowerCase().includes(q)
    );
  }, [patients, patientQuery]);

  const patient = useMemo(
    () => patients.find((p) => p.id === selectedPatientId) || matchedPatients[0] || null,
    [patients, selectedPatientId, matchedPatients]
  );

  // Pull integrated clinical suggestions from existing hospital modules
  const suggestedCharges = useMemo(() => {
    if (!patient) return [];
    const list = [];

    const activeAdm = admissions.find(
      (a) => a.patientId === patient.id && a.status !== 'Discharged'
    );
    if (activeAdm) {
      const bed = beds.find((b) => b.id === activeAdm.bedId);
      const days = Math.max(1, dayjs().diff(dayjs(activeAdm.admissionDate), 'day') || 1);
      list.push({
        key: `adm-${activeAdm.id}`,
        category: 'Room Charges',
        description: `${activeAdm.ward} Bed ${activeAdm.bedNumber || ''} (${days} day stay)`,
        quantity: days,
        unitPrice: Number(bed?.dailyRate) || 2500,
      });
      const doc = doctors.find((d) => d.id === activeAdm.doctorId);
      if (doc) {
        list.push({
          key: `doc-${doc.id}`,
          category: 'Consultation',
          description: `Inpatient Care Rounds · ${doc.name}`,
          quantity: days,
          unitPrice: Number(doc.consultationFee) || 800,
        });
      }
    }

    const patOp = opVisits.find((v) => v.patientId === patient.id);
    if (patOp) {
      const doc = doctors.find((d) => d.id === patOp.doctorId);
      if (doc) {
        list.push({
          key: `op-${patOp.id}`,
          category: 'Consultation',
          description: `OP Consultation · ${doc.name}`,
          quantity: 1,
          unitPrice: Number(doc.consultationFee) || 750,
        });
      }
    }

    labRequests
      .filter((l) => l.patientId === patient.id && !l.billedInvoiceId)
      .slice(0, 3)
      .forEach((l) => {
        list.push({
          key: `lab-${l.id}`,
          category: 'Laboratory Tests',
          description: `${l.testName} (${l.id})`,
          quantity: 1,
          unitPrice: Number(l.cost) || 1200,
        });
      });

    prescriptions
      .filter((pr) => pr.patientId === patient.id && !pr.billedInvoiceId)
      .slice(0, 2)
      .forEach((pr) => {
        list.push({
          key: `rx-${pr.id}`,
          category: 'Pharmacy',
          description: `Dispensed Rx Pack (${pr.id})`,
          quantity: 1,
          unitPrice: 950,
        });
      });

    return list;
  }, [patient, admissions, beds, doctors, opVisits, labRequests, prescriptions]);

  const totals = useMemo(
    () => calculateInvoiceTotals(items, taxPercent, discount),
    [items, taxPercent, discount]
  );

  const numericPaid = Math.min(totals.totalAmount, Math.max(0, Number(paidAmount) || 0));
  const outstanding = Math.max(0, totals.totalAmount - numericPaid);

  const addCatalogCharge = (srvId) => {
    const srv = serviceCatalog.find((s) => s.id === srvId);
    if (!srv) return;
    setItems((prev) => [
      ...prev,
      {
        category: srv.category,
        description: srv.name,
        quantity: 1,
        unitPrice: Number(srv.unitPrice) || 0,
      },
    ]);
    setCatalogPick('');
  };

  const addSuggestedCharge = (charge) => {
    setItems((prev) => [
      ...prev,
      {
        category: charge.category,
        description: charge.description,
        quantity: charge.quantity,
        unitPrice: charge.unitPrice,
      },
    ]);
  };

  const updateItem = (idx, field, val) => {
    setItems((prev) =>
      prev.map((item, i) =>
        i === idx
          ? {
              ...item,
              [field]:
                field === 'quantity' || field === 'unitPrice'
                  ? Math.max(0, Number(val) || 0)
                  : val,
            }
          : item
      )
    );
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!patient || items.length === 0) return;
    const validItems = items.filter((i) => i.description.trim() && (Number(i.unitPrice) || 0) >= 0);
    if (validItems.length === 0) return;

    const created = createInvoice({
      patientId: patient.id,
      billingType,
      department,
      invoiceDate,
      dueDate,
      items: validItems,
      taxPercent: Number(taxPercent) || 0,
      discount: Number(discount) || 0,
      paidAmount: numericPaid,
      paymentMethod: numericPaid > 0 ? paymentMethod : 'Pending',
    });

    if (created && onCreated) {
      onCreated(created);
    }
  };

  return (
    <form onSubmit={handleSave} className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Left: Dynamic Builder */}
      <div className="xl:col-span-7 space-y-5">
        <FinanceSurface
          icon={User}
          title="1. Patient & Episode Selection"
          subtitle="Search MedNexus patient records and set OP or IP billing context"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-4">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={patientQuery}
                onChange={(e) => setPatientQuery(e.target.value)}
                placeholder="Search patient name, ID or phone..."
                className="w-full h-9 pl-8.5 pr-3 text-xs bg-[#F7F9FA] border border-[#E5EDF1] rounded-[10px] text-[#172B3A] focus:bg-white focus:outline-none focus:border-[#147F80]"
              />
            </div>

            <select
              value={patient?.id || ''}
              onChange={(e) => setSelectedPatientId(e.target.value)}
              aria-label="Select patient"
              className="h-9 px-3 text-xs font-medium bg-white border border-[#E5EDF1] rounded-[10px] text-[#172B3A] focus:outline-none focus:border-[#147F80]"
            >
              {matchedPatients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName} ({p.id}) · {p.phone}
                </option>
              ))}
            </select>
          </div>

          {patient && (
            <div className="p-3.5 rounded-[10px] bg-[#F7F9FA] border border-[#E5EDF1] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <p className="font-semibold text-[#172B3A]">
                  {patient.fullName}{' '}
                  <span className="font-mono text-[#147F80] ml-1">({patient.id})</span>
                </p>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  {patient.gender} · {patient.bloodGroup} · {patient.phone}
                </p>
              </div>
              <Badge status={patient.status || 'Active'} />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mt-4">
            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                Billing Type
              </label>
              <div className="grid grid-cols-2 p-0.5 rounded-[10px] bg-[#F1F5F7] border border-[#E5EDF1]">
                {['OP', 'IP'].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setBillingType(mode)}
                    className={`py-1.5 rounded-[8px] text-xs font-semibold transition-colors ${
                      billingType === mode
                        ? 'bg-white text-[#147F80] shadow-sm'
                        : 'text-[#64748B]'
                    }`}
                  >
                    {mode} Bill
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                Department
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full h-9 px-2.5 text-xs bg-white border border-[#E5EDF1] rounded-[10px] text-[#172B3A]"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                Invoice Date
              </label>
              <input
                type="date"
                value={invoiceDate}
                onChange={(e) => setInvoiceDate(e.target.value)}
                className="w-full h-9 px-2.5 text-xs bg-white border border-[#E5EDF1] rounded-[10px] text-[#172B3A]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full h-9 px-2.5 text-xs bg-white border border-[#E5EDF1] rounded-[10px] text-[#172B3A]"
              />
            </div>
          </div>

          {suggestedCharges.length > 0 && (
            <div className="mt-4 pt-3.5 border-t border-[#E5EDF1]">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#147F80] mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                Linked Clinical Charges Ready to Import
              </p>
              <div className="flex flex-wrap gap-1.5">
                {suggestedCharges.map((ch) => (
                  <button
                    key={ch.key}
                    type="button"
                    onClick={() => addSuggestedCharge(ch)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[10px] border border-[#CCFBF1] bg-[#F0FDFA] hover:bg-[#CCFBF1]/60 text-[11px] font-medium text-[#172B3A] transition-colors"
                  >
                    <Plus className="w-3 h-3 text-[#147F80]" />
                    <span>{ch.description}</span>
                    <span className="font-semibold text-[#147F80] tabular-nums">
                      {formatINR(ch.unitPrice * ch.quantity)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </FinanceSurface>

        <FinanceSurface
          icon={FileText}
          title="2. Itemized Charges & Service Catalog"
          subtitle="Pick configured hospital tariffs or enter custom clinical line items"
          action={
            <div className="flex items-center gap-2">
              <select
                value={catalogPick}
                onChange={(e) => addCatalogCharge(e.target.value)}
                aria-label="Add charge from service catalog"
                className="h-8 px-2.5 text-xs border border-[#E5EDF1] rounded-[10px] bg-[#F7F9FA] text-[#172B3A]"
              >
                <option value="">+ Quick Add Service Tariff</option>
                {serviceCatalog
                  .filter((s) => s.active !== false)
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({formatINR(s.unitPrice)})
                    </option>
                  ))}
              </select>
              <button
                type="button"
                onClick={() =>
                  setItems((prev) => [
                    ...prev,
                    { category: 'Other Services', description: '', quantity: 1, unitPrice: 0 },
                  ])
                }
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-[10px] bg-[#147F80] text-white text-xs font-medium hover:bg-[#0F6B6C]"
              >
                <Plus className="w-3.5 h-3.5" />
                Row
              </button>
            </div>
          }
        >
          <div className="space-y-2.5">
            {items.map((item, idx) => (
              <div
                key={idx}
                className="grid grid-cols-12 gap-2 items-center p-2.5 rounded-[10px] bg-[#F7F9FA] border border-[#E5EDF1]"
              >
                <div className="col-span-12 sm:col-span-3">
                  <select
                    value={item.category}
                    onChange={(e) => updateItem(idx, 'category', e.target.value)}
                    className="w-full h-8 px-2 text-xs bg-white border border-[#E5EDF1] rounded-[8px] text-[#172B3A]"
                  >
                    {CHARGE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-span-12 sm:col-span-4">
                  <input
                    type="text"
                    required
                    value={item.description}
                    onChange={(e) => updateItem(idx, 'description', e.target.value)}
                    placeholder="Charge description..."
                    className="w-full h-8 px-2.5 text-xs bg-white border border-[#E5EDF1] rounded-[8px] text-[#172B3A]"
                  />
                </div>
                <div className="col-span-4 sm:col-span-2">
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => updateItem(idx, 'quantity', e.target.value)}
                    aria-label="Quantity"
                    className="w-full h-8 px-2 text-xs bg-white border border-[#E5EDF1] rounded-[8px] text-right tabular-nums text-[#172B3A]"
                  />
                </div>
                <div className="col-span-6 sm:col-span-2">
                  <input
                    type="number"
                    min="0"
                    value={item.unitPrice}
                    onChange={(e) => updateItem(idx, 'unitPrice', e.target.value)}
                    aria-label="Unit price"
                    className="w-full h-8 px-2 text-xs bg-white border border-[#E5EDF1] rounded-[8px] text-right tabular-nums text-[#172B3A]"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1 flex justify-end">
                  <button
                    type="button"
                    disabled={items.length === 1}
                    onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1.5 rounded-[8px] text-[#64748B] hover:text-[#DC5555] disabled:opacity-35"
                    aria-label="Remove line item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-[#E5EDF1]">
            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                Discount (INR)
              </label>
              <input
                type="number"
                min="0"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="w-full h-9 px-2.5 text-xs bg-white border border-[#E5EDF1] rounded-[10px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                GST / Tax (%)
              </label>
              <input
                type="number"
                min="0"
                max="28"
                value={taxPercent}
                onChange={(e) => setTaxPercent(e.target.value)}
                className="w-full h-9 px-2.5 text-xs bg-white border border-[#E5EDF1] rounded-[10px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                Initial Payment (INR)
              </label>
              <input
                type="number"
                min="0"
                max={totals.totalAmount}
                value={paidAmount}
                onChange={(e) => setPaidAmount(e.target.value)}
                className="w-full h-9 px-2.5 text-xs bg-white border border-[#E5EDF1] rounded-[10px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                Payment Mode
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full h-9 px-2.5 text-xs bg-white border border-[#E5EDF1] rounded-[10px]"
              >
                <option value="UPI">UPI</option>
                <option value="Credit/Debit Card">Credit/Debit Card</option>
                <option value="Cash">Cash</option>
                <option value="Net Banking">Net Banking</option>
                <option value="Insurance">Insurance</option>
              </select>
            </div>
          </div>
        </FinanceSurface>
      </div>

      {/* Right: Sticky Live Invoice Preview */}
      <div className="xl:col-span-5">
        <div className="sticky top-20 bg-white rounded-[12px] border border-[#E5EDF1] shadow-[0_6px_24px_-12px_rgba(23,43,58,0.12)] overflow-hidden">
          <div className="bg-[#172B3A] px-5 py-4 text-white flex items-start justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5EEAD4]">
                Tax Invoice Preview
              </p>
              <h3 className="text-base font-semibold mt-1">
                {settings?.hospitalName || 'MedNexus Hospital'}
              </h3>
              <p className="text-[11px] text-[#CBD5E1] mt-0.5">
                {billingType} Billing · {department} · {formatDate(invoiceDate)}
              </p>
            </div>
            <Badge status={numericPaid >= totals.totalAmount && totals.totalAmount > 0 ? 'Paid' : numericPaid > 0 ? 'Partially Paid' : 'Pending'} />
          </div>

          <div className="p-5 space-y-4">
            {patient && (
              <div className="text-xs border-b border-[#E5EDF1] pb-3 flex justify-between gap-2">
                <div>
                  <p className="text-[#64748B]">Billed To</p>
                  <p className="font-semibold text-[#172B3A] mt-0.5">{patient.fullName}</p>
                  <p className="text-[11px] text-[#64748B]">{patient.id} · {patient.phone}</p>
                </div>
                <div className="text-right">
                  <p className="text-[#64748B]">Due By</p>
                  <p className="font-semibold text-[#172B3A] mt-0.5">{formatDate(dueDate)}</p>
                </div>
              </div>
            )}

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {items.map((item, idx) => (
                <div key={idx} className="flex items-start justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <p className="font-medium text-[#172B3A] truncate">
                      {item.description || 'Untitled Service'}
                    </p>
                    <p className="text-[11px] text-[#64748B]">
                      {item.category} · {item.quantity || 1} × {formatINR(item.unitPrice)}
                    </p>
                  </div>
                  <span className="font-semibold text-[#172B3A] tabular-nums shrink-0">
                    {formatINR((Number(item.quantity) || 1) * (Number(item.unitPrice) || 0))}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-[#E5EDF1] pt-3 space-y-1.5 text-xs">
              <div className="flex justify-between text-[#64748B]">
                <span>Subtotal</span>
                <span className="tabular-nums text-[#172B3A]">{formatINR(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <span>Tax ({taxPercent || 0}%)</span>
                <span className="tabular-nums text-[#172B3A]">{formatINR(totals.taxAmount)}</span>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <span>Discount</span>
                <span className="tabular-nums text-[#16A37A]">- {formatINR(totals.discountVal)}</span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-[#172B3A] pt-2 border-t border-[#E5EDF1]">
                <span>Total Payable</span>
                <span className="tabular-nums">{formatINR(totals.totalAmount)}</span>
              </div>
              <div className="flex justify-between text-xs text-[#64748B]">
                <span>Paid Now ({paymentMethod})</span>
                <span className="tabular-nums font-medium text-[#16A37A]">{formatINR(numericPaid)}</span>
              </div>
              <div className="flex justify-between text-xs font-semibold text-[#172B3A] pt-1">
                <span>Outstanding Balance</span>
                <span className={`tabular-nums ${outstanding > 0 ? 'text-[#DC5555]' : 'text-[#16A37A]'}`}>
                  {formatINR(outstanding)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-10 inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#147F80] hover:bg-[#0F6B6C] text-white text-xs font-semibold shadow-sm transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              Save &amp; Issue Hospital Invoice
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

export default function InvoicesWorkspaceView({
  mode = 'invoices',
  onNavigateSection,
  onOpenPaymentModal,
}) {
  const {
    admissions,
    appointments,
    doctors,
    settings,
    getPatientById,
  } = useHospital();
  const {
    invoices,
    cancelInvoice,
  } = useFinance();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [previewInvoice, setPreviewInvoice] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState('');

  const filteredInvoices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter((inv) => {
      const status = getInvoiceStatus(inv);
      const pat = getPatientById(inv.patientId);
      const matchesStatus = statusFilter === 'All' || status === statusFilter;
      const matchesType = typeFilter === 'All' || (inv.billingType || 'OP') === typeFilter;
      if (!matchesStatus || !matchesType) return false;
      if (!q) return true;
      return (
        String(inv.id || '').toLowerCase().includes(q) ||
        String(pat?.fullName || '').toLowerCase().includes(q) ||
        String(inv.department || '').toLowerCase().includes(q) ||
        String(inv.patientId || '').toLowerCase().includes(q)
      );
    });
  }, [invoices, search, statusFilter, typeFilter, getPatientById]);

  const columns = useMemo(
    () => [
      {
        key: 'id',
        label: 'Invoice ID',
        sortable: true,
        render: (r) => (
          <div>
            <span className="font-mono text-xs font-semibold text-[#172B3A]">{r.id}</span>
            <p className="text-[11px] text-[#64748B]">{r.billingType || 'OP'} Billing</p>
          </div>
        ),
      },
      {
        key: 'patientId',
        label: 'Patient',
        sortable: true,
        render: (r) => {
          const pat = getPatientById(r.patientId);
          return (
            <div>
              <p className="text-xs font-semibold text-[#172B3A]">{pat?.fullName || r.patientId}</p>
              <p className="text-[11px] text-[#64748B]">{r.department}</p>
            </div>
          );
        },
      },
      {
        key: 'invoiceDate',
        label: 'Issued',
        sortable: true,
        render: (r) => <span className="text-xs text-[#64748B]">{formatDate(r.invoiceDate)}</span>,
      },
      {
        key: 'totalAmount',
        label: 'Billed',
        align: 'right',
        sortable: true,
        render: (r) => (
          <span className="text-xs font-semibold text-[#172B3A] tabular-nums">
            {formatINR(r.totalAmount)}
          </span>
        ),
      },
      {
        key: 'paidAmount',
        label: 'Paid',
        align: 'right',
        sortable: true,
        render: (r) => (
          <span className="text-xs font-medium text-[#16A37A] tabular-nums">
            {formatINR(r.paidAmount)}
          </span>
        ),
      },
      {
        key: 'outstanding',
        label: 'Balance',
        align: 'right',
        render: (r) => {
          const due = getInvoiceOutstanding(r);
          return (
            <span
              className={`text-xs font-semibold tabular-nums ${
                due > 0 ? 'text-[#DC5555]' : 'text-[#64748B]'
              }`}
            >
              {formatINR(due)}
            </span>
          );
        },
      },
      {
        key: 'paymentStatus',
        label: 'Status',
        sortable: true,
        render: (r) => <Badge status={getInvoiceStatus(r)} />,
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'right',
        render: (r) => {
          const status = getInvoiceStatus(r);
          const due = getInvoiceOutstanding(r);
          return (
            <div className="inline-flex items-center justify-end gap-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setPreviewInvoice(r);
                }}
                className="p-1.5 rounded-[8px] text-[#64748B] hover:text-[#147F80] hover:bg-[#F0FDFA]"
                title="View Invoice"
              >
                <Eye className="w-3.5 h-3.5" />
              </button>
              {due > 0 && status !== 'Cancelled' && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenPaymentModal?.(r);
                  }}
                  className="p-1.5 rounded-[8px] text-[#64748B] hover:text-[#16A37A] hover:bg-[#ECFDF5]"
                  title="Record Payment"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                </button>
              )}
              {status !== 'Cancelled' && status !== 'Refunded' && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingInvoice(r);
                    setEditModalOpen(true);
                  }}
                  className="p-1.5 rounded-[8px] text-[#64748B] hover:text-[#172B3A] hover:bg-[#F1F5F7]"
                  title="Edit Invoice"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              )}
              {status !== 'Cancelled' && status !== 'Refunded' && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCancelTarget(r);
                    setCancelReason('');
                  }}
                  className="p-1.5 rounded-[8px] text-[#64748B] hover:text-[#DC5555] hover:bg-[#FEF2F2]"
                  title="Cancel Invoice"
                >
                  <Ban className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          );
        },
      },
    ],
    [getPatientById, onOpenPaymentModal]
  );

  if (mode === 'create-invoice') {
    return (
      <div className="space-y-6">
        <div className="pb-4 border-b border-[#E5EDF1] flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#147F80]">
              FINANCIAL MANAGEMENT / BILLING
            </p>
            <h1 className="font-display text-[26px] sm:text-[30px] font-semibold tracking-[-0.025em] text-[#172B3A] mt-1">
              Create Patient Invoice
            </h1>
            <p className="text-[13.5px] text-[#64748B] mt-1">
              Assemble OP/IP charges from clinical records and hospital tariffs with centralized balance tracking.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateSection('invoices')}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#F8FAFC] text-[13px] font-medium text-[#172B3A] shrink-0"
          >
            <FileText className="w-4 h-4 text-[#147F80]" />
            Back to Invoices Ledger
          </button>
        </div>

        <CreateInvoiceWorkbench onCreated={() => onNavigateSection('invoices')} />
      </div>
    );
  }

  const previewPat = previewInvoice ? getPatientById(previewInvoice.patientId) : null;
  const previewTotals = previewInvoice
    ? calculateInvoiceTotals(
        previewInvoice.items || [],
        previewInvoice.taxPercent ?? 5,
        previewInvoice.discount ?? 0
      )
    : null;

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-[#E5EDF1] flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#147F80]">
            FINANCIAL MANAGEMENT / BILLING
          </p>
          <h1 className="font-display text-[26px] sm:text-[30px] font-semibold tracking-[-0.025em] text-[#172B3A] mt-1">
            Billing &amp; Invoices
          </h1>
          <p className="text-[13.5px] text-[#64748B] mt-1">
            Create itemized OP/IP invoices, monitor unpaid balances, process partial settlements, and export tax PDFs.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              exportExcelCompatibleCSV(
                `mednexus_invoices_${dayjs().format('YYYY-MM-DD')}`,
                [
                  { label: 'Invoice ID', accessor: 'id' },
                  { label: 'Billing Type', accessor: (r) => r.billingType || 'OP' },
                  { label: 'Patient', accessor: (r) => getPatientById(r.patientId)?.fullName || r.patientId },
                  { label: 'Department', accessor: 'department' },
                  { label: 'Issued Date', accessor: 'invoiceDate' },
                  { label: 'Total Amount', accessor: 'totalAmount' },
                  { label: 'Paid Amount', accessor: 'paidAmount' },
                  { label: 'Status', accessor: (r) => getInvoiceStatus(r) },
                ],
                filteredInvoices
              )
            }
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[10px] border border-[#E5EDF1] bg-white hover:bg-[#F7F9FA] text-xs font-medium text-[#172B3A]"
          >
            <Download className="w-3.5 h-3.5 text-[#147F80]" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('create-invoice')}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[10px] bg-[#147F80] hover:bg-[#0F6B6C] text-white text-xs font-semibold shadow-sm"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
            New Invoice
          </button>
        </div>
      </div>

      <FinanceSurface noPadding>
        <div className="p-4 border-b border-[#E5EDF1] flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Invoice ID, Patient name, MRN, or department..."
              className="w-full h-9 pl-9 pr-3 text-xs bg-[#F7F9FA] border border-[#E5EDF1] rounded-[10px] text-[#172B3A] focus:bg-white focus:outline-none focus:border-[#147F80]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by billing type"
              className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-[10px] bg-white text-[#172B3A]"
            >
              <option value="All">OP &amp; IP Bills</option>
              <option value="OP">Outpatient (OP)</option>
              <option value="IP">Inpatient (IP)</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by invoice status"
              className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-[10px] bg-white text-[#172B3A]"
            >
              {INVOICE_STATUS_FILTERS.map((st) => (
                <option key={st} value={st}>
                  {st === 'All' ? 'All Invoice Statuses' : st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="p-4">
          {filteredInvoices.length === 0 ? (
            <FinanceEmptyState
              title="No matching invoices"
              description="Try clearing search filters or generate a new OP/IP invoice."
            />
          ) : (
            <DataTable
              columns={columns}
              data={filteredInvoices}
              pageSize={8}
              onRowClick={(row) => setPreviewInvoice(row)}
            />
          )}
        </div>
      </FinanceSurface>

      {/* Edit Existing Invoice Modal */}
      <InvoiceFormModal
        isOpen={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setEditingInvoice(null);
        }}
        initialData={editingInvoice}
      />

      {/* Preview Drawer */}
      <FinanceDrawer
        isOpen={Boolean(previewInvoice)}
        onClose={() => setPreviewInvoice(null)}
        title={previewInvoice ? `Tax Invoice ${previewInvoice.id}` : 'Invoice Preview'}
        subtitle={
          previewInvoice
            ? `${previewPat?.fullName || previewInvoice.patientId} · ${previewInvoice.department} · ${formatDate(previewInvoice.invoiceDate)}`
            : ''
        }
        footer={
          previewInvoice && (
            <>
              {getInvoiceOutstanding(previewInvoice) > 0 &&
                getInvoiceStatus(previewInvoice) !== 'Cancelled' && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = previewInvoice;
                      setPreviewInvoice(null);
                      onOpenPaymentModal?.(target);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] border border-[#A7F3D0] bg-[#ECFDF5] text-xs font-semibold text-[#16A37A]"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    Record Payment
                  </button>
                )}
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] border border-[#E5EDF1] bg-white text-xs font-medium text-[#172B3A]"
              >
                <Printer className="w-3.5 h-3.5" />
                Print
              </button>
              <button
                type="button"
                onClick={() => {
                  const adm = admissions.find(
                    (a) =>
                      a.id === previewInvoice.linkedAdmissionId ||
                      (a.patientId === previewInvoice.patientId &&
                        a.department === previewInvoice.department)
                  );
                  const apt = !adm
                    ? appointments.find(
                        (a) =>
                          a.patientId === previewInvoice.patientId &&
                          a.department === previewInvoice.department
                      )
                    : null;
                  const docId = adm?.doctorId || apt?.doctorId;
                  const docObj = doctors.find((d) => d.id === docId);
                  downloadInvoicePDF({
                    invoice: previewInvoice,
                    patient: previewPat,
                    doctorName: docObj?.name || '',
                    referenceId: adm?.id || apt?.id || '',
                    settings,
                  });
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] bg-[#147F80] hover:bg-[#0F6B6C] text-xs font-semibold text-white"
              >
                <Download className="w-3.5 h-3.5" />
                Download PDF
              </button>
            </>
          )
        }
      >
        {previewInvoice && previewTotals && (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3.5 rounded-[12px] bg-[#F7F9FA] border border-[#E5EDF1]">
              <div>
                <p className="text-xs font-semibold text-[#172B3A]">
                  {previewPat?.fullName || previewInvoice.patientId}
                </p>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  {previewInvoice.billingType || 'OP'} · {previewInvoice.paymentMethod || 'Pending'}
                </p>
              </div>
              <Badge status={getInvoiceStatus(previewInvoice)} />
            </div>

            {previewInvoice.cancelReason && (
              <div className="p-3 rounded-[10px] bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#DC5555]">
                <strong>Cancellation Reason:</strong> {previewInvoice.cancelReason}
              </div>
            )}

            <div className="border border-[#E5EDF1] rounded-[10px] overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F7F9FA] border-b border-[#E5EDF1] text-[#64748B]">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Service</th>
                    <th className="px-3 py-2 text-right font-semibold">Qty</th>
                    <th className="px-3 py-2 text-right font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F7]">
                  {(previewInvoice.items || []).map((item, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-2.5">
                        <p className="font-medium text-[#172B3A]">{item.description}</p>
                        <p className="text-[11px] text-[#64748B]">{item.category}</p>
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-[#64748B]">
                        {item.quantity}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums font-semibold text-[#172B3A]">
                        {formatINR((Number(item.quantity) || 1) * (Number(item.unitPrice) || 0))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 rounded-[12px] border border-[#E5EDF1] space-y-1.5 text-xs">
              <div className="flex justify-between text-[#64748B]">
                <span>Subtotal</span>
                <span className="tabular-nums text-[#172B3A]">{formatINR(previewTotals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <span>GST ({previewInvoice.taxPercent ?? 5}%)</span>
                <span className="tabular-nums text-[#172B3A]">{formatINR(previewTotals.taxAmount)}</span>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <span>Discount</span>
                <span className="tabular-nums text-[#16A37A]">- {formatINR(previewTotals.discountVal)}</span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-[#172B3A] pt-2 border-t border-[#E5EDF1]">
                <span>Total Invoice Value</span>
                <span className="tabular-nums">{formatINR(previewTotals.totalAmount)}</span>
              </div>
              <div className="flex justify-between text-xs text-[#16A37A]">
                <span>Amount Received</span>
                <span className="tabular-nums font-semibold">{formatINR(previewInvoice.paidAmount)}</span>
              </div>
              <div className="flex justify-between text-xs font-semibold text-[#DC5555]">
                <span>Remaining Balance</span>
                <span className="tabular-nums">{formatINR(getInvoiceOutstanding(previewInvoice))}</span>
              </div>
            </div>
          </div>
        )}
      </FinanceDrawer>

      {/* Cancel Invoice with Reason Modal */}
      <Modal
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title={`Cancel Invoice · ${cancelTarget?.id || ''}`}
        subtitle="Provide an audit-compliant cancellation reason. Cancelled invoices are excluded from revenue totals."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!cancelTarget || !cancelReason.trim()) return;
            cancelInvoice(cancelTarget.id, cancelReason.trim());
            setCancelTarget(null);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">
              Cancellation Reason *
            </label>
            <textarea
              rows={3}
              required
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="e.g., Duplicate OP registration bill / patient opted for package billing"
              className="w-full px-3 py-2 text-xs border border-[#E5EDF1] rounded-[10px] focus:outline-none focus:border-[#147F80]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCancelTarget(null)}
              className="px-4 py-2 rounded-[10px] border border-[#E5EDF1] text-xs font-medium text-[#172B3A]"
            >
              Keep Invoice
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-[10px] bg-[#DC5555] hover:bg-[#C24141] text-xs font-semibold text-white"
            >
              Confirm Cancellation
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
