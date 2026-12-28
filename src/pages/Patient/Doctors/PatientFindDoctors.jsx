import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { CalendarPlus, Clock, Eye, ArrowRight, Search, MapPin } from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import PageHeader from '../../../components/common/PageHeader';
import SearchInput from '../../../components/common/SearchInput';
import Avatar from '../../../components/common/Avatar';
import Badge from '../../../components/common/Badge';
import Modal from '../../../components/common/Modal';
import { HOSPITAL_SCENES, TIME_SLOTS } from '../../../data/mockData';
import { formatINR } from '../../../utils/formatters';
import {
  CARD,
  CARD_INTERACTIVE,
  INPUT,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  PatientReveal,
  EmptyMessage,
  InfoRow,
} from '../patientUi';

export default function PatientFindDoctors() {
  const navigate = useNavigate();
  const location = useLocation();
  const { settings, doctors, departments, isSlotBooked } = useHospital();

  const [search, setSearch] = useState(location.state?.query || '');
  const [dept, setDept] = useState('All');
  const [availabilityFilter, setAvailabilityFilter] = useState('All');
  const [feeFilter, setFeeFilter] = useState('All');
  const [expFilter, setExpFilter] = useState('All');
  const [viewDoc, setViewDoc] = useState(null);

  const tomorrowIso = useMemo(() => dayjs().add(1, 'day').format('YYYY-MM-DD'), []);

  useEffect(() => {
    if (location.state?.query) {
      setSearch(location.state.query);
    }
  }, [location.state?.query]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return doctors.filter((doctor) => {
      const matchDept = dept === 'All' || doctor.department === dept;
      const matchAvailability =
        availabilityFilter === 'All' ||
        (availabilityFilter === 'Available' && doctor.status === 'Available');
      const fee = Number(doctor.consultationFee) || 0;
      const matchFee =
        feeFilter === 'All' ||
        (feeFilter === 'under700' && fee < 700) ||
        (feeFilter === '700to1000' && fee >= 700 && fee <= 1000) ||
        (feeFilter === 'above1000' && fee > 1000);
      const exp = Number(doctor.experience) || 0;
      const matchExp =
        expFilter === 'All' ||
        (expFilter === '5plus' && exp >= 5) ||
        (expFilter === '10plus' && exp >= 10) ||
        (expFilter === '15plus' && exp >= 15);
      const matchSearch =
        !q ||
        doctor.name?.toLowerCase().includes(q) ||
        doctor.specialization?.toLowerCase().includes(q) ||
        doctor.department?.toLowerCase().includes(q) ||
        doctor.qualification?.toLowerCase().includes(q);

      return matchDept && matchAvailability && matchFee && matchExp && matchSearch;
    });
  }, [doctors, dept, availabilityFilter, feeFilter, expFilter, search]);

  return (
    <PatientReveal className="space-y-6">
      <PageHeader
        title="Find Doctors"
        subtitle="Explore specialists at MedNexus Medical Centre, review OP timings, and book a consultation."
      />

      {/* Search & Specialization Discovery */}
      <div className="bg-white border border-[#E5EDF1] rounded-[14px] overflow-hidden grid grid-cols-1 md:grid-cols-12 shadow-[0_2px_10px_rgba(23,43,58,0.025)]">
        <div className="md:col-span-4 h-36 md:h-auto overflow-hidden bg-[#F1F6F9]">
          <img
            src={HOSPITAL_SCENES.corridor}
            alt="MedNexus Outpatient Consultation Wing"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="md:col-span-8 p-4 sm:p-5 flex flex-col justify-center gap-3.5">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_210px] gap-3">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search doctor name, specialty, or qualification..."
            />

            <select
              value={dept}
              onChange={(e) => setDept(e.target.value)}
              className={INPUT}
            >
              <option value="All">All Departments</option>
              {departments.map((department) => (
                <option key={department.id} value={department.name}>
                  {department.name}
                </option>
              ))}
            </select>
          </div>

          {/* Interactive Specialization Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {['All', ...departments.filter((d) => d.active !== false).map((d) => d.name)].map((dName) => {
              const active = dept === dName;
              return (
                <button
                  key={dName}
                  type="button"
                  onClick={() => setDept(dName)}
                  className={`px-2.5 py-1 rounded-lg text-[11.5px] font-medium whitespace-nowrap border transition-colors ${
                    active
                      ? 'bg-[#F0FDFA] text-[#147F80] border-[#147F80]/40 font-semibold'
                      : 'bg-[#F7F9FB] text-[#64748B] border-[#E5EDF1] hover:text-[#172B3A]'
                  }`}
                >
                  {dName === 'All' ? 'All Specialties' : dName}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F1F6F9]">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'All', label: 'All Specialists' },
                { id: 'Available', label: 'Available Today' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAvailabilityFilter(opt.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    availabilityFilter === opt.id
                      ? 'bg-[#147F80] text-white'
                      : 'bg-[#F7F9FA] text-[#64748B] hover:text-[#172B3A]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}

              <select
                aria-label="Filter by consultation fee"
                value={feeFilter}
                onChange={(e) => setFeeFilter(e.target.value)}
                className="h-8 px-2.5 text-xs font-medium bg-[#F7F9FA] border border-[#E5EDF1] rounded-lg text-[#172B3A]"
              >
                <option value="All">Any Fee</option>
                <option value="under700">Under ₹700</option>
                <option value="700to1000">₹700 – ₹1,000</option>
                <option value="above1000">Above ₹1,000</option>
              </select>

              <select
                aria-label="Filter by experience"
                value={expFilter}
                onChange={(e) => setExpFilter(e.target.value)}
                className="h-8 px-2.5 text-xs font-medium bg-[#F7F9FA] border border-[#E5EDF1] rounded-lg text-[#172B3A]"
              >
                <option value="All">Any Experience</option>
                <option value="5plus">5+ Years</option>
                <option value="10plus">10+ Years</option>
                <option value="15plus">15+ Years</option>
              </select>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <span className="text-[#64748B] tabular-nums">
                Showing <strong className="text-[#172B3A]">{filtered.length}</strong> specialist
                {filtered.length === 1 ? '' : 's'}
              </span>
              {(search || dept !== 'All' || availabilityFilter !== 'All' || feeFilter !== 'All' || expFilter !== 'All') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setDept('All');
                    setAvailabilityFilter('All');
                    setFeeFilter('All');
                    setExpFilter('All');
                  }}
                  className="font-medium text-[#147F80] hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className={CARD}>
          <EmptyMessage
            icon={Search}
            title="No specialists match your search"
            description="Try another name, department, or availability filter."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((doc) => (
            <div
              key={doc.id}
              className={`${CARD_INTERACTIVE} overflow-hidden flex flex-col justify-between`}
            >
              <div>
                <div className="p-5 flex items-start gap-4">
                  <div className="w-20 h-24 rounded-xl overflow-hidden border border-[#E5EDF1] bg-[#F1F6F9] shrink-0">
                    <Avatar
                      name={doc.name}
                      src={doc.photo}
                      size="2xl"
                      className="w-full h-full rounded-none border-0"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#147F80]">
                        {doc.department}
                      </span>
                      <Badge status={doc.status} showDot={false} />
                    </div>

                    <h3 className="text-[15px] font-semibold text-[#172B3A] mt-1 leading-snug">
                      {doc.name}
                    </h3>
                    <p className="text-xs text-[#64748B] mt-0.5 truncate">
                      {doc.specialization}
                    </p>
                    <p className="text-[11px] text-[#64748B] mt-1 truncate">
                      {doc.qualification}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3 border-t border-[#F1F6F9] bg-[#FAFBFC] grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-[10.5px] text-[#64748B]">Experience</p>
                    <p className="font-semibold text-[#172B3A] mt-0.5 tabular-nums">
                      {doc.experience} years
                    </p>
                  </div>
                  <div>
                    <p className="text-[10.5px] text-[#64748B]">Consultation Fee</p>
                    <p className="font-semibold text-[#172B3A] mt-0.5 tabular-nums">
                      {formatINR(doc.consultationFee)}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-2.5 border-t border-[#F1F6F9] space-y-1 text-[11px] text-[#64748B]">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#147F80] shrink-0" />
                    <span className="truncate">{doc.availability || 'Schedule not specified'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                    <span className="truncate">
                      {settings?.hospitalName || 'MedNexus Medical Centre'} · In-Person OP
                    </span>
                  </div>
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-[#F1F6F9] flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setViewDoc(doc)}
                  className={`flex-1 ${SECONDARY_BUTTON}`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  Profile
                </button>

                <button
                  type="button"
                  disabled={doc.status === 'On Leave'}
                  onClick={() =>
                    navigate('/patient/book', {
                      state: { doctorId: doc.id, department: doc.department },
                    })
                  }
                  className={`flex-1 ${PRIMARY_BUTTON}`}
                >
                  Book Slot
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(viewDoc)}
        onClose={() => setViewDoc(null)}
        title={viewDoc?.name || ''}
        subtitle={`${viewDoc?.specialization || ''} · ${viewDoc?.department || ''}`}
        size="md"
        footer={
          viewDoc && (
            <button
              type="button"
              disabled={viewDoc.status === 'On Leave'}
              onClick={() => {
                const target = viewDoc;
                setViewDoc(null);
                navigate('/patient/book', {
                  state: { doctorId: target.id, department: target.department },
                });
              }}
              className={PRIMARY_BUTTON}
            >
              <CalendarPlus className="w-4 h-4" />
              Book Consultation
            </button>
          )
        }
      >
        {viewDoc && (
          <div className="space-y-5">
            <div className="rounded-xl overflow-hidden border border-[#E5EDF1] bg-[#FAFBFC]">
              <div className="h-24 w-full overflow-hidden relative bg-[#E5EDF1]">
                <img
                  src={HOSPITAL_SCENES.consultation}
                  alt="MedNexus Consultation Department"
                  className="w-full h-full object-cover opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#172B3A]/55 to-transparent" />
              </div>

              <div className="px-4 pb-4 -mt-9 relative flex items-end justify-between gap-4">
                <div className="flex items-end gap-3.5 min-w-0">
                  <div className="w-20 h-20 rounded-xl overflow-hidden border-2 border-white shadow-sm bg-white shrink-0">
                    <Avatar
                      name={viewDoc.name}
                      src={viewDoc.photo}
                      size="2xl"
                      className="w-full h-full rounded-none border-0"
                    />
                  </div>
                  <div className="pb-0.5 min-w-0">
                    <p className="text-sm font-semibold text-[#172B3A] truncate">
                      {viewDoc.name}
                    </p>
                    <p className="text-xs text-[#147F80] font-medium truncate">
                      {viewDoc.specialization}
                    </p>
                  </div>
                </div>
                <Badge status={viewDoc.status} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <InfoRow label="Qualification" value={viewDoc.qualification} />
              <InfoRow label="Experience" value={`${viewDoc.experience} years`} />
              <InfoRow label="Department" value={viewDoc.department} />
              <InfoRow label="Consultation Fee" value={formatINR(viewDoc.consultationFee)} />
              <InfoRow label="Hospital Location" value={settings?.hospitalName || 'MedNexus Medical Centre'} />
              <InfoRow label="Visit Type" value="In-Person Outpatient Consultation" />
            </div>

            {viewDoc.status !== 'On Leave' && (
              <div className="border border-[#E5EDF1] rounded-xl p-4">
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="text-xs font-semibold text-[#172B3A]">
                    Available Slots for Tomorrow ({dayjs(tomorrowIso).format('DD MMM YYYY')})
                  </h3>
                  <span className="text-[11px] text-[#147F80] font-medium">Click to book</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {TIME_SLOTS.slice(0, 10).map((slot) => {
                    const taken = isSlotBooked(viewDoc.id, tomorrowIso, slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={taken}
                        onClick={() => {
                          const target = viewDoc;
                          setViewDoc(null);
                          navigate('/patient/book', {
                            state: {
                              doctorId: target.id,
                              department: target.department,
                              date: tomorrowIso,
                              timeSlot: slot,
                            },
                          });
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors ${
                          taken
                            ? 'bg-[#F7F9FA] text-[#94A3B8] border-[#E5EDF1] line-through cursor-not-allowed'
                            : 'bg-[#F0FDFA] text-[#147F80] border-[#CCFBF1] hover:bg-[#147F80] hover:text-white'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="border border-[#E5EDF1] rounded-xl p-4">
              <h3 className="text-xs font-semibold text-[#172B3A] mb-3">
                Weekly Outpatient Schedule
              </h3>

              {(viewDoc.weeklySchedule || []).length === 0 ? (
                <p className="text-xs text-[#64748B]">
                  Schedule information is not available.
                </p>
              ) : (
                <div className="divide-y divide-[#F1F6F9]">
                  {viewDoc.weeklySchedule.map((schedule) => (
                    <div
                      key={schedule.day}
                      className="py-2 flex justify-between gap-3 text-xs"
                    >
                      <span className="font-medium text-[#172B3A]">{schedule.day}</span>
                      <span className="text-[#64748B] text-right tabular-nums">
                        {schedule.shift} · {schedule.opRoom}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </PatientReveal>
  );
}
