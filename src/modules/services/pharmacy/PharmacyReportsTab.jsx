import React, { useMemo, useState } from 'react';
import { Download, FileBarChart2, Printer } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import Button from '../../../components/common/Button';
import { formatDate, formatINR } from '../../../utils/formatters';
import { exportExcelCompatibleCSV } from '../../../utils/finance';

const REPORT_VIEWS = [
  { id: 'consumption', label: 'Medicine Consumption' },
  { id: 'movement', label: 'Stock Movement Ledger' },
  { id: 'expiry', label: 'Expiry Schedule' },
  { id: 'low-stock', label: 'Low-Stock Replenishment' },
  { id: 'purchase', label: 'Purchase History' },
  { id: 'dispensing', label: 'Dispensing History' },
];

/**
 * Operational Pharmacy Analytics & Compliance Reports Tab (Level 2).
 */
export default function PharmacyReportsTab({
  hydratedMedicines = [],
  pharmacyTransactions = [],
  purchaseOrders = [],
}) {
  const [reportType, setReportType] = useState('consumption');

  const chartData = useMemo(() => {
    const map = {};
    pharmacyTransactions.forEach((t) => {
      const key = String(t.medicineName || t.medicineId).slice(0, 22);
      if (!map[key]) map[key] = { name: key, dispensed: 0, restocked: 0 };
      if (t.type === 'Dispense') map[key].dispensed += Number(t.quantity) || 0;
      else map[key].restocked += Number(t.quantity) || 0;
    });
    return Object.values(map);
  }, [pharmacyTransactions]);

  const reportPayload = useMemo(() => {
    if (reportType === 'expiry') {
      const sorted = [...hydratedMedicines].sort((a, b) => a.daysToExpiry - b.daysToExpiry);
      return {
        filename: 'MedNexus_Pharmacy_Expiry_Report',
        columns: [
          { label: 'SKU', accessor: 'id' },
          { label: 'Medicine', accessor: 'name' },
          { label: 'Batch', accessor: 'batchNumber' },
          { label: 'Expiry Date', accessor: (r) => formatDate(r.expiryDate) },
          { label: 'Days Remaining', accessor: 'daysToExpiry' },
          { label: 'Stock Qty', accessor: 'stockQuantity' },
          { label: 'Status', accessor: 'stockStatus' },
        ],
        rows: sorted,
      };
    }

    if (reportType === 'low-stock') {
      const lowList = hydratedMedicines.filter((m) => m.isOut || m.isLow || m.isExpired);
      return {
        filename: 'MedNexus_Pharmacy_Replenishment_Report',
        columns: [
          { label: 'SKU', accessor: 'id' },
          { label: 'Medicine', accessor: 'name' },
          { label: 'Stock', accessor: 'stockQuantity' },
          { label: 'Reorder Level', accessor: 'reorderLevel' },
          { label: 'Suggested Order Qty', accessor: 'suggestedReorderQty' },
          { label: 'Est. Cost (INR)', accessor: (r) => r.suggestedReorderQty * r.unitPrice },
        ],
        rows: lowList,
      };
    }

    if (reportType === 'purchase') {
      return {
        filename: 'MedNexus_Pharmacy_Purchase_History',
        columns: [
          { label: 'PO ID', accessor: 'id' },
          { label: 'Order Date', accessor: (r) => formatDate(r.orderDate) },
          { label: 'Supplier', accessor: 'supplierName' },
          { label: 'Medicine', accessor: 'medicineName' },
          { label: 'Qty', accessor: 'quantity' },
          { label: 'Total Value', accessor: (r) => formatINR(r.totalValue) },
          { label: 'Status', accessor: 'status' },
        ],
        rows: purchaseOrders,
      };
    }

    if (reportType === 'dispensing') {
      const dispensed = pharmacyTransactions.filter((t) => t.type === 'Dispense');
      return {
        filename: 'MedNexus_Pharmacy_Dispensing_History',
        columns: [
          { label: 'Txn ID', accessor: 'id' },
          { label: 'Date', accessor: (r) => formatDate(r.date) },
          { label: 'Medicine', accessor: 'medicineName' },
          { label: 'Recipient / Ward', accessor: 'party' },
          { label: 'Reference', accessor: 'reference' },
          { label: 'Qty', accessor: 'quantity' },
          { label: 'Total Value', accessor: (r) => formatINR(r.totalValue) },
        ],
        rows: dispensed,
      };
    }

    // consumption or movement default
    return {
      filename: 'MedNexus_Pharmacy_Stock_Movement',
      columns: [
        { label: 'Txn ID', accessor: 'id' },
        { label: 'Type', accessor: 'type' },
        { label: 'Date', accessor: (r) => formatDate(r.date) },
        { label: 'Medicine', accessor: 'medicineName' },
        { label: 'Party / Counter', accessor: 'party' },
        { label: 'Qty', accessor: 'quantity' },
        { label: 'Value', accessor: (r) => formatINR(r.totalValue) },
      ],
      rows: pharmacyTransactions,
    };
  }, [reportType, hydratedMedicines, pharmacyTransactions, purchaseOrders]);

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-[#E5EDF1] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {REPORT_VIEWS.map((rv) => (
            <button
              key={rv.id}
              type="button"
              onClick={() => setReportType(rv.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                reportType === rv.id
                  ? 'bg-[#172B3A] border-[#172B3A] text-white font-semibold'
                  : 'bg-[#FAFBFC] border-[#E5EDF1] text-[#64748B] hover:text-[#172B3A]'
              }`}
            >
              {rv.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button size="sm" variant="secondary" icon={Printer} onClick={() => window.print()}>
            Print
          </Button>
          <Button
            size="sm"
            variant="primary"
            icon={Download}
            disabled={reportPayload.rows.length === 0}
            onClick={() =>
              exportExcelCompatibleCSV(
                reportPayload.filename,
                reportPayload.columns,
                reportPayload.rows
              )
            }
          >
            Export CSV
          </Button>
        </div>
      </div>

      {/* Dispensing vs Replenishment Volume Chart */}
      <div className="bg-white rounded-xl border border-[#E5EDF1] p-5">
        <div className="flex items-center gap-2 mb-3">
          <FileBarChart2 className="w-4 h-4 text-[#147F80]" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#172B3A]">
            SKU Movement Velocity (Dispensed vs Restocked Units)
          </h3>
        </div>
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 6, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10.5, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: '10px', border: '1px solid #E5EDF1', fontSize: '12px' }}
              />
              <Bar dataKey="dispensed" name="Dispensed" fill="#172B3A" radius={[4, 4, 0, 0]} />
              <Bar dataKey="restocked" name="Restocked" fill="#147F80" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tabular Report Output */}
      <div className="bg-white rounded-xl border border-[#E5EDF1] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[#64748B]">
              <tr>
                {reportPayload.columns.map((c) => (
                  <th key={c.label} className="px-4 py-3 font-semibold whitespace-nowrap">
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F7]">
              {reportPayload.rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={reportPayload.columns.length}
                    className="px-4 py-8 text-center text-[#64748B]"
                  >
                    No records available for this report view.
                  </td>
                </tr>
              ) : (
                reportPayload.rows.map((row, rIdx) => (
                  <tr key={row.id || rIdx} className="hover:bg-[#FAFBFC]">
                    {reportPayload.columns.map((col) => {
                      const val =
                        typeof col.accessor === 'function'
                          ? col.accessor(row)
                          : row[col.accessor];
                      return (
                        <td key={col.label} className="px-4 py-3 text-[#172B3A] whitespace-nowrap">
                          {val ?? '—'}
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
