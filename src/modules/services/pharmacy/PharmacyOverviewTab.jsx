import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  PackageCheck,
  PackagePlus,
  Pill,
  ShoppingCart,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import Badge from '../../../components/common/Badge';
import Button from '../../../components/common/Button';
import { formatDate, formatINR } from '../../../utils/formatters';

/**
 * Level 1 Pharmacy Operations Overview prioritizing Stock Availability and Pending Dispensing.
 */
export default function PharmacyOverviewTab({
  hydratedMedicines = [],
  hydratedPrescriptions = [],
  purchaseOrders = [],
  onNavigateTab,
  onStartDispense,
  onVerifyRx,
  onOpenCreatePO,
}) {
  const stats = useMemo(() => {
    const totalSkus = hydratedMedicines.length;
    const availableStockSkus = hydratedMedicines.filter(
      (m) => m.stockQuantity > 0 && !m.isExpired
    ).length;
    const lowStock = hydratedMedicines.filter((m) => m.isLow || m.isOut).length;
    const expiring = hydratedMedicines.filter((m) => m.isExpiringSoon || m.isExpired).length;
    const pendingRx = hydratedPrescriptions.filter(
      (r) => r.status === 'Active' || r.status === 'Verified Rx'
    ).length;
    const dispensedRx = hydratedPrescriptions.filter(
      (r) => r.status === 'Dispensed' || r.status === 'Completed'
    ).length;
    const totalStockValue = hydratedMedicines.reduce((acc, m) => acc + m.inventoryValue, 0);

    return {
      totalSkus,
      availableStockSkus,
      lowStock,
      expiring,
      pendingRx,
      dispensedRx,
      totalStockValue,
    };
  }, [hydratedMedicines, hydratedPrescriptions]);

  const pendingQueue = useMemo(
    () =>
      hydratedPrescriptions
        .filter((r) => r.status === 'Active' || r.status === 'Verified Rx')
        .slice(0, 6),
    [hydratedPrescriptions]
  );

  const urgentStockAlerts = useMemo(
    () =>
      hydratedMedicines
        .filter((m) => m.isOut || m.isExpired || m.isLow || m.isExpiringSoon)
        .sort((a, b) => a.stockQuantity - b.stockQuantity)
        .slice(0, 6),
    [hydratedMedicines]
  );

  const categoryBreakdown = useMemo(() => {
    const map = {};
    hydratedMedicines.forEach((m) => {
      const cat = m.category || 'General';
      if (!map[cat]) map[cat] = { category: cat, units: 0, value: 0 };
      map[cat].units += m.stockQuantity;
      map[cat].value += m.inventoryValue;
    });
    return Object.values(map).sort((a, b) => b.units - a.units);
  }, [hydratedMedicines]);

  const openPoCount = useMemo(
    () => purchaseOrders.filter((p) => p.status !== 'Received').length,
    [purchaseOrders]
  );

  return (
    <div className="space-y-5">
      {/* Level 1 Compact Operational Metric Strip */}
      <div className="bg-white rounded-xl border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.03)] grid grid-cols-2 lg:grid-cols-6 divide-y lg:divide-y-0 lg:divide-x divide-[#EEF2F5] overflow-hidden">
        {[
          {
            id: 'skus',
            label: 'Total Medicines',
            value: stats.totalSkus,
            meta: `${formatINR(stats.totalStockValue)} valuation`,
            icon: Pill,
            tone: 'text-[#172B3A]',
            tab: 'inventory',
          },
          {
            id: 'available',
            label: 'Available Stock',
            value: stats.availableStockSkus,
            meta: 'Active dispense-ready SKUs',
            icon: PackageCheck,
            tone: 'text-[#16A37A]',
            tab: 'inventory',
          },
          {
            id: 'low',
            label: 'Low-Stock Alerts',
            value: stats.lowStock,
            meta: stats.lowStock > 0 ? 'Below reorder threshold' : 'All stocked',
            icon: AlertTriangle,
            tone: stats.lowStock > 0 ? 'text-[#DC5353]' : 'text-[#16A37A]',
            tab: 'stock-monitor',
          },
          {
            id: 'exp',
            label: 'Expiring / Expired',
            value: stats.expiring,
            meta: 'Within <= 45 day window',
            icon: CalendarClock,
            tone: stats.expiring > 0 ? 'text-[#E5A329]' : 'text-[#16A37A]',
            tab: 'stock-monitor',
          },
          {
            id: 'pending-rx',
            label: 'Pending Prescriptions',
            value: stats.pendingRx,
            meta: 'Awaiting Rx dispense',
            icon: ClipboardCheck,
            tone: stats.pendingRx > 0 ? 'text-[#147F80]' : 'text-[#64748B]',
            tab: 'prescriptions',
          },
          {
            id: 'dispensed',
            label: 'Dispensed Rx',
            value: stats.dispensedRx,
            meta: `${openPoCount} Open POs`,
            icon: CheckCircle2,
            tone: 'text-[#172B3A]',
            tab: 'dispensing',
          },
        ].map((metric) => {
          const Icon = metric.icon;
          return (
            <button
              key={metric.id}
              type="button"
              onClick={() => onNavigateTab(metric.tab)}
              className="px-4 py-3.5 text-left hover:bg-[#FAFBFC] transition-colors flex flex-col justify-between gap-1.5"
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-[11px] font-medium text-[#64748B] truncate">
                  {metric.label}
                </span>
                <Icon className={`w-3.5 h-3.5 shrink-0 ${metric.tone}`} />
              </div>
              <p className={`text-[21px] font-semibold tracking-[-0.02em] tabular-nums ${metric.tone}`}>
                {metric.value}
              </p>
              <p className="text-[11px] text-[#64748B] truncate">{metric.meta}</p>
            </button>
          );
        })}
      </div>

      {/* Main Operations Split: Pending Prescriptions Queue + Critical Stock Alerts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left 7 cols: Prescriptions Awaiting Dispensing */}
        <section className="xl:col-span-7 bg-white rounded-xl border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.03)] overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 border-b border-[#E5EDF1] flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[14.5px] font-semibold text-[#172B3A]">
                Pending Prescriptions Ready for Dispensing
              </h2>
              <p className="text-xs text-[#64748B]">
                Verify doctor orders and launch guided 7-step dispensing
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('prescriptions')}
              className="text-xs font-semibold text-[#147F80] hover:text-[#0F6566] inline-flex items-center gap-1"
            >
              <span>View All Rx</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-[#F1F5F7] flex-1">
            {pendingQueue.length === 0 ? (
              <div className="p-8 text-center">
                <CheckCircle2 className="w-7 h-7 text-[#16A37A] mx-auto mb-2" />
                <p className="text-sm font-semibold text-[#172B3A]">
                  All active prescriptions fulfilled
                </p>
                <p className="text-xs text-[#64748B] mt-1">
                  New electronic prescriptions signed by doctors appear here immediately.
                </p>
              </div>
            ) : (
              pendingQueue.map((rx) => (
                <div
                  key={rx.id}
                  className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 hover:bg-[#FAFBFC] transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold text-[#172B3A] bg-[#F7F9FA] border border-[#E5EDF1] px-2 py-0.5 rounded">
                        {rx.id}
                      </span>
                      <Badge status={rx.status} size="sm" />
                      {rx.matchedMedicine ? (
                        rx.matchedMedicine.isExpired || rx.matchedMedicine.isOut ? (
                          <span className="text-[10.5px] font-semibold text-[#DC5353]">
                            Stock Issue: {rx.matchedMedicine.stockStatus}
                          </span>
                        ) : (
                          <span className="text-[10.5px] font-medium text-[#16A37A]">
                            {rx.matchedMedicine.stockQuantity} in stock
                          </span>
                        )
                      ) : (
                        <span className="text-[10.5px] text-[#64748B]">Match SKU on dispense</span>
                      )}
                    </div>
                    <p className="text-[13px] font-semibold text-[#172B3A] mt-1 truncate">
                      {rx.medication}
                    </p>
                    <p className="text-xs text-[#64748B] truncate">
                      {rx.patientName} ({rx.patientId}) &middot; {rx.doctorName} &middot; Est.{' '}
                      <strong className="text-[#172B3A]">{rx.estimatedQty}</strong> units
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {rx.status === 'Active' && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => onVerifyRx(rx.id)}
                        className="h-8"
                      >
                        Verify Rx
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => onStartDispense(rx)}
                      className="h-8"
                    >
                      Dispense
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Right 5 cols: Stock Availability & Expiry Watchlist */}
        <section className="xl:col-span-5 bg-white rounded-xl border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.03)] overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 border-b border-[#E5EDF1] flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[14.5px] font-semibold text-[#172B3A]">
                Stock Availability &amp; Expiry Watchlist
              </h2>
              <p className="text-xs text-[#64748B]">
                SKUs requiring replenishment or batch quarantine
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('stock-monitor')}
              className="text-xs font-semibold text-[#147F80] hover:underline"
            >
              Monitor All
            </button>
          </div>

          <div className="divide-y divide-[#F1F5F7] flex-1">
            {urgentStockAlerts.map((med) => (
              <div
                key={med.id}
                className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-[#FAFBFC] transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#172B3A] truncate">
                      {med.name}
                    </span>
                    <Badge status={med.stockStatus} size="sm" />
                  </div>
                  <p className="text-[11px] text-[#64748B] mt-0.5 tabular-nums">
                    Qty: <strong className="text-[#172B3A]">{med.stockQuantity}</strong> (Min{' '}
                    {med.reorderLevel}) &middot; Exp {formatDate(med.expiryDate)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenCreatePO(med)}
                  className="h-7 px-2.5 rounded-lg border border-[#E5EDF1] bg-white hover:border-[#147F80] text-[11px] font-medium text-[#147F80] inline-flex items-center gap-1 shrink-0"
                >
                  <ShoppingCart className="w-3 h-3" />
                  Reorder
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Category Inventory Volume Chart */}
      <section className="bg-white rounded-xl border border-[#E5EDF1] p-5 shadow-[0_1px_2px_rgba(23,43,58,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-[14px] font-semibold text-[#172B3A]">
              Inventory Stock Distribution by Therapeutic Category
            </h3>
            <p className="text-xs text-[#64748B]">
              Total dispense-ready unit quantities across formulary therapeutic classes
            </p>
          </div>
          <Button
            size="sm"
            variant="secondary"
            icon={PackagePlus}
            onClick={() => onNavigateTab('suppliers')}
            className="h-8"
          >
            Purchase Orders ({openPoCount} Open)
          </Button>
        </div>

        <div className="h-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryBreakdown} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
              <XAxis
                dataKey="category"
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(val, name) =>
                  name === 'value' ? [formatINR(val), 'Valuation'] : [`${val} units`, 'Units']
                }
                contentStyle={{
                  borderRadius: '10px',
                  border: '1px solid #E5EDF1',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="units" name="Available Units" fill="#147F80" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
