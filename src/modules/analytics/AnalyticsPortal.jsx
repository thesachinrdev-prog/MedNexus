import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  LayoutGrid,
  IndianRupee,
  Activity,
  FileSpreadsheet,
  Download,
  Calendar,
  GitCompareArrows,
} from 'lucide-react';
import {
  DATE_RANGE_PRESETS,
  COMPARISON_MODES,
} from '../../utils/analytics/dateRangeUtils';
import { useHospitalAnalytics } from '../../hooks/useHospitalAnalytics';
import OverviewAnalyticsView from './views/OverviewAnalyticsView';
import FinancialIntelligenceView from './views/FinancialIntelligenceView';
import OperationalIntelligenceView from './views/OperationalIntelligenceView';
import ReportGeneratorWorkspace from './views/ReportGeneratorWorkspace';
import { downloadFinancialReportPDF } from '../../utils/financePdf';
import { formatINR } from '../../utils/finance';

const ANALYTICS_SECTIONS = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'financial', label: 'Financial', icon: IndianRupee },
  { id: 'operational', label: 'Operational', icon: Activity },
  { id: 'reports', label: 'Report Builder', icon: FileSpreadsheet },
];

export default function AnalyticsPortal() {
  const { section } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();

  const basePath = location.pathname.startsWith('/admin/')
    ? '/admin/analytics'
    : '/analytics';

  const validSection = ANALYTICS_SECTIONS.some((s) => s.id === section)
    ? section
    : 'overview';

  const [activeTab, setActiveTab] = useState(validSection);
  const [preset, setPreset] = useState('all');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [compareMode, setCompareMode] = useState('prev-period');
  const [granularity, setGranularity] = useState('monthly');

  useEffect(() => {
    setActiveTab(validSection);
  }, [validSection]);

  const { dateWindow, financial, financialSeries, operational, hospital } =
    useHospitalAnalytics({
      preset,
      customStart,
      customEnd,
      compareMode,
      granularity,
    });

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    if (tabId === 'overview') {
      navigate(basePath);
    } else {
      navigate(`${basePath}/${tabId}`);
    }
  };

  const handleQuickExportExecutivePDF = () => {
    downloadFinancialReportPDF({
      title: 'Executive Analytics Summary',
      periodLabel: dateWindow.label,
      summaryRows: [
        ['Total Billed Revenue', formatINR(financial.grossInvoiced)],
        ['Actual Collections', formatINR(financial.actualCollections)],
        ['Approved / Processed Refunds', formatINR(financial.refundTotal)],
        ['Net Collections', formatINR(financial.netCollections)],
        ['Recorded Operating Expenses', formatINR(financial.recordedExpenses)],
        ['Operating Surplus', formatINR(financial.operatingSurplus)],
        ['Outstanding Receivables', formatINR(financial.outstandingBalance)],
        [
          'Bed Occupancy (36 Beds)',
          `${operational.beds.occupiedBeds}/${operational.beds.totalBeds} (${operational.beds.occupancyRate}%)`,
        ],
      ],
      tableHead: ['Department', 'Invoices', 'Billed Total', 'Paid', 'Pending Due'],
      tableRows: financial.departmentRevenue.map((d) => [
        d.department,
        String(d.count || 0),
        formatINR(d.total),
        formatINR(d.paid),
        formatINR(d.pending),
      ]),
      settings: hospital.settings,
    });
  };

  return (
    <div className="space-y-6 text-[#172B3A]">
      {/* Editorial Analytics Masthead + Horizontal Navigation */}
      <header className="space-y-5">
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 pb-1">
          <div className="min-w-0 space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#147F80]">
              Intelligence &amp; Executive Reporting
            </p>
            <h1 className="font-display text-[30px] sm:text-[34px] font-bold tracking-[-0.032em] leading-[1.1] text-[#172B3A]">
              Reports &amp; Analytics
            </h1>
            <p className="text-[14px] text-[#64748B] max-w-2xl leading-relaxed">
              Financial reconciliation, clinical activity, and 36-bed capacity intelligence derived directly from hospital records.
            </p>
          </div>

          {/* Global Time Controls & Export Action */}
          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <div className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg bg-white border border-[#E5EDF1]">
              <Calendar className="w-3.5 h-3.5 text-[#147F80] shrink-0" />
              <select
                aria-label="Date Range"
                value={preset}
                onChange={(e) => setPreset(e.target.value)}
                className="text-xs font-medium text-[#172B3A] bg-transparent focus:outline-none cursor-pointer"
              >
                {DATE_RANGE_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            {preset === 'custom' && (
              <div className="flex items-center gap-1.5">
                <input
                  type="date"
                  aria-label="Custom Start Date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="px-2.5 h-9 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
                />
                <span className="text-xs text-[#64748B]">to</span>
                <input
                  type="date"
                  aria-label="Custom End Date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="px-2.5 h-9 text-xs bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A]"
                />
              </div>
            )}

            <div className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg bg-white border border-[#E5EDF1]">
              <GitCompareArrows className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
              <select
                aria-label="Comparison Period"
                value={compareMode}
                onChange={(e) => setCompareMode(e.target.value)}
                className="text-xs font-medium text-[#172B3A] bg-transparent focus:outline-none cursor-pointer"
              >
                {COMPARISON_MODES.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleQuickExportExecutivePDF}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold rounded-lg bg-[#147F80] text-white hover:bg-[#0F6B6C] transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Export Executive PDF
            </button>
          </div>
        </div>

        {/* Horizontal Analytics Navigation Bar */}
        <nav
          aria-label="Analytics Sections"
          className="flex items-center gap-5 sm:gap-6 overflow-x-auto no-scrollbar border-b border-[#E5EDF1] print:hidden"
        >
          {ANALYTICS_SECTIONS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectTab(tab.id)}
                className={`relative inline-flex items-center gap-2 pb-3.5 pt-1 text-[13.5px] whitespace-nowrap transition-colors ${
                  isActive
                    ? 'text-[#172B3A] font-semibold'
                    : 'text-[#64748B] font-medium hover:text-[#172B3A]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#147F80]' : 'text-[#94A3B8]'}`} />
                <span>{tab.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="analyticsActiveTabBar"
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 420, damping: 32 }
                    }
                    className="absolute bottom-0 inset-x-0 h-[2px] bg-[#147F80]"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content Container */}
      <div className="min-w-0">
        {activeTab === 'overview' && (
          <OverviewAnalyticsView
            financial={financial}
            financialSeries={financialSeries}
            operational={operational}
            dateWindow={dateWindow}
          />
        )}

        {activeTab === 'financial' && (
          <FinancialIntelligenceView
            financial={financial}
            financialSeries={financialSeries}
            granularity={granularity}
            onGranularityChange={setGranularity}
            patients={hospital.patients}
            dateWindow={dateWindow}
          />
        )}

        {activeTab === 'operational' && (
          <OperationalIntelligenceView
            operational={operational}
            dateWindow={dateWindow}
          />
        )}

        {activeTab === 'reports' && (
          <ReportGeneratorWorkspace
            hospital={hospital}
            dateWindow={dateWindow}
          />
        )}
      </div>
    </div>
  );
}
