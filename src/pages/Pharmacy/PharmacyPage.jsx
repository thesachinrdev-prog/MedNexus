import React, { useState, useMemo, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import {
  Pill,
  Plus,
  Search,
  Edit3,
  Trash2,
  AlertTriangle,
  PackageCheck,
  PackageX,
  Clock,
  PlusCircle,
  MinusCircle,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import PageHeader from '../../components/common/PageHeader';
import KpiCard from '../../components/common/KpiCard';
import DataTable from '../../components/tables/DataTable';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { computeMedicineStockStatus, formatDate, formatINR } from '../../utils/formatters';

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
    addMedicine,
    updateMedicine,
    adjustMedicineStock,
    deleteMedicine,
  } = useHospital();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editingMed, setEditingMed] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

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
            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50"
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
        title="Pharmacy Inventory"
        subtitle="Track medicine batches, stock thresholds, expiry alerts, and unit dispensing."
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingMed(null);
              setFormOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Medicine
          </button>
        }
      />

      {/* Inventory Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Total SKUs"
          value={summary.total}
          change="8 Categories"
          comparison="active inventory"
          trend="up"
          icon={Pill}
          accentColor="navy"
        />
        <KpiCard
          title="Healthy In Stock"
          value={summary.inStock}
          change={`${summary.total ? Math.round((summary.inStock / summary.total) * 100) : 0}%`}
          comparison="above reorder level"
          trend="up"
          icon={PackageCheck}
          accentColor="emerald"
        />
        <KpiCard
          title="Low / Out of Stock"
          value={summary.lowOrOut}
          change="Reorder Alert"
          comparison="requires procurement"
          trend={summary.lowOrOut > 0 ? 'down' : 'up'}
          icon={PackageX}
          accentColor="rose"
        />
        <KpiCard
          title="Expiring Within 45d"
          value={summary.expiringSoon}
          change="Batch Watch"
          comparison="near-expiry stock"
          trend={summary.expiringSoon > 0 ? 'down' : 'up'}
          icon={Clock}
          accentColor="amber"
        />
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-card flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search medicine name, batch number, manufacturer, or ID..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50/70 focus:bg-white focus:outline-none focus:border-teal-600"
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

