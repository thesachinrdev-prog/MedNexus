import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  HeartPulse,
  ShieldAlert,
  CalendarPlus,
  Edit3,
  FileText,
  FlaskConical,
  BedDouble,
  ClipboardList,
  Pill,
  ReceiptIndianRupee,
  UserCheck,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import PatientFormModal from '../../components/forms/PatientFormModal';
import AppointmentFormModal from '../../components/forms/AppointmentFormModal';
import { calculateAge, formatDate, formatINR } from '../../utils/formatters';

const TABS = [
  { id: 'overview', label: 'Personal & Medical', icon: UserCheck },
  { id: 'appointments', label: 'Appointments', icon: CalendarPlus },
  { id: 'op', label: 'OP Visits', icon: ClipboardList },
  { id: 'ip', label: 'IP Admissions', icon: BedDouble },
  { id: 'prescriptions', label: 'Prescriptions', icon: Pill },
  { id: 'labs', label: 'Lab Reports', icon: FlaskConical },
  { id: 'billing', label: 'Billing History', icon: ReceiptIndianRupee },
];

export default function PatientProfilePage() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const {
    patients,
    appointments,
    opVisits,
    admissions,
    invoices,
    labRequests,
    getDoctorById,
  } = useHospital();

  const patient = patients.find((p) => p.id === patientId);
  const [activeTab, setActiveTab] = useState('overview');
  const [editOpen, setEditOpen] = useState(false);
  const [bookAptOpen, setBookAptOpen] = useState(false);

  const patientData = useMemo(() => {
    if (!patient) return null;
    const patApts = appointments.filter((a) => a.patientId === patient.id);
    const patOp = opVisits.filter((v) => v.patientId === patient.id);
    const patIp = admissions.filter((a) => a.patientId === patient.id);
    const patInv = invoices.filter((i) => i.patientId === patient.id);
    const patLabs = labRequests.filter((l) => l.patientId === patient.id);
    const totalBilled = patInv.reduce((s, i) => s + (Number(i.totalAmount) || 0), 0);
    const totalPaid = patInv.reduce((s, i) => s + (Number(i.paidAmount) || 0), 0);

    return {
      patApts,
      patOp,
      patIp,
      patInv,
      patLabs,
      totalBilled,
      totalPaid,
    };
  }, [patient, appointments, opVisits, admissions, invoices, labRequests]);

  if (!patient) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8">
        <EmptyState
          title="Patient record not found"
          description="The requested patient ID may have been deleted or does not exist."
          actionLabel="Back to Patients"
          onAction={() => navigate('/patients')}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Top Back Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/patients')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-ink-primary"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Patient Directory
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-ink-primary bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            <Edit3 className="w-3.5 h-3.5" />
            Edit Profile
          </button>
          <button
            type="button"
            onClick={() => setBookAptOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            Book Appointment
          </button>
        </div>
      </div>

      {/* Patient Hero Card */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-5 sm:p-6 shadow-card">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <Avatar name={patient.fullName} size="xl" />
            <div className="space-y-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl font-bold text-ink-primary">{patient.fullName}</h1>
                <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-navy-900">
                  {patient.id}
                </span>
                <Badge status={patient.status} />
              </div>
              <p className="text-xs text-slate-500">
                {calculateAge(patient.dob)} Years · {patient.gender} · Blood Group{' '}
                <strong className="text-rose-700">{patient.bloodGroup}</strong> · Registered{' '}
                {formatDate(patient.registrationDate)}
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  {patient.phone}
                </span>
                {patient.email && (
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    {patient.email}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4 border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6 shrink-0">
            <div>
              <p className="text-[11px] text-slate-500">Appointments</p>
              <p className="text-lg font-bold text-ink-primary">{patientData.patApts.length}</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Total Billed</p>
              <p className="text-lg font-bold text-ink-primary">{formatINR(patientData.totalBilled)}</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Balance Due</p>
              <p className="text-lg font-bold text-amber-700">
                {formatINR(Math.max(0, patientData.totalBilled - patientData.totalPaid))}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-card overflow-hidden">
        <div className="border-b border-slate-200 overflow-x-auto">
          <div className="flex min-w-max px-2">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                    active
                      ? 'border-teal-600 text-teal-700 bg-teal-50/40'
                      : 'border-transparent text-slate-500 hover:text-ink-primary'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {/* Tab 1: Personal & Medical Information */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-ink-primary border-b border-slate-100 pb-2">
                  Personal & Contact Details
                </h3>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <dt className="text-slate-500">Date of Birth</dt>
                    <dd className="font-medium text-ink-primary mt-0.5">
                      {formatDate(patient.dob)} ({calculateAge(patient.dob)} yrs)
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Blood Group</dt>
                    <dd className="font-semibold text-rose-700 mt-0.5">{patient.bloodGroup}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" /> Residential Address
                    </dt>
                    <dd className="font-medium text-ink-primary mt-0.5">{patient.address}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-slate-500">Emergency Contact</dt>
                    <dd className="font-medium text-ink-primary mt-0.5">{patient.emergencyContact}</dd>
                  </div>
                </dl>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-ink-primary border-b border-slate-100 pb-2">
                  Clinical & Medical Profile
                </h3>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3">
                  <div>
                    <p className="text-xs font-semibold text-ink-primary flex items-center gap-1.5">
                      <HeartPulse className="w-4 h-4 text-teal-600" />
                      Medical History
                    </p>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {patient.medicalHistory || 'No significant chronic medical history recorded.'}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-200/80">
                    <p className="text-xs font-semibold text-ink-primary flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4 text-red-500" />
                      Known Allergies
                    </p>
                    <p className="text-xs text-slate-600 mt-1">
                      {patient.allergies || 'None known'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Appointments */}
          {activeTab === 'appointments' && (
            patientData.patApts.length === 0 ? (
              <EmptyState title="No appointment history" description="Book an appointment for this patient." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 uppercase">
                      <th className="py-2.5 pr-4">ID</th>
                      <th className="py-2.5 pr-4">Date & Slot</th>
                      <th className="py-2.5 pr-4">Doctor</th>
                      <th className="py-2.5 pr-4">Department</th>
                      <th className="py-2.5 pr-4">Reason</th>
                      <th className="py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {patientData.patApts.map((a) => (
                      <tr key={a.id}>
                        <td className="py-3 pr-4 font-mono font-semibold">{a.id}</td>
                        <td className="py-3 pr-4">
                          {formatDate(a.date)} · {a.timeSlot}
                        </td>
                        <td className="py-3 pr-4 font-medium">{getDoctorById(a.doctorId)?.name || a.doctorId}</td>
                        <td className="py-3 pr-4">{a.department}</td>
                        <td className="py-3 pr-4 text-slate-600">{a.reason}</td>
                        <td className="py-3">
                          <Badge status={a.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}

          {/* Tab 3: OP Visits */}
          {activeTab === 'op' && (
            patientData.patOp.length === 0 ? (
              <EmptyState title="No OP visits recorded" description="No outpatient consultations found for this patient." />
            ) : (
              <div className="space-y-3">
                {patientData.patOp.map((visit) => (
                  <div key={visit.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-navy-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                          {visit.opNumber}
                        </span>
                        <span className="text-xs font-semibold text-ink-primary">
                          {visit.department} · {getDoctorById(visit.doctorId)?.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500">{formatDate(visit.visitDate)}</span>
                        <Badge status={visit.status} />
                      </div>
                    </div>
                    <p className="text-xs text-slate-600">
                      <strong>Symptoms:</strong> {visit.symptoms}
                    </p>
                    <p className="text-xs text-slate-600">
                      <strong>Diagnosis:</strong> {visit.diagnosis}
                    </p>
                    {visit.followUpDate && (
                      <p className="text-[11px] text-teal-700 font-medium">
                        Follow-up scheduled: {formatDate(visit.followUpDate)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )
          )}

          {/* Tab 4: IP Admissions */}
          {activeTab === 'ip' && (
            patientData.patIp.length === 0 ? (
              <EmptyState title="No IP admissions" description="This patient has no inpatient admission records." />
            ) : (
              <div className="space-y-3">
                {patientData.patIp.map((adm) => (
                  <div
                    key={adm.id}
                    onClick={() => navigate(`/ip-management/${adm.id}`)}
                    className="p-4 rounded-xl border border-slate-200 hover:border-teal-300 cursor-pointer transition-colors space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold bg-slate-100 px-2 py-0.5 rounded">
                          {adm.id}
                        </span>
                        <span className="text-xs font-semibold text-ink-primary">
                          {adm.ward} · Bed {adm.bedNumber}
                        </span>
                      </div>
                      <Badge status={adm.status} />
                    </div>
                    <p className="text-xs text-slate-600">
                      <strong>Diagnosis:</strong> {adm.diagnosis} · <strong>Doctor:</strong>{' '}
                      {getDoctorById(adm.doctorId)?.name}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Admitted: {formatDate(adm.admissionDate)} · Expected Discharge:{' '}
                      {formatDate(adm.expectedDischargeDate)}
                    </p>
                  </div>
                ))}
              </div>
            )
          )}

          {/* Tab 5: Prescriptions */}
          {activeTab === 'prescriptions' && (
            patientData.patOp.length === 0 ? (
              <EmptyState title="No prescriptions available" description="Prescriptions from OP consultations appear here." />
            ) : (
              <div className="space-y-3">
                {patientData.patOp.map((visit) => (
                  <div key={visit.id} className="p-4 rounded-xl border border-slate-200 flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-ink-primary">
                          {getDoctorById(visit.doctorId)?.name} ({visit.department})
                        </p>
                        <span className="text-[11px] text-slate-500">{formatDate(visit.visitDate)}</span>
                      </div>
                      <p className="text-xs text-slate-700 mt-1 font-medium">{visit.prescription}</p>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}

          {/* Tab 6: Laboratory Reports */}
          {activeTab === 'labs' && (
            patientData.patLabs.length === 0 ? (
              <EmptyState title="No laboratory requests" description="Lab orders for this patient will appear here." />
            ) : (
              <div className="space-y-3">
                {patientData.patLabs.map((lab) => (
                  <div key={lab.id} className="p-4 rounded-xl border border-slate-200 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs font-semibold text-slate-700 mr-2">{lab.id}</span>
                        <span className="text-xs font-semibold text-ink-primary">{lab.testName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge status={lab.testStatus} />
                        <Badge status={lab.resultStatus} />
                      </div>
                    </div>
                    {lab.results && lab.results.length > 0 && (
                      <div className="bg-slate-50 rounded-lg p-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {lab.results.map((r, i) => (
                          <div key={i} className="flex justify-between border-b border-slate-200/60 pb-1">
                            <span className="text-slate-600">{r.parameter}</span>
                            <span className="font-semibold text-ink-primary">
                              {r.value} {r.unit}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                    {lab.remarks && <p className="text-[11px] text-slate-500 italic">{lab.remarks}</p>}
                  </div>
                ))}
              </div>
            )
          )}

          {/* Tab 7: Billing History */}
          {activeTab === 'billing' && (
            patientData.patInv.length === 0 ? (
              <EmptyState title="No invoices found" description="Invoices generated for this patient appear here." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 uppercase">
                      <th className="py-2.5 pr-4">Invoice ID</th>
                      <th className="py-2.5 pr-4">Date</th>
                      <th className="py-2.5 pr-4">Department</th>
                      <th className="py-2.5 pr-4">Total</th>
                      <th className="py-2.5 pr-4">Paid</th>
                      <th className="py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {patientData.patInv.map((inv) => (
                      <tr key={inv.id}>
                        <td className="py-3 pr-4 font-mono font-semibold">{inv.id}</td>
                        <td className="py-3 pr-4">{formatDate(inv.invoiceDate)}</td>
                        <td className="py-3 pr-4">{inv.department}</td>
                        <td className="py-3 pr-4 font-semibold">{formatINR(inv.totalAmount)}</td>
                        <td className="py-3 pr-4 text-emerald-700 font-medium">{formatINR(inv.paidAmount)}</td>
                        <td className="py-3">
                          <Badge status={inv.paymentStatus} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}
        </div>
      </div>

      <PatientFormModal isOpen={editOpen} onClose={() => setEditOpen(false)} initialData={patient} />
      <AppointmentFormModal
        isOpen={bookAptOpen}
        onClose={() => setBookAptOpen(false)}
        defaultPatientId={patient.id}
      />
    </div>
  );
}

