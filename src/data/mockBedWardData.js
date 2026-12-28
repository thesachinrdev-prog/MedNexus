import dayjs from 'dayjs';
import { INITIAL_ADMISSIONS, INITIAL_BEDS } from './mockData';
import { inferBedCategory, inferBedFloor } from '../utils/bedManagement';

const d = (offset) => dayjs().add(offset, 'day').format('YYYY-MM-DD');

export const WARD_CATEGORIES = [
  'General Ward',
  'Private Ward',
  'Semi-Private Ward',
  'ICU',
  'Emergency Ward',
  'Pediatric Ward',
  'Maternity Ward',
  'Isolation Ward',
];

export const BED_CATEGORIES = [
  'General Bed',
  'Private Bed',
  'Semi-Private Bed',
  'ICU Bed',
  'Emergency Bed',
  'Pediatric Bed',
];

export const HOUSEKEEPING_STAFF = [
  'Lakshmi Devi · HK-101',
  'Murugan S · HK-104',
  'Priya Dharshini · HK-108',
  'Ramesh Kumar · HK-112',
  'Selvi M · HK-115',
];

export const MAINTENANCE_ENGINEERS = [
  'Arjun Rao · BioMed-01',
  'Karthik V · Facility-03',
  'Senthil Nathan · HVAC/Gas-02',
  'Deepak S · Electrical-04',
];

export const INITIAL_WARDS = [
  {
    id: 'WRD-A',
    wardNumber: 'WARD A',
    name: 'General Ward',
    category: 'General Ward',
    department: 'General Medicine',
    floor: 'Level 2 · East Wing',
    supervisor: 'Sr. Meera Krishnan',
    nurseStation: 'Station 2A',
    defaultDailyRate: 1800,
    facilities: ['Central Oxygen Port', 'Nurse Call System', '24x7 Duty Medical Officer', 'Family Waiting Lounge'],
    status: 'Active',
  },
  {
    id: 'WRD-B',
    wardNumber: 'WARD B',
    name: 'ICU',
    category: 'ICU',
    department: 'Cardiology',
    floor: 'Level 3 · Critical Care Block',
    supervisor: 'Sr. Anitha Rajendran',
    nurseStation: 'Central Telemetry Desk',
    defaultDailyRate: 7500,
    facilities: ['Multiparameter Telemetry', 'Invasive Ventilator Ready', '1:1 Critical Nursing', 'Central Vacuum & O2'],
    status: 'Active',
  },
  {
    id: 'WRD-C',
    wardNumber: 'WARD C',
    name: 'Private Ward',
    category: 'Private Ward',
    department: 'Orthopedics',
    floor: 'Level 4 · Suite Wing',
    supervisor: 'Sr. Kavya Narayanan',
    nurseStation: 'Station 4B',
    defaultDailyRate: 5200,
    facilities: ['Single Occupancy Suite', 'Attendant Couch', 'Central O2 & Suction', 'En-Suite Sanitized Bath'],
    status: 'Active',
  },
  {
    id: 'WRD-D',
    wardNumber: 'WARD D',
    name: 'Semi-Private Ward',
    category: 'Semi-Private Ward',
    department: 'Neurology',
    floor: 'Level 2 · West Wing',
    supervisor: 'Sr. Divya Sundar',
    nurseStation: 'Station 2C',
    defaultDailyRate: 3200,
    facilities: ['Dual Privacy Bays', 'Oxygen Flowmeter', 'Motorized Fowler Beds', 'Physio Walk Aid Access'],
    status: 'Active',
  },
  {
    id: 'WRD-E',
    wardNumber: 'WARD E',
    name: 'Emergency Ward',
    category: 'Emergency Ward',
    department: 'Emergency Medicine',
    floor: 'Ground Level · Trauma Bay',
    supervisor: 'Dr. Harishankar T (ER Lead)',
    nurseStation: 'Triage Command',
    defaultDailyRate: 4000,
    facilities: ['Crash Cart & Defibrillator', 'Trauma Resuscitation Bay', 'Point-of-Care ABG', 'Direct CT Access'],
    status: 'Active',
  },
];

