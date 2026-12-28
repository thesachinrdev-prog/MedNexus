import React, { useMemo } from 'react';
import {
  AlertOctagon,
  CalendarClock,
  CheckCircle2,
  PackageMinus,
  ShoppingCart,
} from 'lucide-react';
import Badge from '../../../components/common/Badge';
import Button from '../../../components/common/Button';
import { formatDate, formatINR } from '../../../utils/formatters';

/**
 * Prioritized Inventory Risk & Shelf-Life Monitoring Workspace (Level 2).
 * Separates Expired/Out-of-Stock hazards, Near-Expiry batches (<=45d), and Low-Stock deficits.
 */
export default function PharmacyStockMonitorTab({
  hydratedMedicines = [],
  onOpenCreatePO,
  onAdjustStock,
}) {
  const { expiredAndOut, expiringSoon, lowStock } = useMemo(() => {
    const expiredAndOutList = hydratedMedicines.filter((m) => m.isExpired || m.isOut);
    const expiringList = hydratedMedicines.filter(
      (m) => !m.isExpired && m.isExpiringSoon && !m.isOut
    );
    const lowStockList = hydratedMedicines.filter(
      (m) => !m.isExpired && !m.isOut && m.isLow
    );
    return {
      expiredAndOut: expiredAndOutList,
      expiringSoon: expiringList,
      lowStock: lowStockList,
    };
  }, [hydratedMedicines]);

  const sections = [
    {
      id: 'critical',
      title: 'Expired & Out-of-Stock Immediate Hazards',
      subtitle:
        'Blocked from prescription dispensing. Quarantine expired stock or replenish zero-balance SKUs immediately.',
      icon: AlertOctagon,
      headerCls: 'bg-[#FEF2F2] border-b border-[#FECACA] text-[#DC5353]',
      items: expiredAndOut,
    },
    {
      id: 'expiring',
      title: 'Near-Expiry Batches (<= 45 Days)',
      subtitle:
        'Prioritize FIFO rotation, ward consumption transfer, or supplier return authorization.',
      icon: CalendarClock,
      headerCls: 'bg-[#FFFBEB] border-b border-[#FDE68A] text-[#B45309]',
      items: expiringSoon,
    },
    {
      id: 'low',
      title: 'Low-Stock SKUs Below Reorder Floor',
      subtitle:
        'Active stock requires replenishment purchase orders to preserve uninterrupted inpatient & OP coverage.',
      icon: PackageMinus,
      headerCls: 'bg-[#F0FDFA] border-b border-[#CCFBF1] text-[#147F80]',
      items: lowStock,
    },
  ];

  const totalAlerts = expiredAndOut.length + expiringSoon.length + lowStock.length;

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-[#E5EDF1] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[14.5px] font-semibold text-[#172B3A]">
            Inventory Health, Shelf-Life &amp; Replenishment Monitor
          </h2>
          <p className="text-xs text-[#64748B]">
            Prioritized exception queue highlighting stock-outs, near-expiry lots, and reorder deficits.
          </p>
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#F1F5F7] text-[#172B3A] tabular-nums">
          {totalAlerts} Actionable Alert(s)
        </span>
      </div>

      {totalAlerts === 0 ? (
        <div className="bg-white rounded-xl border border-[#E5EDF1] p-12 text-center">
          <CheckCircle2 className="w-8 h-8 text-[#16A37A] mx-auto mb-2" />
          <p className="text-sm font-semibold text-[#172B3A]">
            All pharmacy SKUs operating within healthy bounds
          </p>
          <p className="text-xs text-[#64748B] mt-1">
            Zero expired lots, out-of-stock emergencies, or reorder threshold breaches detected.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {sections.map((sec) => {
            if (sec.items.length === 0) return null;
            const Icon = sec.icon;
            return (
              <section
                key={sec.id}
                className="bg-white rounded-xl border border-[#E5EDF1] overflow-hidden shadow-[0_1px_2px_rgba(23,43,58,0.03)]"
              >
                <div className={`px-5 py-3 flex items-center justify-between gap-3 ${sec.headerCls}`}>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <div className="min-w-0">
                      <h3 className="text-xs font-bold uppercase tracking-wider">{sec.title}</h3>
                      <p className="text-[11px] opacity-85 truncate">{sec.subtitle}</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold tabular-nums px-2 py-0.5 rounded bg-white/80">
                    {sec.items.length}
                  </span>
                </div>

                <div className="divide-y divide-[#F1F5F7]">
                  {sec.items.map((med) => (
                    <div
                      key={`${sec.id}-${med.id}`}
                      className="px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-[#FAFBFC] transition-colors"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[11px] font-semibold text-[#172B3A] bg-[#F7F9FA] border border-[#E5EDF1] px-2 py-0.5 rounded">
                            {med.id}
                          </span>
                          <span className="text-sm font-semibold text-[#172B3A]">{med.name}</span>
                          <Badge status={med.stockStatus} size="sm" />
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#64748B] tabular-nums">
                          <span>Generic: {med.genericName}</span>
                          <span>Batch: {med.batchNumber}</span>
                          <span>
                            Stock:{' '}
                            <strong className={med.isOut ? 'text-[#DC5353]' : 'text-[#172B3A]'}>
                              {med.stockQuantity}
                            </strong>{' '}
                            / Reorder Min {med.reorderLevel}
                          </span>
                          <span>
                            Expiry:{' '}
                            <strong className={med.isExpired ? 'text-[#DC5353]' : 'text-[#172B3A]'}>
                              {formatDate(med.expiryDate)} ({med.daysToExpiry}d)
                            </strong>
                          </span>
                          <span>
                            Suggested Replenish:{' '}
                            <strong className="text-[#147F80]">
                              +{med.suggestedReorderQty} units ({formatINR(med.suggestedReorderQty * med.unitPrice)})
                            </strong>
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onAdjustStock(med)}
                          className="h-8 px-3 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#FAFBFC] text-xs font-medium text-[#172B3A]"
                        >
                          Quick Adjust
                        </button>
                        <Button
                          size="sm"
                          variant="primary"
                          icon={ShoppingCart}
                          onClick={() => onOpenCreatePO(med)}
                          className="h-8"
                        >
                          Place PO
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
