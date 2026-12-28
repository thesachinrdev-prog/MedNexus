import React, { useMemo, useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { FlaskConical, Eye, Printer, Download } from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { useUser } from '../../../context/UserContext';
import PageHeader from '../../../components/common/PageHeader';
import SearchInput from '../../../components/common/SearchInput';
import Badge from '../../../components/common/Badge';
import Modal from '../../../components/common/Modal';
import { formatDate } from '../../../utils/formatters';
import {
  CARD,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  PatientReveal,
  PatientFilterBar,
  EmptyMessage,
  InfoRow,
} from '../patientUi';

export default function PatientLabReports() {
  const { activePatientId } = useUser();
  const { settings, patients, labRequests, getDoctorById } = useHospital();

  const [selected, setSelected] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');

  const patient = patients.find((p) => p.id === activePatientId);

  const downloadLabPdf = (lab) => {
    const doc = new jsPDF();
    const orderingDoc = getDoctorById(lab.doctorId)?.name || 'Attending Doctor';
    doc.setFontSize(16);
    doc.setTextColor(23, 43, 58);
    doc.text(settings?.hospitalName || 'MedNexus Medical Centre', 14, 20);
    doc.setFontSize(10.5);
    doc.setTextColor(20, 127, 128);
    doc.text(`Diagnostic Laboratory Report · ${lab.id}`, 14, 28);
    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`Patient: ${patient?.fullName || activePatientId} (${activePatientId})`, 14, 35);
    doc.text(`Test: ${lab.testName}  |  Requested: ${formatDate(lab.requestDate)}  |  Doctor: ${orderingDoc}`, 14, 41);

    autoTable(doc, {
      startY: 48,
      head: [['Parameter', 'Measured Value', 'Unit', 'Reference Range']],
      body: (lab.results || []).map((r) => [
        r.parameter,
        String(r.value),
        r.unit || '—',
        r.referenceRange || '—',
      ]),
      styles: { fontSize: 9 },
      headStyles: { fillColor: [20, 127, 128] },
    });

    doc.save(`MedNexus_Lab_Report_${lab.id}.pdf`);
  };

  const myLabs = useMemo(
    () =>
      labRequests
        .filter((lab) => lab.patientId === activePatientId)
        .sort((a, b) => (b.requestDate || '').localeCompare(a.requestDate || '')),
    [labRequests, activePatientId]
  );

  const completedCount = myLabs.filter((l) => l.testStatus === 'Completed').length;
  const pendingCount = myLabs.length - completedCount;

  const filteredLabs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return myLabs.filter((lab) => {
      const matchTab =
        statusFilter === 'All' ||
        (statusFilter === 'Completed' && lab.testStatus === 'Completed') ||
        (statusFilter === 'Pending' && lab.testStatus !== 'Completed');
      const matchSearch =
        !q ||
        lab.testName?.toLowerCase().includes(q) ||
        lab.id?.toLowerCase().includes(q) ||
        getDoctorById(lab.doctorId)?.name?.toLowerCase().includes(q);
      return matchTab && matchSearch;
    });
  }, [myLabs, statusFilter, search, getDoctorById]);

  return (
    <PatientReveal className="space-y-6">
      <PageHeader
        title="Laboratory Reports"
        subtitle="Access your diagnostic test requests, reference ranges, and printable laboratory measurements."
      />

      <PatientFilterBar
        tabs={[
          { id: 'All', label: 'All Reports', count: myLabs.length },
          { id: 'Completed', label: 'Completed', count: completedCount },
          { id: 'Pending', label: 'Pending', count: pendingCount },
        ]}
        activeId={statusFilter}
        onChange={setStatusFilter}
        rightSlot={
          <div className="w-full sm:w-64">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search test name or ID..."
            />
          </div>
        }
      />

      <div className={`${CARD} overflow-hidden`}>
        <div className="px-5 py-4 border-b border-[#F1F6F9] flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#172B3A]">
              Diagnostic Test Records
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Showing {filteredLabs.length} laboratory record{filteredLabs.length === 1 ? '' : 's'}
            </p>
          </div>
        </div>

        {filteredLabs.length === 0 ? (
          <EmptyMessage
            icon={FlaskConical}
            title="No laboratory reports found"
            description="Try adjusting your filter or check back when diagnostic results are published."
          />
        ) : (
          <div className="divide-y divide-[#F1F6F9]">
            {filteredLabs.map((lab) => {
              const isAbnormal = lab.resultStatus === 'Abnormal';
              const isCompleted = lab.testStatus === 'Completed';
              return (
                <div
                  key={lab.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F7F9FB] transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                        isAbnormal
                          ? 'bg-[#FEF2F2] border-[#FECACA] text-[#DC5555]'
                          : isCompleted
                          ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#16A37A]'
                          : 'bg-[#FFFBEB] border-[#FDE68A] text-[#E5A23C]'
                      }`}
                    >
                      <FlaskConical className="w-5 h-5" />
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-[#172B3A] truncate">
                        {lab.testName}
                      </h3>
                      <p className="text-[11.5px] text-[#64748B] mt-0.5 tabular-nums">
                        <span className="font-mono font-medium text-[#147F80]">{lab.id}</span> ·{' '}
                        {formatDate(lab.requestDate)}
                      </p>
                      <p className="text-[11px] text-[#64748B] mt-0.5 truncate">
                        Ordered by {getDoctorById(lab.doctorId)?.name || 'Attending Doctor'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center flex-wrap gap-2 shrink-0">
                    <Badge status={lab.testStatus} />
                    <Badge status={lab.resultStatus} />

                    <button
                      type="button"
                      onClick={() => setSelected(lab)}
                      className={SECONDARY_BUTTON}
                    >
                      <Eye className="w-3.5 h-3.5 text-[#147F80]" />
                      View Report
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Laboratory Report · ${selected?.testName || ''}`}
        subtitle={selected?.id || ''}
        size="md"
        footer={
          selected && (
            <>
              <button
                type="button"
                onClick={() => downloadLabPdf(selected)}
                className={PRIMARY_BUTTON}
              >
                <Download className="w-3.5 h-3.5" />
                Download PDF
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className={SECONDARY_BUTTON}
              >
                <Printer className="w-3.5 h-3.5" />
                Print Report
              </button>
            </>
          )
        }
      >
        {selected && (
          <div className="space-y-4">
            <div className="p-3 rounded-lg bg-[#F7F9FB] border border-[#E5EDF1] text-xs">
              <p className="font-semibold text-[#172B3A]">Diagnostic Summary</p>
              <p className="text-[#64748B] mt-0.5">
                Ordering Physician: {getDoctorById(selected.doctorId)?.name || 'Attending Doctor'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <InfoRow label="Test Name" value={selected.testName} />
              <InfoRow label="Request Date" value={formatDate(selected.requestDate)} />
            </div>

            <div className="border border-[#E5EDF1] rounded-lg overflow-hidden">
              <div className="p-3 bg-[#FAFBFC] border-b border-[#E5EDF1]">
                <h3 className="text-xs font-semibold text-[#172B3A]">Test Results</h3>
              </div>

              {selected.results?.length > 0 ? (
                <div className="divide-y divide-[#F1F6F9]">
                  {selected.results.map((result, index) => (
                    <div
                      key={`${result.parameter}-${index}`}
                      className="p-3 flex justify-between gap-4 text-xs"
                    >
                      <span className="text-[#64748B]">{result.parameter}</span>
                      <div className="text-right tabular-nums">
                        <p className="font-semibold text-[#172B3A]">
                          {result.value} {result.unit}
                        </p>
                        <p className="text-[10.5px] text-[#94A3B8] mt-0.5">
                          Reference: {result.referenceRange}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#64748B] text-center p-6">
                  Results are not yet available. Current status: {selected.testStatus}.
                </p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </PatientReveal>
  );
}
