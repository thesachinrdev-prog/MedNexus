import React, { useState } from 'react';
import {
  SlidersHorizontal,
  Percent,
  ScrollText,
  Plus,
  Edit3,
  Save,
  Search,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { useFinance } from '../../../hooks/useFinance';
import DataTable from '../../../components/tables/DataTable';
import Badge from '../../../components/common/Badge';
import Modal from '../../../components/common/Modal';
import { FinanceSurface } from '../components/FinanceUI';
import { formatINR } from '../../../utils/finance';

const TARIFF_CATEGORIES = [
  'Consultation',
  'Laboratory Tests',
  'Pharmacy',
  'Room Charges',
  'Procedures',
  'Other Services',
];

export default function FinanceConfigView({ mode = 'pricing' }) {
  const { departments } = useHospital();
  const {
    serviceCatalog,
    taxConfig,
    financeAuditLogs,
    addServiceCatalogItem,
    updateServiceCatalogItem,
    updateTaxConfig,
  } = useFinance();

  const [tab, setTab] = useState(
    mode === 'tax-settings' ? 'tax' : mode === 'audit-logs' ? 'audit' : 'pricing'
  );
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');

  // Service tariff modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSrv, setEditingSrv] = useState(null);
  const [srvCode, setSrvCode] = useState('');
  const [srvName, setSrvName] = useState('');
  const [srvCat, setSrvCat] = useState(TARIFF_CATEGORIES[0]);
  const [srvDept, setSrvDept] = useState('Cardiology');
  const [srvPrice, setSrvPrice] = useState('');
  const [srvTaxable, setSrvTaxable] = useState(true);

  // Tax form
  const [taxForm, setTaxForm] = useState({ ...taxConfig });

  const activeTab =
    mode === 'tax-settings' ? 'tax' : mode === 'audit-logs' ? 'audit' : tab;

  const filteredCatalog = serviceCatalog.filter((s) => {
    const q = search.trim().toLowerCase();
    if (catFilter !== 'All' && s.category !== catFilter) return false;
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      String(s.code || '').toLowerCase().includes(q) ||
      String(s.department || '').toLowerCase().includes(q)
    );
  });

  const openAddTariff = () => {
    setEditingSrv(null);
    setSrvCode('');
    setSrvName('');
    setSrvCat('Consultation');
    setSrvDept(departments[0]?.name || 'Cardiology');
    setSrvPrice('900');
    setSrvTaxable(true);
    setModalOpen(true);
  };

  const openEditTariff = (srv) => {
    setEditingSrv(srv);
    setSrvCode(srv.code || '');
    setSrvName(srv.name || '');
    setSrvCat(srv.category || 'Consultation');
    setSrvDept(srv.department || 'All Departments');
    setSrvPrice(String(srv.unitPrice || 0));
    setSrvTaxable(Boolean(srv.taxable));
    setModalOpen(true);
  };

  const handleSaveTariff = (e) => {
    e.preventDefault();
    if (!srvName.trim()) return;
    const payload = {
      code: srvCode.trim() || `SRV-${Date.now().toString().slice(-3)}`,
      name: srvName.trim(),
      category: srvCat,
      department: srvDept,
      unitPrice: Number(srvPrice) || 0,
      taxable: srvTaxable,
    };
    if (editingSrv) {
      updateServiceCatalogItem(editingSrv.id, payload);
    } else {
      addServiceCatalogItem(payload);
    }
    setModalOpen(false);
  };

  const tariffColumns = [
    {
      key: 'code',
      label: 'Code',
      sortable: true,
      render: (r) => <span className="font-mono text-xs font-semibold text-[#147F80]">{r.code}</span>,
    },
    {
      key: 'name',
      label: 'Hospital Service / Charge Item',
      sortable: true,
      render: (r) => (
        <div>
          <p className="text-xs font-semibold text-[#172B3A]">{r.name}</p>
          <p className="text-[11px] text-[#64748B]">{r.department}</p>
        </div>
      ),
    },
    { key: 'category', label: 'Category', sortable: true },
    {
      key: 'unitPrice',
      label: 'Configured Tariff',
      align: 'right',
      sortable: true,
      render: (r) => (
        <span className="text-xs font-semibold text-[#172B3A] tabular-nums">
          {formatINR(r.unitPrice)}
        </span>
      ),
    },
    {
      key: 'taxable',
      label: 'Taxable',
      render: (r) => <Badge status={r.taxable ? 'Active' : 'Inactive'} label={r.taxable ? 'GST Applicable' : 'Exempt'} />,
    },
    {
      key: 'actions',
      label: 'Edit',
      align: 'right',
      render: (r) => (
        <button
          type="button"
          onClick={() => openEditTariff(r)}
          className="p-1.5 rounded-[8px] text-[#64748B] hover:text-[#147F80] hover:bg-[#F0FDFA]"
          title="Edit tariff"
        >
          <Edit3 className="w-3.5 h-3.5" />
        </button>
      ),
    },
  ];

  const auditColumns = [
    {
      key: 'id',
      label: 'Audit ID',
      render: (r) => <span className="font-mono text-xs font-semibold text-[#172B3A]">{r.id}</span>,
    },
    {
      key: 'action',
      label: 'Finance Event',
      render: (r) => (
        <div>
          <p className="text-xs font-semibold text-[#172B3A]">{r.action}</p>
          <p className="text-[11px] font-mono text-[#147F80]">{r.target}</p>
        </div>
      ),
    },
    {
      key: 'detail',
      label: 'Audit Detail',
      render: (r) => <span className="text-xs text-[#64748B]">{r.detail}</span>,
    },
    { key: 'actor', label: 'Actor' },
    {
      key: 'timestamp',
      label: 'Timestamp',
      render: (r) => <span className="text-xs font-mono text-[#64748B]">{r.timestamp}</span>,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">
            Financial Management
          </p>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[#172B3A] mt-0.5">
            {activeTab === 'tax'
              ? 'Tax & Discount Rules'
              : activeTab === 'audit'
              ? 'Finance Governance Audit Logs'
              : 'Service Pricing & Tariff Master'}
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Configure clinical, lab, ward &amp; procedure charges while keeping historical issued invoices immutable.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 rounded-[10px] bg-white border border-[#E5EDF1]">
            <button
              type="button"
              onClick={() => setTab('pricing')}
              className={`px-3 py-1.5 rounded-[8px] text-xs font-medium ${
                activeTab === 'pricing' ? 'bg-[#147F80] text-white' : 'text-[#64748B]'
              }`}
            >
              Service Pricing
            </button>
            <button
              type="button"
              onClick={() => setTab('tax')}
              className={`px-3 py-1.5 rounded-[8px] text-xs font-medium ${
                activeTab === 'tax' ? 'bg-[#147F80] text-white' : 'text-[#64748B]'
              }`}
            >
              Tax &amp; Discounts
            </button>
            <button
              type="button"
              onClick={() => setTab('audit')}
              className={`px-3 py-1.5 rounded-[8px] text-xs font-medium ${
                activeTab === 'audit' ? 'bg-[#147F80] text-white' : 'text-[#64748B]'
              }`}
            >
              Audit Logs ({financeAuditLogs.length})
            </button>
          </div>
          {activeTab === 'pricing' && (
            <button
              type="button"
              onClick={openAddTariff}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[10px] bg-[#147F80] hover:bg-[#0F6B6C] text-white text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Tariff
            </button>
          )}
        </div>
      </div>

      {activeTab === 'pricing' && (
        <FinanceSurface
          icon={SlidersHorizontal}
          title="Master Service Tariff Catalog"
          subtitle="Updates apply to newly generated invoices without altering historical billing values"
        >
          <div className="mb-4 flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search service code, name, or department..."
                className="w-full h-9 pl-9 pr-3 text-xs bg-[#F7F9FA] border border-[#E5EDF1] rounded-[10px]"
              />
            </div>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-[10px] bg-white"
            >
              <option value="All">All Service Categories</option>
              {TARIFF_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <DataTable columns={tariffColumns} data={filteredCatalog} pageSize={10} />
        </FinanceSurface>
      )}

      {activeTab === 'tax' && (
        <FinanceSurface
          icon={Percent}
          title="GST, Discount Caps & Invoice Credit Rules"
          subtitle="Global tax percentages and discount guardrails for new invoices"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateTaxConfig({
                defaultGstPercent: Number(taxForm.defaultGstPercent) || 0,
                pharmacyGstPercent: Number(taxForm.pharmacyGstPercent) || 0,
                roomRentGstPercent: Number(taxForm.roomRentGstPercent) || 0,
                seniorCitizenDiscountPercent: Number(taxForm.seniorCitizenDiscountPercent) || 0,
                staffDiscountPercent: Number(taxForm.staffDiscountPercent) || 0,
                maxAutoDiscountPercent: Number(taxForm.maxAutoDiscountPercent) || 0,
                paymentTermsDays: Number(taxForm.paymentTermsDays) || 3,
                invoicePrefix: taxForm.invoicePrefix || 'INV',
              });
            }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Default Hospital GST (%)</label>
              <input
                type="number"
                value={taxForm.defaultGstPercent}
                onChange={(e) => setTaxForm((p) => ({ ...p, defaultGstPercent: e.target.value }))}
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Pharmacy GST Slab (%)</label>
              <input
                type="number"
                value={taxForm.pharmacyGstPercent}
                onChange={(e) => setTaxForm((p) => ({ ...p, pharmacyGstPercent: e.target.value }))}
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Room Rent GST (%)</label>
              <input
                type="number"
                value={taxForm.roomRentGstPercent}
                onChange={(e) => setTaxForm((p) => ({ ...p, roomRentGstPercent: e.target.value }))}
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Senior Citizen Discount (%)</label>
              <input
                type="number"
                value={taxForm.seniorCitizenDiscountPercent}
                onChange={(e) => setTaxForm((p) => ({ ...p, seniorCitizenDiscountPercent: e.target.value }))}
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Staff Welfare Discount (%)</label>
              <input
                type="number"
                value={taxForm.staffDiscountPercent}
                onChange={(e) => setTaxForm((p) => ({ ...p, staffDiscountPercent: e.target.value }))}
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Credit Due Terms (Days)</label>
              <input
                type="number"
                value={taxForm.paymentTermsDays}
                onChange={(e) => setTaxForm((p) => ({ ...p, paymentTermsDays: e.target.value }))}
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Invoice Prefix</label>
              <input
                type="text"
                value={taxForm.invoicePrefix}
                onChange={(e) => setTaxForm((p) => ({ ...p, invoicePrefix: e.target.value }))}
                className="w-full h-9 px-3 text-xs font-mono border border-[#E5EDF1] rounded-[10px]"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full h-9 inline-flex items-center justify-center gap-1.5 rounded-[10px] bg-[#147F80] hover:bg-[#0F6B6C] text-xs font-semibold text-white"
              >
                <Save className="w-3.5 h-3.5" />
                Save Policy
              </button>
            </div>
          </form>
        </FinanceSurface>
      )}

      {activeTab === 'audit' && (
        <FinanceSurface
          icon={ScrollText}
          title="Financial Audit Trail"
          subtitle="Immutable chronological log of invoice edits, payments, refunds, claims & tariff changes"
        >
          <DataTable columns={auditColumns} data={financeAuditLogs} pageSize={10} />
        </FinanceSurface>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingSrv ? `Edit Service Tariff · ${editingSrv.code}` : 'Add Service Pricing Tariff'}
        subtitle="Past invoices keep their original prices; only future invoices reflect tariff updates."
      >
        <form onSubmit={handleSaveTariff} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Billing Code</label>
              <input
                type="text"
                value={srvCode}
                onChange={(e) => setSrvCode(e.target.value)}
                placeholder="e.g., CONS-CARD"
                className="w-full h-9 px-3 text-xs font-mono border border-[#E5EDF1] rounded-[10px]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Category *</label>
              <select
                value={srvCat}
                onChange={(e) => setSrvCat(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-[10px]"
              >
                {TARIFF_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Service Name *</label>
            <input
              type="text"
              required
              value={srvName}
              onChange={(e) => setSrvName(e.target.value)}
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-center">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Department</label>
              <select
                value={srvDept}
                onChange={(e) => setSrvDept(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-[10px]"
              >
                <option value="All Departments">All Departments</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
                <option value="ICU">ICU</option>
                <option value="Private Ward">Private Ward</option>
                <option value="General Ward">General Ward</option>
                <option value="Laboratory">Laboratory</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Tariff Amount (INR) *</label>
              <input
                type="number"
                min="0"
                required
                value={srvPrice}
                onChange={(e) => setSrvPrice(e.target.value)}
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px] tabular-nums"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-[#172B3A]">
            <input
              type="checkbox"
              checked={srvTaxable}
              onChange={(e) => setSrvTaxable(e.target.checked)}
              className="rounded border-[#CBD5E1]"
            />
            <span>Apply standard hospital GST slab</span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-[10px] border border-[#E5EDF1] text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-[10px] bg-[#147F80] hover:bg-[#0F6B6C] text-xs font-semibold text-white"
            >
              {editingSrv ? 'Save Tariff' : 'Create Tariff'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
