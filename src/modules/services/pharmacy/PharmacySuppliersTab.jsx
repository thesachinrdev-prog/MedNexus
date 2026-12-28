import React, { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  History,
  PackageCheck,
  Phone,
  Plus,
  ShoppingCart,
} from 'lucide-react';
import Badge from '../../../components/common/Badge';
import Button from '../../../components/common/Button';
import { formatDate, formatINR } from '../../../utils/formatters';

/**
 * Suppliers Directory, Purchase Order Lifecycle & Stock Receiving Console (Level 2).
 */
export default function PharmacySuppliersTab({
  suppliers = [],
  purchaseOrders = [],
  pharmacyTransactions = [],
  onOpenAddSupplier,
  onOpenCreatePO,
  onReceivePO,
}) {
  const [subView, setSubView] = useState('orders'); // orders | suppliers | history

  const purchaseHistory = useMemo(
    () =>
      pharmacyTransactions.filter(
        (t) => String(t.type).toLowerCase() === 'restock'
      ),
    [pharmacyTransactions]
  );

  const openPoCount = useMemo(
    () => purchaseOrders.filter((p) => p.status !== 'Received').length,
    [purchaseOrders]
  );

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-[#E5EDF1] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-lg bg-[#F1F5F7] border border-[#E5EDF1]">
          {[
            { id: 'orders', label: `Purchase Orders (${purchaseOrders.length})`, icon: ShoppingCart },
            { id: 'suppliers', label: `Supplier Directory (${suppliers.length})`, icon: Building2 },
            { id: 'history', label: `Receiving History (${purchaseHistory.length})`, icon: History },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubView(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                  subView === tab.id
                    ? 'bg-white text-[#172B3A] font-semibold shadow-sm'
                    : 'text-[#64748B] hover:text-[#172B3A]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-[#147F80]" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" icon={Plus} onClick={onOpenAddSupplier}>
            Add Supplier
          </Button>
          <Button size="sm" variant="primary" icon={ShoppingCart} onClick={() => onOpenCreatePO(null)}>
            New Purchase Order ({openPoCount} Open)
          </Button>
        </div>
      </div>

      {subView === 'orders' && (
        <div className="space-y-3">
          {purchaseOrders.map((po) => {
            const isReceived = po.status === 'Received';
            return (
              <div
                key={po.id}
                className="bg-white rounded-xl border border-[#E5EDF1] px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#172B3A] bg-[#F7F9FA] border border-[#E5EDF1] px-2 py-0.5 rounded">
                      {po.id}
                    </span>
                    <Badge status={po.status} size="sm" />
                    <span className="text-sm font-semibold text-[#172B3A]">{po.medicineName}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#64748B]">
                    <span>Vendor: {po.supplierName}</span>
                    <span>
                      Qty: <strong className="text-[#172B3A] tabular-nums">{po.quantity}</strong> units
                    </span>
                    <span>
                      Total Value:{' '}
                      <strong className="text-[#147F80] tabular-nums">{formatINR(po.totalValue)}</strong>
                    </span>
                    <span>Ordered: {formatDate(po.orderDate)}</span>
                    <span>
                      {isReceived
                        ? `Received: ${formatDate(po.receivedDate)}`
                        : `Expected: ${formatDate(po.expectedDate)}`}
                    </span>
                  </div>
                </div>

                <div className="shrink-0">
                  {isReceived ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16A37A]">
                      <CheckCircle2 className="w-4 h-4" />
                      Stock Credited to Inventory
                    </span>
                  ) : (
                    <Button
                      size="sm"
                      variant="primary"
                      icon={PackageCheck}
                      onClick={() => onReceivePO(po.id, po.quantity)}
                      className="bg-[#16A37A] hover:bg-[#128261]"
                    >
                      Receive Stock (+{po.quantity})
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {subView === 'suppliers' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {suppliers.map((sup) => (
            <div
              key={sup.id}
              className="bg-white rounded-xl border border-[#E5EDF1] p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold text-[#147F80] bg-[#F0FDFA] border border-[#CCFBF1] px-2 py-0.5 rounded">
                        {sup.id}
                      </span>
                      <Badge status={sup.status || 'Active'} size="sm" />
                    </div>
                    <h3 className="text-[14px] font-semibold text-[#172B3A] mt-1.5">{sup.name}</h3>
                    <p className="text-xs text-[#64748B]">{sup.category}</p>
                  </div>
                  <span className="text-[11px] text-[#64748B] tabular-nums">
                    {sup.city}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#F1F5F7] text-xs text-[#64748B]">
                  <p>
                    Contact: <strong className="text-[#172B3A]">{sup.contactPerson}</strong>
                  </p>
                  <p className="inline-flex items-center gap-1">
                    <Phone className="w-3 h-3 text-[#147F80]" />
                    <span className="tabular-nums">{sup.phone}</span>
                  </p>
                  <p className="truncate">{sup.email}</p>
                  <p className="font-mono text-[11px]">GSTIN: {sup.gstin || 'Registered'}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#F1F5F7] text-xs">
                <span className="text-[#64748B]">
                  Last Delivery: <strong className="text-[#172B3A]">{formatDate(sup.lastDelivery)}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => onOpenCreatePO(null, sup.id)}
                  className="text-xs font-semibold text-[#147F80] hover:underline inline-flex items-center gap-1"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  Create PO
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {subView === 'history' && (
        <div className="bg-white rounded-xl border border-[#E5EDF1] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[#64748B]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Txn ID</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold">Medicine</th>
                  <th className="px-4 py-3 font-semibold">Supplier / Party</th>
                  <th className="px-4 py-3 font-semibold">PO Reference</th>
                  <th className="px-4 py-3 font-semibold text-right">Qty Added</th>
                  <th className="px-4 py-3 font-semibold text-right">Total Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F7]">
                {purchaseHistory.map((txn) => (
                  <tr key={txn.id} className="hover:bg-[#FAFBFC]">
                    <td className="px-4 py-3 font-mono font-semibold text-[#172B3A]">{txn.id}</td>
                    <td className="px-4 py-3 text-[#64748B] tabular-nums">{formatDate(txn.date)}</td>
                    <td className="px-4 py-3 font-medium text-[#172B3A]">{txn.medicineName}</td>
                    <td className="px-4 py-3 text-[#64748B]">{txn.party}</td>
                    <td className="px-4 py-3 font-mono text-[#147F80]">{txn.reference}</td>
                    <td className="px-4 py-3 text-right font-semibold text-[#16A37A] tabular-nums">
                      +{txn.quantity}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-[#172B3A] tabular-nums">
                      {formatINR(txn.totalValue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
