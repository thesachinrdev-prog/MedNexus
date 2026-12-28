import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Edit3,
  Eye,
  Plus,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import Badge from '../../../components/common/Badge';
import Button from '../../../components/common/Button';
import DataTable from '../../../components/tables/DataTable';
import { AdminDrawer } from '../../admin/components/AdminUI';
import OperationsFilterBar from '../../operations/components/OperationsFilterBar';
import { formatDate, formatINR } from '../../../utils/formatters';
import { PHARMACY_CATEGORIES } from './pharmacyCatalog';

const STOCK_STATUS_FILTERS = [
  'All',
  'In Stock',
  'Low Stock',
  'Out of Stock',
  'Expiring Soon',
  'Expired',
];

/**
 * Medicine Inventory Catalog & Stock Administration Tab (Level 2).
 */
export default function PharmacyInventoryTab({
  hydratedMedicines = [],
  pharmacyTransactions = [],
  onAddMedicine,
  onEditMedicine,
  onAdjustStock,
  onCreatePO,
  onDeleteMedicine,
}) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [drawerMed, setDrawerMed] = useState(null);

  const availableCategories = useMemo(() => {
    const set = new Set(PHARMACY_CATEGORIES);
    hydratedMedicines.forEach((m) => m.category && set.add(m.category));
    return ['All', ...Array.from(set)];
  }, [hydratedMedicines]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return hydratedMedicines.filter((m) => {
      if (categoryFilter !== 'All' && m.category !== categoryFilter) return false;
      if (statusFilter !== 'All' && m.stockStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.genericName.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q) ||
        m.batchNumber.toLowerCase().includes(q) ||
        m.manufacturer.toLowerCase().includes(q)
      );
    });
  }, [hydratedMedicines, search, categoryFilter, statusFilter]);

  const drawerHistory = useMemo(() => {
    if (!drawerMed) return [];
    return pharmacyTransactions.filter((t) => t.medicineId === drawerMed.id);
  }, [drawerMed, pharmacyTransactions]);

  const columns = useMemo(
    () => [
      {
        key: 'name',
        label: 'Medicine & Generic Formulation',
        sortable: true,
        render: (m) => (
          <div className="min-w-[210px]">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10.5px] font-semibold text-[#147F80] bg-[#F0FDFA] border border-[#CCFBF1] px-1.5 py-0.5 rounded">
                {m.id}
              </span>
              <span className="text-xs font-semibold text-[#172B3A]">{m.name}</span>
            </div>
            <p className="text-[11px] text-[#64748B] mt-0.5">{m.genericName}</p>
          </div>
        ),
      },
      {
        key: 'category',
        label: 'Category & Manufacturer',
        sortable: true,
        render: (m) => (
          <div className="min-w-[140px]">
            <p className="text-xs font-medium text-[#172B3A]">{m.category}</p>
            <p className="text-[11px] text-[#64748B]">{m.manufacturer}</p>
          </div>
        ),
      },
      {
        key: 'batchNumber',
        label: 'Batch & Expiry',
        sortable: true,
        render: (m) => (
          <div className="whitespace-nowrap">
            <span className="font-mono text-[11px] text-[#172B3A]">{m.batchNumber}</span>
            <p
              className={`text-[11px] tabular-nums ${
                m.isExpired
                  ? 'text-[#DC5353] font-semibold'
                  : m.isExpiringSoon
                  ? 'text-[#D97706] font-medium'
                  : 'text-[#64748B]'
              }`}
            >
              Exp {formatDate(m.expiryDate)}
            </p>
          </div>
        ),
      },
      {
        key: 'stockQuantity',
        label: 'Available Qty',
        sortable: true,
        render: (m) => (
          <div className="whitespace-nowrap tabular-nums">
            <span className="text-xs font-bold text-[#172B3A]">{m.stockQuantity}</span>{' '}
            <span className="text-[10.5px] text-[#64748B]">/ min {m.reorderLevel}</span>
          </div>
        ),
      },
      {
        key: 'unitPrice',
        label: 'Unit Price',
        sortable: true,
        render: (m) => (
          <span className="text-xs font-semibold text-[#172B3A] tabular-nums whitespace-nowrap">
            {formatINR(m.unitPrice)}
          </span>
        ),
      },
      {
        key: 'stockStatus',
        label: 'Status',
        sortable: true,
        render: (m) => <Badge status={m.stockStatus} size="sm" />,
      },
      {
        key: 'actions',
        label: 'Actions',
        render: (m) => (
          <div className="flex items-center gap-1 whitespace-nowrap">
            <button
              type="button"
              title="View SKU Details"
              onClick={() => setDrawerMed(m)}
              className="p-1.5 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#FAFBFC] text-[#64748B] hover:text-[#172B3A]"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Adjust Stock Level"
              onClick={() => onAdjustStock(m)}
              className="px-2 py-1 rounded-lg border border-[#E5EDF1] bg-[#FAFBFC] hover:bg-white text-[11px] font-medium text-[#172B3A] inline-flex items-center gap-1"
            >
              <ArrowUpDown className="w-3 h-3 text-[#147F80]" />
              Stock
            </button>
            <button
              type="button"
              title="Edit Medicine"
              onClick={() => onEditMedicine(m)}
              className="p-1.5 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#FAFBFC] text-[#64748B] hover:text-[#172B3A]"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Remove Medicine"
              onClick={() => onDeleteMedicine(m)}
              className="p-1.5 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#FEF2F2] text-[#64748B] hover:text-[#DC5353]"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ),
      },
    ],
    [onAdjustStock, onEditMedicine, onDeleteMedicine]
  );

  const hasActiveFilters = Boolean(search || categoryFilter !== 'All' || statusFilter !== 'All');

  return (
    <div className="space-y-4">
      <OperationsFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search medicine name, generic, SKU ID, or batch..."
        matchingCount={filtered.length}
        totalCount={hydratedMedicines.length}
        hasActiveFilters={hasActiveFilters}
        onReset={() => {
          setSearch('');
          setCategoryFilter('All');
          setStatusFilter('All');
        }}
      >
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter medicine category"
          className="h-9 px-2.5 text-xs bg-[#FAFBFC] border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80]"
        >
          {availableCategories.map((cat) => (
            <option key={cat} value={cat}>
              {cat === 'All' ? 'Category: All' : cat}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter stock status"
          className="h-9 px-2.5 text-xs bg-[#FAFBFC] border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80]"
        >
          {STOCK_STATUS_FILTERS.map((st) => (
            <option key={st} value={st}>
              Status: {st}
            </option>
          ))}
        </select>

        <Button size="sm" variant="primary" icon={Plus} onClick={onAddMedicine} className="h-9">
          Add Medicine
        </Button>
      </OperationsFilterBar>

      <DataTable columns={columns} data={filtered} pageSize={10} />

      {/* Medicine SKU Details & Batch Audit Drawer */}
      <AdminDrawer
        isOpen={Boolean(drawerMed)}
        onClose={() => setDrawerMed(null)}
        title={drawerMed?.name || 'Medicine Details'}
        subtitle={
          drawerMed ? `${drawerMed.id} · ${drawerMed.genericName}` : ''
        }
        badge={drawerMed && <Badge status={drawerMed.stockStatus} size="sm" />}
        footer={
          drawerMed && (
            <div className="flex items-center justify-between gap-2 w-full">
              <Button
                size="sm"
                variant="secondary"
                icon={ShoppingCart}
                onClick={() => {
                  const target = drawerMed;
                  setDrawerMed(null);
                  onCreatePO(target);
                }}
              >
                Create Purchase Order
              </Button>
              <Button
                size="sm"
                variant="primary"
                icon={ArrowUpDown}
                onClick={() => {
                  const target = drawerMed;
                  setDrawerMed(null);
                  onAdjustStock(target);
                }}
              >
                Adjust Stock
              </Button>
            </div>
          )
        }
      >
        {drawerMed && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] p-4">
              <div>
                <p className="text-[#64748B]">Therapeutic Category</p>
                <p className="font-semibold text-[#172B3A] mt-0.5">{drawerMed.category}</p>
              </div>
              <div>
                <p className="text-[#64748B]">Manufacturer</p>
                <p className="font-semibold text-[#172B3A] mt-0.5">{drawerMed.manufacturer}</p>
              </div>
              <div>
                <p className="text-[#64748B]">Active Batch &amp; Expiry</p>
                <p className="font-semibold text-[#172B3A] mt-0.5 font-mono">
                  {drawerMed.batchNumber} ({formatDate(drawerMed.expiryDate)})
                </p>
              </div>
              <div>
                <p className="text-[#64748B]">Total Stock Valuation</p>
                <p className="font-semibold text-[#147F80] mt-0.5 tabular-nums">
                  {formatINR(drawerMed.inventoryValue)}
                </p>
              </div>
              <div>
                <p className="text-[#64748B]">Current Balance / Reorder Floor</p>
                <p className="font-semibold text-[#172B3A] mt-0.5 tabular-nums">
                  {drawerMed.stockQuantity} / {drawerMed.reorderLevel} units
                </p>
              </div>
              <div>
                <p className="text-[#64748B]">Days to Expiry</p>
                <p
                  className={`font-semibold mt-0.5 tabular-nums ${
                    drawerMed.daysToExpiry <= 0 ? 'text-[#DC5353]' : 'text-[#172B3A]'
                  }`}
                >
                  {drawerMed.daysToExpiry <= 0
                    ? `Expired (${Math.abs(drawerMed.daysToExpiry)}d ago)`
                    : `${drawerMed.daysToExpiry} days remaining`}
                </p>
              </div>
            </div>

            <div>
              <p className="font-semibold text-[#172B3A] mb-2">Recent Batch Movement Ledger</p>
              {drawerHistory.length === 0 ? (
                <p className="text-[#94A3B8] italic">No movements recorded in recent cycle.</p>
              ) : (
                <div className="space-y-2">
                  {drawerHistory.map((txn) => (
                    <div
                      key={txn.id}
                      className="rounded-lg border border-[#E5EDF1] p-2.5 flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-semibold text-[#172B3A]">
                          {txn.type} · {txn.quantity} units
                        </p>
                        <p className="text-[11px] text-[#64748B]">
                          {txn.party} ({txn.reference})
                        </p>
                      </div>
                      <span className="text-[11px] text-[#64748B] tabular-nums">
                        {formatDate(txn.date)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </AdminDrawer>
    </div>
  );
}
