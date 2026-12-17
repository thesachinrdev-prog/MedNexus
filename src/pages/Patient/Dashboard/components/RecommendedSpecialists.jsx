import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CalendarPlus, Eye } from 'lucide-react';
import Avatar from '../../../../components/common/Avatar';
import Badge from '../../../../components/common/Badge';
import Modal from '../../../../components/common/Modal';
import { formatINR } from '../../../../utils/formatters';
import { InfoRow, PRIMARY_BUTTON, SECONDARY_BUTTON } from '../../patientUi';

export default function RecommendedSpecialists({ doctors = [] }) {
  const navigate = useNavigate();
  const [selectedDoc, setSelectedDoc] = useState(null);

  const featured = useMemo(() => {
    const preferredOrder = ['DOC-201', 'DOC-205', 'DOC-204', 'DOC-209'];
    const picked = [];
    preferredOrder.forEach((id) => {
      const match = doctors.find((d) => d.id === id);
      if (match) picked.push(match);
    });
    if (picked.length < 4) {
      doctors.forEach((d) => {
        if (picked.length < 4 && !picked.some((p) => p.id === d.id) && d.status !== 'On Leave') {
          picked.push(d);
        }
      });
    }
    return picked.slice(0, 4);
  }, [doctors]);

  return (
    <section aria-label="Recommended Specialists">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
        <div>
          <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[#172B3A]">
            Recommended Specialists
          </h2>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">
            Available consultants across MedNexus departments
          </p>
        </div>
        <Link
          to="/patient/doctors"
          className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#147F80] hover:underline shrink-0"
        >
          Browse All Specialists
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {featured.length === 0 ? (
        <div className="bg-white border border-[#E5EDF1] rounded-[12px] p-6 text-[13px] text-[#64748B]">
          No specialist profiles are currently loaded.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {featured.map((doc) => (
            <article
              key={doc.id}
              className="bg-white border border-[#E5EDF1] hover:border-[#B8D8D8] rounded-[12px] p-4 flex flex-col justify-between gap-4 transition-colors"
            >
              <div>
                <div className="flex items-start gap-3">
                  <Avatar name={doc.name} src={doc.photo} size="lg" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-[#147F80] truncate">
                        {doc.department}
                      </span>
                      {doc.status && <Badge status={doc.status} />}
                    </div>
                    <h3 className="text-[14.5px] font-semibold text-[#172B3A] mt-0.5 truncate">
                      {doc.name}
                    </h3>
                    <p className="text-[12px] text-[#64748B] truncate mt-0.5">
                      {doc.specialization}
                    </p>
                  </div>
                </div>

                <div className="mt-3.5 pt-3 border-t border-[#F1F6F9] space-y-1 text-[12px] text-[#64748B]">
                  <p className="truncate">
                    <span className="text-[#94A3B8]">Qualification:</span>{' '}
                    <span className="text-[#172B3A] font-medium">{doc.qualification}</span>
                  </p>
                  {doc.availability && (
                    <p className="truncate">
                      <span className="text-[#94A3B8]">Schedule:</span>{' '}
                      <span className="text-[#475569]">{doc.availability}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedDoc(doc)}
                  className={`${SECONDARY_BUTTON} flex-1 justify-center`}
                >
                  <Eye className="w-3.5 h-3.5 text-[#147F80]" />
                  View Profile
                </button>
                <button
                  type="button"
                  disabled={doc.status === 'On Leave'}
                  onClick={() =>
                    navigate('/patient/book', {
                      state: { doctorId: doc.id, department: doc.department },
                    })
                  }
                  className={`${PRIMARY_BUTTON} flex-1 justify-center`}
                >
                  <CalendarPlus className="w-3.5 h-3.5" />
                  Book
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedDoc)}
        onClose={() => setSelectedDoc(null)}
        title={selectedDoc?.name || ''}
        subtitle={
          selectedDoc ? `${selectedDoc.specialization} · ${selectedDoc.department}` : ''
        }
        size="md"
        footer={
          selectedDoc && (
            <button
              type="button"
              disabled={selectedDoc.status === 'On Leave'}
              onClick={() => {
                const target = selectedDoc;
                setSelectedDoc(null);
                navigate('/patient/book', {
                  state: { doctorId: target.id, department: target.department },
                });
              }}
              className={PRIMARY_BUTTON}
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              Book Appointment
            </button>
          )
        }
      >
        {selectedDoc && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 p-4 bg-[#FAFBFC] border border-[#E5EDF1] rounded-xl">
              <div className="flex items-center gap-3.5 min-w-0">
                <Avatar name={selectedDoc.name} src={selectedDoc.photo} size="lg" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#172B3A] truncate">
                    {selectedDoc.name}
                  </p>
                  <p className="text-xs text-[#147F80] truncate">{selectedDoc.specialization}</p>
                </div>
              </div>
              <Badge status={selectedDoc.status} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <InfoRow label="Qualification" value={selectedDoc.qualification} />
              <InfoRow label="Department" value={selectedDoc.department} />
              <InfoRow label="Experience" value={`${selectedDoc.experience} years`} />
              <InfoRow label="OP Schedule" value={selectedDoc.availability} />
              <InfoRow label="Consultation Fee" value={formatINR(selectedDoc.consultationFee)} />
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
