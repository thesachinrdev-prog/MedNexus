import React, { useMemo, useState } from 'react';
import { Microscope, Plus, Search } from 'lucide-react';
import Button from '../../../components/common/Button';
import Modal from '../../../components/common/Modal';
import { formatINR } from '../../../utils/formatters';
import {
  DEFAULT_RESULT_TEMPLATES,
  LAB_CATEGORIES,
  LAB_TEST_CATALOG,
} from './labCatalog';

/**
 * Searchable Hospital Diagnostic Formulary Table (Section 10).
 * Presents Test Name, Test Code, Department, Sample Type, Reference Range,
 * Processing Time, Cost, and Availability cleanly in a directory table.
 */
export default function TestDirectoryTable({ onOrderTest }) {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [availabilityFilter, setAvailabilityFilter] = useState('All');
  const [detailTest, setDetailTest] = useState(null);

  const availOptions = useMemo(() => {
    const unique = Array.from(new Set(LAB_TEST_CATALOG.map((c) => c.availability)));
    return ['All', ...unique];
  }, []);

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return LAB_TEST_CATALOG.filter((item) => {
      if (activeCategory !== 'All' && item.category !== activeCategory) return false;
      if (availabilityFilter !== 'All' && item.availability !== availabilityFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q) ||
        item.specimen.toLowerCase().includes(q) ||
        item.referenceSummary.toLowerCase().includes(q) ||
        item.analyzer.toLowerCase().includes(q)
      );
    });
  }, [search, activeCategory, availabilityFilter]);

  return (
    <div className="space-y-4 pt-1">
      {/* Category Underline Bar + Search */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-4 text-[12.5px] border-b border-[#E5EDF1] pb-2.5 overflow-x-auto no-scrollbar">
          {['All', ...LAB_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`whitespace-nowrap transition-colors ${
                activeCategory === cat
                  ? 'font-semibold text-[#172B3A] underline decoration-[#147F80] decoration-2 underline-offset-[11px]'
                  : 'font-medium text-[#64748B] hover:text-[#172B3A]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="relative flex-1 sm:max-w-md">
            <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search code, test name, department, sample, or reference..."
              className="w-full h-9 pl-9 pr-3 text-[13px] bg-white border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:outline-none focus:border-[#147F80]"
            />
          </div>

          <select
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value)}
            aria-label="Filter by test availability"
            className="h-9 px-2.5 text-[12px] font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
          >
            {availOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt === 'All' ? 'All Availability Schedules' : opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredCatalog.length === 0 ? (
        <div className="bg-white border border-[#E5EDF1] rounded-lg p-12 text-center">
          <Microscope className="w-7 h-7 text-[#94A3B8] mx-auto mb-2" />
          <p className="text-[14px] font-medium text-[#172B3A]">
            No diagnostic assays match your query
          </p>
          <p className="text-[12.5px] text-[#64748B] mt-1">
            Reset search or category filters to inspect all {LAB_TEST_CATALOG.length} tests.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Professional Directory Table */}
          <div className="hidden md:block bg-white border border-[#E5EDF1] rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 z-10">
                  <tr className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[11.5px] font-medium text-[#64748B]">
                    <th className="py-3 px-4 whitespace-nowrap">Code</th>
                    <th className="py-3 px-4">Test Name</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Sample Type</th>
                    <th className="py-3 px-4">Reference Range</th>
                    <th className="py-3 px-4 whitespace-nowrap">Processing Time</th>
                    <th className="py-3 px-4 whitespace-nowrap">Availability</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Cost</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F5]">
                  {filteredCatalog.map((test) => (
                    <tr key={test.code} className="hover:bg-[#FAFBFC] transition-colors">
                      <td className="py-3.5 px-4 font-mono text-[12px] font-medium text-[#147F80] whitespace-nowrap">
                        {test.code}
                      </td>
                      <td className="py-3.5 px-4 min-w-[175px]">
                        <p className="text-[14px] font-medium text-[#172B3A]">{test.name}</p>
                        <p className="text-[11.5px] text-[#94A3B8]">{test.analyzer}</p>
                      </td>
                      <td className="py-3.5 px-4 text-[13px] text-[#172B3A] whitespace-nowrap">
                        {test.department}
                      </td>
                      <td className="py-3.5 px-4 text-[12.5px] text-[#64748B] min-w-[160px]">
                        {test.specimen}
                      </td>
                      <td className="py-3.5 px-4 text-[12.5px] text-[#172B3A] tabular-nums min-w-[190px]">
                        {test.referenceSummary}
                      </td>
                      <td className="py-3.5 px-4 text-[12.5px] font-medium text-[#172B3A] whitespace-nowrap">
                        {test.tat}
                      </td>
                      <td className="py-3.5 px-4 text-[12px] text-[#64748B] whitespace-nowrap">
                        {test.availability}
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold text-[13.5px] text-[#172B3A] tabular-nums whitespace-nowrap">
                        {formatINR(test.fee)}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setDetailTest(test)}
                            className="h-7 px-2 rounded-md text-[12px] font-medium text-[#64748B] hover:text-[#172B3A]"
                          >
                            Specs
                          </button>
                          <button
                            type="button"
                            onClick={() => onOrderTest(test)}
                            className="h-7 px-2.5 rounded-md border border-[#E5EDF1] bg-white hover:border-[#147F80] text-[12px] font-medium text-[#147F80]"
                          >
                            Order
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Directory List */}
          <div className="md:hidden divide-y divide-[#E5EDF1] bg-white border border-[#E5EDF1] rounded-lg">
            {filteredCatalog.map((test) => (
              <div key={test.code} className="p-4 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[11.5px] text-[#147F80]">{test.code}</span>
                    <p className="text-[14.5px] font-semibold text-[#172B3A]">{test.name}</p>
                    <p className="text-[12px] text-[#64748B]">{test.department}</p>
                  </div>
                  <span className="font-semibold text-[14px] text-[#172B3A] tabular-nums">
                    {formatINR(test.fee)}
                  </span>
                </div>
                <p className="text-[12px] text-[#64748B]">
                  Sample: {test.specimen} &middot; Processing time: {test.tat}
                </p>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setDetailTest(test)}
                    className="h-8 px-2.5 text-[12px] text-[#64748B]"
                  >
                    Specs
                  </button>
                  <button
                    type="button"
                    onClick={() => onOrderTest(test)}
                    className="h-8 px-3 rounded-lg bg-[#147F80] text-[12px] font-medium text-white"
                  >
                    Order Test
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Detailed Assay Specifications Modal */}
      <Modal
        isOpen={Boolean(detailTest)}
        onClose={() => setDetailTest(null)}
        title={detailTest ? `${detailTest.name} (${detailTest.code})` : ''}
        subtitle={detailTest ? `${detailTest.department} · ${detailTest.methodology}` : ''}
        size="md"
        footer={
          detailTest && (
            <div className="flex justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => setDetailTest(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={Plus}
                onClick={() => {
                  const chosen = detailTest;
                  setDetailTest(null);
                  onOrderTest(chosen);
                }}
              >
                Create Requisition
              </Button>
            </div>
          )
        }
      >
        {detailTest && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 pb-4 border-b border-[#E5EDF1]">
              <div>
                <p className="text-[#64748B]">Department</p>
                <p className="font-semibold text-[#172B3A] mt-0.5">{detailTest.department}</p>
              </div>
              <div>
                <p className="text-[#64748B]">Sample Type</p>
                <p className="font-semibold text-[#172B3A] mt-0.5">{detailTest.specimen}</p>
              </div>
              <div>
                <p className="text-[#64748B]">Analyzer Platform</p>
                <p className="font-semibold text-[#172B3A] mt-0.5">{detailTest.analyzer}</p>
              </div>
              <div>
                <p className="text-[#64748B]">Turnaround &amp; Cost</p>
                <p className="font-semibold text-[#147F80] mt-0.5 tabular-nums">
                  {detailTest.tat} · {formatINR(detailTest.fee)}
                </p>
              </div>
            </div>

            <div>
              <p className="font-semibold text-[#172B3A] mb-2">
                Collection &amp; Preparation Instructions
              </p>
              <p className="text-[#64748B] leading-relaxed">{detailTest.collectionInstructions}</p>
            </div>

            <div>
              <p className="font-semibold text-[#172B3A] mb-2">Reference Parameters</p>
              <table className="w-full text-left text-xs border border-[#E5EDF1] rounded-lg overflow-hidden">
                <thead className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[#64748B]">
                  <tr>
                    <th className="px-3 py-2 font-medium">Parameter</th>
                    <th className="px-3 py-2 font-medium">Units</th>
                    <th className="px-3 py-2 font-medium">Reference Interval</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F5]">
                  {(DEFAULT_RESULT_TEMPLATES[detailTest.name] || []).map((row, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-2 font-medium text-[#172B3A]">{row.parameter}</td>
                      <td className="px-3 py-2 text-[#64748B]">{row.unit}</td>
                      <td className="px-3 py-2 font-medium text-[#172B3A] tabular-nums">
                        {row.referenceRange}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