export function hydrateInitialBeds() {
  return INITIAL_BEDS.map((bed) => ({
    ...bed,
    wardId:
      INITIAL_WARDS.find((w) => w.name === bed.ward)?.id || 'WRD-A',
    bedCategory: inferBedCategory(bed),
    floor: inferBedFloor(bed),
    lastCleanedDate: bed.status === 'Occupied' ? d(-2) : d(0),
    lastUpdated: `${d(0)} 08:30`,
    maintenanceNotes:
      bed.status === 'Maintenance'
        ? bed.id === 'BED-ICU-207'
          ? 'Bedside telemetry SPO2 module under recalibration'
          : bed.id === 'BED-GW-106'
          ? 'Hydraulic backrest actuator replacement'
          : 'Side-rail latch alignment inspection'
        : '',
  }));
}

export const INITIAL_CLEANING_TASKS = [
  {
    id: 'CLN-201',
    bedId: 'BED-GW-102',
    bedNumber: 'GW-102',
    ward: 'General Ward',
    roomNumber: 'G-10',
    assignedTo: 'Lakshmi Devi · HK-101',
    status: 'Completed',
    requestedAt: `${d(0)} 08:15`,
    startedAt: `${d(0)} 08:25`,
    completedAt: `${d(0)} 08:55`,
    notes: 'Terminal fumigation & fresh linen sanitization completed.',
  },
  {
    id: 'CLN-202',
    bedId: 'BED-PW-303',
    bedNumber: 'PW-303',
    ward: 'Private Ward',
    roomNumber: 'P-303',
    assignedTo: 'Priya Dharshini · HK-108',
    status: 'Completed',
    requestedAt: `${d(-1)} 17:10`,
    startedAt: `${d(-1)} 17:20`,
    completedAt: `${d(-1)} 18:00`,
    notes: 'Post-discharge suite sanitization & air purifier cycle passed.',
  },
];

export const INITIAL_MAINTENANCE_REQUESTS = [
  {
    id: 'MNT-301',
    bedId: 'BED-GW-106',
    bedNumber: 'GW-106',
    ward: 'General Ward',
    issue: 'Hydraulic backrest actuator replacement required',
    reportedDate: d(-1),
    assignedStaff: 'Karthik V · Facility-03',
    priority: 'High',
    status: 'In Progress',
    notes: 'Replacement linear actuator received from biomedical store.',
    resolvedDate: '',
  },
  {
    id: 'MNT-302',
    bedId: 'BED-ICU-207',
    bedNumber: 'ICU-207',
    ward: 'ICU',
    issue: 'Bedside telemetry SPO2 module & nurse-call jack check',
    reportedDate: d(0),
    assignedStaff: 'Arjun Rao · BioMed-01',
    priority: 'Urgent',
    status: 'Under Inspection',
    notes: 'BioMed team running multi-parameter accuracy phantom check.',
    resolvedDate: '',
  },
  {
    id: 'MNT-303',
    bedId: 'BED-SPW-405',
    bedNumber: 'SPW-405',
    ward: 'Semi-Private Ward',
    issue: 'Side-rail safety lock & castor brake inspection',
    reportedDate: d(-2),
    assignedStaff: 'Deepak S · Electrical-04',
    priority: 'Medium',
    status: 'Reported',
    notes: 'Queued for evening facility engineering shift.',
    resolvedDate: '',
  },
];

export const INITIAL_BED_TRANSFERS = [
  {
    id: 'TRF-401',
    admissionId: 'ADM-3003',
    patientId: 'PAT-1003',
    fromWard: 'Emergency Ward',
    fromBedId: 'BED-EM-502',
    fromBedNumber: 'EM-502',
    toWard: 'ICU',
    toBedId: 'BED-ICU-201',
    toBedNumber: 'ICU-201',
    reason: 'Post-PTCA critical care telemetry & hemodynamic stabilization',
    transferDate: d(-4),
    status: 'Completed',
    authorizedBy: 'Dr. R. Meenakshi (Chief Cardiology)',
  },
  {
    id: 'TRF-402',
    admissionId: 'ADM-3006',
    patientId: 'PAT-1006',
    fromWard: 'Semi-Private Ward',
    fromBedId: 'BED-SPW-404',
    fromBedNumber: 'SPW-404',
    toWard: 'Private Ward',
    toBedId: 'BED-PW-302',
    toBedNumber: 'PW-302',
    reason: 'Upgraded to single-occupancy orthopedic suite post-arthroplasty',
    transferDate: d(-3),
    status: 'Completed',
    authorizedBy: 'Front Desk & Nursing Supervisor',
  },
];

