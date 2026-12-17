import React, { useMemo } from 'react';
import { Phone, Mail, Stethoscope, Award } from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { useUser } from '../../../context/UserContext';
import PageHeader from '../../../components/common/PageHeader';
import Avatar from '../../../components/common/Avatar';
import Badge from '../../../components/common/Badge';
import { formatINR } from '../../../utils/formatters';
import { DocPage, DocSurface } from '../components/DoctorUI';
import { MetricFilterRibbon } from '../../admin/components/AdminUI';

export default function DoctorProfilePage() {
  const { activeDoctorId } = useUser();
  const {
    doctors,
    appointments,
    prescriptions,
    labRequests,
    updateDoctor,
  } = useHospital();

  const doctor = doctors.find((d) => d.id === activeDoctorId) || doctors[0];

  const stats = useMemo(() => {
    const myApts = appointments.filter((a) => a.doctorId === doctor.id);
    const completed = myApts.filter((a) => a.status === 'Completed').length;
    const rxCount = prescriptions.filter((r) => r.doctorId === doctor.id).length;
    const labCount = labRequests.filter((l) => l.doctorId === doctor.id).length;
    return { totalApts: myApts.length, completed, rxCount, labCount };
  }, [appointments, prescriptions, labRequests, doctor.id]);

  return (
    <DocPage>
      <PageHeader
        title="My Profile"
        subtitle="Consultant credentials, department assignment, consultation fee, and clinical duty status."
        actions={
          <select
            value={doctor.status}
            onChange={(e) => updateDoctor(doctor.id, { status: e.target.value })}
            className="h-9 px-3 text-[12px] font-medium bg-white border border-[#E5EDF1] rounded-[10px] text-[#172B3A]"
          >
            <option value="Available">Duty: Available</option>
            <option value="In Consultation">Duty: In Consultation</option>
            <option value="On Leave">Duty: On Leave</option>
          </select>
        }
      />

      <div className="rounded-[16px] border border-[#E5EDF1] bg-white p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar name={doctor.name} src={doctor.photo} size="xl" />
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-[20px] font-semibold tracking-tight text-[#172B3A]">
                  {doctor.name}
                </h2>
                <span className="font-mono text-[11.5px] font-semibold px-2 py-0.5 rounded bg-[#F1F5F9] text-[#172B3A]">
                  {doctor.id}
                </span>
                <Badge status={doctor.status} />
              </div>
              <p className="text-[13.5px] text-[#147F80] font-medium mt-0.5">
                {doctor.specialization} · {doctor.department}
              </p>
              <p className="text-[12px] text-[#64748B] mt-1">{doctor.qualification}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-[#F1F5F9] text-[12.5px]">
          <div className="p-4 rounded-[12px] bg-[#F8FAFC] border border-[#E5EDF1]">
            <p className="text-[#64748B] flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-[#147F80]" /> Clinical Experience
            </p>
            <p className="text-[18px] font-semibold text-[#172B3A] mt-1.5 tabular-nums">
              {doctor.experience} Years
            </p>
          </div>
          <div className="p-4 rounded-[12px] bg-[#F8FAFC] border border-[#E5EDF1]">
            <p className="text-[#64748B] flex items-center gap-1.5">
              <Stethoscope className="w-3.5 h-3.5 text-[#147F80]" /> Consultation Fee
            </p>
            <p className="text-[18px] font-semibold text-[#147F80] mt-1.5 tabular-nums">
              {formatINR(doctor.consultationFee)}
            </p>
          </div>
          <div className="p-4 rounded-[12px] bg-[#F8FAFC] border border-[#E5EDF1] space-y-1">
            <p className="text-[#64748B]">Direct Contact</p>
            <p className="font-medium text-[#172B3A] flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#64748B]" /> {doctor.phone}
            </p>
            <p className="font-medium text-[#64748B] flex items-center gap-1.5 truncate">
              <Mail className="w-3.5 h-3.5" /> {doctor.email}
            </p>
          </div>
        </div>
      </div>

      <MetricFilterRibbon
        items={[
          { id: 'consults', label: 'Total Consultations', value: stats.totalApts, meta: 'scheduled & historical' },
          { id: 'completed', label: 'Completed Visits', value: stats.completed, meta: 'signed off', tone: 'success' },
          { id: 'rx', label: 'Prescriptions Issued', value: stats.rxCount, meta: 'e-prescriptions' },
          { id: 'labs', label: 'Diagnostic Orders', value: stats.labCount, meta: 'lab requests' },
        ]}
      />

      <DocSurface title="Assigned OPD Schedule" subtitle={doctor.availability}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {(doctor.weeklySchedule || []).map((row) => (
            <div
              key={row.day}
              className="p-3.5 rounded-[12px] border border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-between gap-2 text-[12.5px]"
            >
              <div>
                <p className="font-semibold text-[#172B3A]">{row.day}</p>
                <p className="text-[11.5px] text-[#64748B] tabular-nums">{row.shift}</p>
              </div>
              <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-white border border-[#E5EDF1] text-[#147F80]">
                {row.opRoom}
              </span>
            </div>
          ))}
        </div>
      </DocSurface>
    </DocPage>
  );
}
