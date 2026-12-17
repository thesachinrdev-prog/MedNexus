import React, { useState, useMemo, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import {
  Pill,
  Plus,
  Search,
  Edit3,
  Trash2,
  AlertTriangle,
  PlusCircle,
  MinusCircle,
  Truck,
  ArrowLeftRight,
  FileText,
  ReceiptIndianRupee,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Button from '../../components/common/Button';
import { computeMedicineStockStatus, formatDate, formatINR } from '../../utils/formatters';
import { AdminSegmentedTabs, MetricFilterRibbon } from '../../modules/admin/components/AdminUI';

const CATEGORIES = [
  'All',
  'Analgesic',
  'Antibiotic',
  'Cardiovascular',
  'Antidiabetic',
  'Respiratory',
  'Gastrointestinal',
  'Neurological',
  'Supplement',
];

export default function PharmacyPage() {
  const {
    medicines,
    prescriptions,
    patients,
    doctors,
    suppliers,
    pharmacyTransactions,
    addMedicine,
    updateMedicine,
    adjustMedicineStock,
    dispensePrescription,
    deleteMedicine,
    addSupplier,
    getPatientById,
    getDoctorById,
  } = useHospital();

  const [activeTab, setActiveTab] = useState('inventory');
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState('All');

  const [formOpen, setFormOpen] = useState(false);
  const [supplierModalOpen, setSupplierModalOpen] = useState(false);
  const [dispenseTarget, setDispenseTarget] = useState(null);
  const [dispenseMedId, setDispenseMedId] = useState('');
  const [dispenseQty, setDispenseQty] = useState(10);
  const [dispenseGenerateBill, setDispenseGenerateBill] = useState(true);
  const [supForm, setSupForm] = useState({ name: '', contactPerson: '', phone: '', email: '', city: '', category: '' });
  const [editingMed, setEditingMed] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const activePrescriptions = useMemo(
    () => (prescriptions || []).filter((rx) => rx.status === 'Active'),
    [prescriptions]
  );

  const openDispenseModal = (rx) => {
    const matched =
      medicines.find((m) => rx.medication.toLowerCase().includes(m.name.toLowerCase().split(' ')[1] || m.name.toLowerCase())) ||
      medicines.find((m) => m.stockQuantity > 0) ||
      medicines[0];
    setDispenseTarget(rx);
    setDispenseMedId(matched?.id || '');
    setDispenseQty(10);
    setDispenseGenerateBill(true);
  };

  const enrichedMedicines = useMemo(
    () =>
      medicines.map((m) => ({
        ...m,
        stockStatus: computeMedicineStockStatus(m),
      })),
    [medicines]
  );

  const summary = useMemo(() => {
    const total = enrichedMedicines.length;
    const inStock = enrichedMedicines.filter((m) => m.stockStatus === 'In Stock').length;
    const lowOrOut = enrichedMedicines.filter(
      (m) => m.stockStatus === 'Low Stock' || m.stockStatus === 'Out of Stock'
    ).length;
    const expiringSoon = enrichedMedicines.filter((m) => m.stockStatus === 'Expiring Soon').length;
    return { total, inStock, lowOrOut, expiringSoon };
  }, [enrichedMedicines]);

  const filteredMeds = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedMedicines.filter((m) => {
      const matchesSearch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q) ||
        m.manufacturer.toLowerCase().includes(q) ||
        m.batchNumber.toLowerCase().includes(q);
      const matchesCat = catFilter === 'All' || m.category === catFilter;
      const matchesStock = stockFilter === 'All' || m.stockStatus === stockFilter;
      return matchesSearch && matchesCat && matchesStock;
    });
  }, [enrichedMedicines, search, catFilter, stockFilter]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (formOpen) {
      if (editingMed) {
        reset({ ...editingMed });
      } else {
        reset({
          name: '',
          category: 'Analgesic',
          manufacturer: '',
          batchNumber: '',
          stockQuantity: 100,
          reorderLevel: 50,
          unitPrice: 120,
          expiryDate: '',
        });
      }
    }
  }, [formOpen, editingMed, reset]);

  const onSubmit = (values) => {
    if (editingMed) {
      updateMedicine(editingMed.id, values);
    } else {
      addMedicine(values);
    }
    setFormOpen(false);
    setEditingMed(null);
  };

  const columns = [
    {
      key: 'id',
      label: 'Med ID',
      sortable: true,
      render: (r) => (
        <span className="font-mono text-xs font-semibold bg-slate-100 px-2 py-0.5 rounded">{r.id}</span>
      ),
    },
    {
      key: 'name',
      label: 'Medicine & Manufacturer',
      sortable: true,
      render: (r) => (
        <div className="min-w-[180px]">
          <p className="text-xs font-semibold text-ink-primary">{r.name}</p>
          <p className="text-[11px] text-slate-500">
            {r.manufacturer} · Batch {r.batchNumber}
          </p>
        </div>
      ),
    },
    {
      key: 'category',
      label: 'Category',
      sortable: true,
      render: (r) => (
        <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
          {r.category}
        </span>
      ),
    },
    {
      key: 'stockQuantity',
      label: 'Stock Qty',
      sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => adjustMedicineStock(r.id, -10)}
            className="text-slate-400 hover:text-red-600"
            title="Dispense 10 units"
          >
            <MinusCircle className="w-3.5 h-3.5" />
          </button>
          <span className="font-mono text-xs font-bold text-ink-primary w-9 text-center">
            {r.stockQuantity}
          </span>
          <button
            type="button"
            onClick={() => adjustMedicineStock(r.id, 25)}
            className="text-slate-400 hover:text-emerald-600"
            title="Restock +25 units"
          >
            <PlusCircle className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
    {
      key: 'unitPrice',
      label: 'Unit Price',
      sortable: true,
      render: (r) => <span className="text-xs font-semibold">{formatINR(r.unitPrice)}</span>,
    },
    {
      key: 'expiryDate',
      label: 'Expiry Date',
      sortable: true,
      render: (r) => <span className="text-xs text-slate-600 whitespace-nowrap">{formatDate(r.expiryDate)}</span>,
    },
    {
      key: 'stockStatus',
      label: 'Status',
      sortable: true,
      render: (r) => <Badge status={r.stockStatus} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => {
              setEditingMed(r);
              setFormOpen(true);
            }}
            className="p-1.5 rounded-lg text-slate-500 hover:text-[#147F80] hover:bg-[#F0FDFA]"
            title="Edit Medicine"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(r)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50"
            title="Delete Medicine"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Pharmacy Inventory & Supply"
        subtitle="Track medicine batches, expiry & low-stock alerts, supplier records, and dispensing transactions."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              icon={Truck}
              onClick={() => setSupplierModalOpen(true)}
            >
              Add Supplier
            </Button>
            <Button
              size="sm"
              icon={Plus}
              onClick={() => {
                setEditingMed(null);
                setFormOpen(true);
              }}
            >
              Add Medicine
            </Button>
          </div>
        }
      />

      {/* Interactive Formulary Ribbon */}
      <MetricFilterRibbon
        activeId={
          activeTab === 'prescriptions'
            ? 'rx'
            : activeTab === 'alerts'
            ? 'alerts'
            : stockFilter === 'In Stock'
            ? 'healthy'
            : 'all'
        }
        items={[
          {
            id: 'all',
            label: 'Total Formulary SKUs',
            value: summary.total,
            meta: '8 categories',
            onClick: () => {
              setActiveTab('inventory');
              setStockFilter('All');
            },
          },
          {
            id: 'healthy',
            label: 'Healthy Stock',
            value: summary.inStock,
            meta: `${summary.total ? Math.round((summary.inStock / summary.total) * 100) : 0}% ready`,
            tone: 'success',
            onClick: () => {
              setActiveTab('inventory');
              setStockFilter('In Stock');
            },
          },
          {
            id: 'alerts',
            label: 'Reorder & Near-Expiry',
            value: summary.lowOrOut + summary.expiringSoon,
            meta: `${summary.lowOrOut} low/out · ${summary.expiringSoon} exp <45d`,
            tone: summary.lowOrOut + summary.expiringSoon > 0 ? 'warning' : 'success',
            onClick: () => setActiveTab('alerts'),
          },
          {
            id: 'rx',
            label: 'Pending Rx Dispense',
            value: activePrescriptions.length,
            meta: 'ready to fulfill',
            onClick: () => setActiveTab('prescriptions'),
          },
        ]}
      />

      <AdminSegmentedTabs
        layoutId="pharmacy-module-tabs"
        value={activeTab}
        onChange={setActiveTab}
        options={[
          { id: 'inventory', label: 'Medicine Inventory', icon: Pill, count: enrichedMedicines.length },
          { id: 'prescriptions', label: 'Rx Dispense Queue', icon: FileText, count: activePrescriptions.length },
          { id: 'alerts', label: 'Low Stock & Expiry', icon: AlertTriangle, count: summary.lowOrOut + summary.expiringSoon },
          { id: 'suppliers', label: 'Supplier Records', icon: Truck, count: (suppliers || []).length },
          { id: 'transactions', label: 'Transactions Ledger', icon: ArrowLeftRight, count: (pharmacyTransactions || []).length },
        ]}
      />

      {activeTab === 'inventory' && (
        <>
          {/* Filters */}
          <div className="bg-white rounded-xl border border-[#E5EDF1] p-4 shadow-card flex flex-col lg:flex-row lg:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search medicine name, batch number, manufacturer, or ID..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-[#E5EDF1] rounded-lg bg-[#F8FAFC] focus:bg-white focus:outline-none focus:border-[#147F80] transition-colors"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c === 'All' ? 'All Categories' : c}
                  </option>
                ))}
              </select>

              <select
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value)}
                className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white"
              >
                <option value="All">All Stock Indicators</option>
                <option value="In Stock">In Stock</option>
                <option value="Low Stock">Low Stock</option>
                <option value="Out of Stock">Out of Stock</option>
                <option value="Expiring Soon">Expiring Soon</option>
              </select>
            </div>
          </div>

          {summary.lowOrOut > 0 && (
            <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
              <span>
                <strong>Inventory Notice:</strong> {summary.lowOrOut} medicine items are either out of stock or below reorder threshold. Use the <strong>+</strong> button in the Stock Qty column to restock quickly.
              </span>
            </div>
          )}

          <DataTable columns={columns} data={filteredMeds} pageSize={8} />
        </>
      )}

      {activeTab === 'prescriptions' && (
        <DataTable
          columns={[
            { key: 'id', label: 'Rx ID', sortable: true, render: (r) => <span className="font-mono text-xs font-semibold text-[#172B3A]">{r.id}</span> },
            {
              key: 'patientId',
              label: 'Patient & Prescriber',
              render: (r) => {
                const pat = getPatientById?.(r.patientId);
                const doc = getDoctorById?.(r.doctorId);
                return (
                  <div>
                    <p className="text-xs font-semibold text-[#172B3A]">{pat?.fullName || r.patientId}</p>
                    <p className="text-[11px] text-[#64748B]">{doc?.name || r.doctorId}</p>
                  </div>
                );
              },
            },
            {
              key: 'medication',
              label: 'Prescribed Medicine & Regimen',
              render: (r) => (
                <div>
                  <p className="text-xs font-semibold text-[#172B3A]">{r.medication}</p>
                  <p className="text-[11px] text-[#64748B]">{r.dosage} · {r.frequency} · {r.duration}</p>
                </div>
              ),
            },
            { key: 'prescribedDate', label: 'Ordered', render: (r) => <span className="text-xs text-[#64748B]">{formatDate(r.prescribedDate)}</span> },
            { key: 'status', label: 'Status', render: (r) => <Badge status={r.status} /> },
            {
              key: 'actions',
              label: 'Dispense',
              align: 'right',
              render: (r) => (
                <Button size="xs" icon={ReceiptIndianRupee} onClick={() => openDispenseModal(r)}>
                  Dispense & Bill
                </Button>
              ),
            },
          ]}
          data={activePrescriptions}
          pageSize={8}
          emptyTitle="No pending prescriptions"
          emptyDescription="All active doctor prescriptions have been dispensed."
        />
      )}

      {activeTab === 'alerts' && (
        <DataTable
          columns={columns}
          data={enrichedMedicines.filter((m) => m.stockStatus !== 'In Stock')}
          pageSize={8}
          emptyTitle="All medicine batches healthy"
          emptyDescription="No low-stock, out-of-stock, or near-expiry alerts right now."
        />
      )}

      {activeTab === 'suppliers' && (
        <DataTable
          columns={[
            { key: 'id', label: 'Vendor ID', sortable: true, render: (r) => <span className="font-mono text-xs font-semibold text-[#172B3A]">{r.id}</span> },
            {
              key: 'name',
              label: 'Supplier & City',
              sortable: true,
              render: (r) => (
                <div>
                  <p className="text-xs font-semibold text-[#172B3A]">{r.name}</p>
                  <p className="text-[11px] text-[#64748B]">{r.city} · GSTIN: {r.gstin || 'Registered'}</p>
                </div>
              ),
            },
            {
              key: 'contactPerson',
              label: 'Contact Point',
              render: (r) => (
                <div>
                  <p className="text-xs font-medium text-[#172B3A]">{r.contactPerson}</p>
                  <p className="text-[11px] text-[#64748B]">{r.phone}</p>
                </div>
              ),
            },
            { key: 'category', label: 'Formulary Focus', render: (r) => <span className="text-xs text-[#64748B]">{r.category}</span> },
            { key: 'lastDelivery', label: 'Last Delivery', sortable: true, render: (r) => <span className="text-xs text-[#64748B]">{formatDate(r.lastDelivery)}</span> },
            { key: 'status', label: 'Status', render: (r) => <Badge status={r.status} /> },
          ]}
          data={suppliers || []}
          pageSize={8}
        />
      )}

      {activeTab === 'transactions' && (
        <DataTable
          columns={[
            { key: 'id', label: 'Txn ID', sortable: true, render: (r) => <span className="font-mono text-xs font-semibold text-[#172B3A]">{r.id}</span> },
            {
              key: 'medicineName',
              label: 'Medicine & Ref',
              sortable: true,
              render: (r) => (
                <div>
                  <p className="text-xs font-semibold text-[#172B3A]">{r.medicineName}</p>
                  <p className="text-[11px] text-[#64748B]">{r.party} · {r.reference}</p>
                </div>
              ),
            },
            { key: 'type', label: 'Type', sortable: true, render: (r) => <Badge status={r.type} /> },
            { key: 'quantity', label: 'Units', sortable: true, render: (r) => <span className="font-mono text-xs font-semibold text-[#172B3A]">{r.quantity}</span> },
            { key: 'totalValue', label: 'Value', sortable: true, render: (r) => <span className="text-xs font-semibold text-[#172B3A] tabular-nums">{formatINR(r.totalValue)}</span> },
            { key: 'date', label: 'Date', sortable: true, render: (r) => <span className="text-xs text-[#64748B]">{formatDate(r.date)}</span> },
            { key: 'handledBy', label: 'Handled By', render: (r) => <span className="text-xs text-[#64748B]">{r.handledBy}</span> },
          ]}
          data={pharmacyTransactions || []}
          pageSize={8}
        />
      )}

      {/* Add Supplier Modal */}
      <Modal
        isOpen={supplierModalOpen}
        onClose={() => setSupplierModalOpen(false)}
        title="Add Pharmaceutical Supplier"
        subtitle="Register an authorized distributor into the hospital procurement ledger."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!supForm.name.trim()) return;
            addSupplier(supForm);
            setSupForm({ name: '', contactPerson: '', phone: '', email: '', city: '', category: '' });
            setSupplierModalOpen(false);
          }}
          className="space-y-3.5"
        >
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Distributor Name *</label>
            <input
              required
              value={supForm.name}
              onChange={(e) => setSupForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g., MedPlus Institutional Supply"
              className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Contact Person</label>
              <input
                value={supForm.contactPerson}
                onChange={(e) => setSupForm((f) => ({ ...f, contactPerson: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Phone</label>
              <input
                value={supForm.phone}
                onChange={(e) => setSupForm((f) => ({ ...f, phone: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">City</label>
              <input
                value={supForm.city}
                onChange={(e) => setSupForm((f) => ({ ...f, city: e.target.value }))}
                placeholder="Madurai, TN"
                className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Formulary Focus</label>
              <input
                value={supForm.category}
                onChange={(e) => setSupForm((f) => ({ ...f, category: e.target.value }))}
                placeholder="Antibiotics & Critical Care"
                className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[#E5EDF1]">
            <Button variant="secondary" onClick={() => setSupplierModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Supplier</Button>
          </div>
        </form>
      </Modal>

      {/* Dispense Prescription & Generate Pharmacy Bill Modal */}
      <Modal
        isOpen={Boolean(dispenseTarget)}
        onClose={() => setDispenseTarget(null)}
        title={dispenseTarget ? `Dispense Prescription · ${dispenseTarget.id}` : 'Dispense Prescription'}
        subtitle={dispenseTarget ? `${dispenseTarget.medication} (${dispenseTarget.dosage})` : ''}
      >
        {dispenseTarget && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const ok = dispensePrescription(
                dispenseTarget.id,
                dispenseMedId,
                dispenseQty,
                dispenseGenerateBill
              );
              if (ok) setDispenseTarget(null);
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">
                Match Inventory Medicine SKU *
              </label>
              <select
                value={dispenseMedId}
                onChange={(e) => setDispenseMedId(e.target.value)}
                required
                className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg bg-white"
              >
                {medicines.map((m) => (
                  <option key={m.id} value={m.id} disabled={m.stockQuantity <= 0}>
                    {m.name} · Stock: {m.stockQuantity} · {formatINR(m.unitPrice)}/unit
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#172B3A] mb-1">Dispense Quantity *</label>
                <input
                  type="number"
                  min="1"
                  value={dispenseQty}
                  onChange={(e) => setDispenseQty(Number(e.target.value))}
                  required
                  className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg"
                />
              </div>
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E5EDF1]">
                <p className="text-[11px] text-[#64748B]">Estimated Pharmacy Charge</p>
                <p className="text-sm font-semibold text-[#147F80] mt-0.5 tabular-nums">
                  {formatINR(
                    (medicines.find((m) => m.id === dispenseMedId)?.unitPrice || 0) * (Number(dispenseQty) || 0)
                  )}
                </p>
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs text-[#172B3A]">
              <input
                type="checkbox"
                checked={dispenseGenerateBill}
                onChange={(e) => setDispenseGenerateBill(e.target.checked)}
                className="rounded text-[#147F80]"
              />
              Automatically generate Pharmacy invoice in Billing & Payments
            </label>
            <div className="flex justify-end gap-2 pt-3 border-t border-[#E5EDF1]">
              <Button variant="secondary" onClick={() => setDispenseTarget(null)}>Cancel</Button>
              <Button type="submit">Confirm Dispense</Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Add/Edit Medicine Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingMed(null);
        }}
        title={editingMed ? `Edit Medicine · ${editingMed.id}` : 'Add New Medicine'}
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 text-xs font-medium border border-slate-200 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="medicine-form"
              className="px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg"
            >
              {editingMed ? 'Update Medicine' : 'Add to Inventory'}
            </button>
          </>
        }
      >
        <form id="medicine-form" onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">Medicine Name *</label>
            <input
              type="text"
              placeholder="e.g., Paracetamol 650mg"
              {...register('name', { required: 'Medicine name is required' })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
            {errors.name && <p className="text-[11px] text-red-600 mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Category *</label>
            <select
              {...register('category')}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              {CATEGORIES.slice(1).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Manufacturer *</label>
            <input
              type="text"
              placeholder="Cipla Ltd"
              {...register('manufacturer', { required: 'Manufacturer is required' })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Batch Number *</label>
            <input
              type="text"
              placeholder="CIP-2026A"
              {...register('batchNumber', { required: 'Batch number is required' })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Expiry Date *</label>
            <input
              type="date"
              {...register('expiryDate', { required: 'Expiry date is required' })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Stock Quantity *</label>
            <input
              type="number"
              min="0"
              {...register('stockQuantity', { required: true, min: 0 })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Unit Price (₹) *</label>
            <input
              type="number"
              min="1"
              {...register('unitPrice', { required: true, min: 1 })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Reorder Alert Threshold</label>
            <input
              type="number"
              min="5"
              {...register('reorderLevel')}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMedicine(deleteTarget.id)}
        title="Delete Medicine"
        message={`Remove ${deleteTarget?.name} (Batch ${deleteTarget?.batchNumber}) from pharmacy inventory?`}
        confirmLabel="Remove Medicine"
      />
    </div>
  );
}