export const INITIAL_BED_AUDIT_LOGS = [
  {
    id: 'AUD-801',
    category: 'Cleaning',
    activity: 'Housekeeping cleaning completed',
    relatedEntity: 'Bed GW-102 · General Ward',
    ward: 'General Ward',
    actor: 'Lakshmi Devi · HK-101',
    timestamp: `${d(0)} 08:55`,
    previousStatus: 'Cleaning',
    updatedStatus: 'Available',
  },
  {
    id: 'AUD-802',
    category: 'Maintenance',
    activity: 'Maintenance inspection initiated',
    relatedEntity: 'Bed ICU-207 · ICU',
    ward: 'ICU',
    actor: 'Arjun Rao · BioMed-01',
    timestamp: `${d(0)} 08:15`,
    previousStatus: 'Available',
    updatedStatus: 'Maintenance',
  },
  {
    id: 'AUD-803',
    category: 'Transfer',
    activity: 'Patient bed transfer completed',
    relatedEntity: 'PAT-1006 (ADM-3006) → PW-302',
    ward: 'Private Ward',
    actor: 'Front Desk & Nursing Supervisor',
    timestamp: `${d(-3)} 14:20`,
    previousStatus: 'Occupied (SPW-404)',
    updatedStatus: 'Occupied (PW-302)',
  },
  {
    id: 'AUD-804',
    category: 'Discharge',
    activity: 'Patient discharged & bed moved to cleaning',
    relatedEntity: 'PAT-1010 (ADM-2998) · Bed PW-303',
    ward: 'Private Ward',
    actor: 'Dr. R. Meenakshi',
    timestamp: `${d(-3)} 17:05`,
    previousStatus: 'Occupied',
    updatedStatus: 'Cleaning',
  },
  {
    id: 'AUD-805',
    category: 'Allocation',
    activity: 'Inpatient bed allocated',
    relatedEntity: 'PAT-1001 (ADM-3001) → PW-301',
    ward: 'Private Ward',
    actor: 'Dr. R. Meenakshi',
    timestamp: `${d(-4)} 10:15`,
    previousStatus: 'Available',
    updatedStatus: 'Occupied',
  },
];

export function hydrateInitialAllocationHistory() {
  const activeHistory = INITIAL_ADMISSIONS.map((adm) => ({
    id: `ALH-${adm.id.replace('ADM-', '')}`,
    admissionId: adm.id,
    patientId: adm.patientId,
    bedId: adm.bedId,
    bedNumber: adm.bedNumber,
    ward: adm.ward,
    roomNumber: adm.roomNumber,
    admissionDate: adm.admissionDate,
    dischargeDate: adm.actualDischargeDate || null,
    status: adm.status === 'Discharged' ? 'Completed' : 'Active',
    dailyRate:
      INITIAL_BEDS.find((b) => b.id === adm.bedId)?.dailyRate || 2500,
  }));

  const pastCompleted = [
    {
      id: 'ALH-2998',
      admissionId: 'ADM-2998',
      patientId: 'PAT-1010',
      bedId: 'BED-PW-303',
      bedNumber: 'PW-303',
      ward: 'Private Ward',
      roomNumber: 'P-303',
      admissionDate: d(-6),
      dischargeDate: d(-3),
      status: 'Completed',
      dailyRate: 5200,
    },
    {
      id: 'ALH-2999',
      admissionId: 'ADM-2999',
      patientId: 'PAT-1004',
      bedId: 'BED-GW-102',
      bedNumber: 'GW-102',
      ward: 'General Ward',
      roomNumber: 'G-10',
      admissionDate: d(-5),
      dischargeDate: d(-2),
      status: 'Completed',
      dailyRate: 1800,
    },
  ];

  return [...activeHistory, ...pastCompleted];
}
