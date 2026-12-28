import dayjs from 'dayjs';
import { calculateAge, computeMedicineStockStatus } from '../../../utils/formatters';

export const PHARMACY_CATEGORIES = [
  'Analgesic',
  'Antibiotic',
  'Cardiovascular',
  'Antidiabetic',
  'Respiratory',
  'Gastrointestinal',
  'Neurological',
  'Supplement',
];

const GENERIC_RULES = [
  { match: 'paracetamol', generic: 'Acetaminophen (Paracetamol IP)' },
  { match: 'telmisartan', generic: 'Telmisartan IP' },
  { match: 'atorvastatin', generic: 'Atorvastatin Calcium IP' },
  { match: 'pantoprazole', generic: 'Pantoprazole Sodium' },
  { match: 'ceftriaxone', generic: 'Ceftriaxone Sodium Sterile' },
  { match: 'amoxicillin', generic: 'Amoxicillin + Clavulanic Acid' },
  { match: 'azithromycin', generic: 'Azithromycin Dihydrate' },
  { match: 'metformin', generic: 'Metformin Hydrochloride SR' },
  { match: 'glimepiride', generic: 'Glimepiride IP' },
  { match: 'budesonide', generic: 'Budesonide Micronized Suspension' },
  { match: 'salbutamol', generic: 'Salbutamol Sulphate' },
  { match: 'enoxaparin', generic: 'Enoxaparin Sodium LMWH' },
  { match: 'propranolol', generic: 'Propranolol Hydrochloride' },
  { match: 'levetiracetam', generic: 'Levetiracetam IP' },
  { match: 'ambroxol', generic: 'Ambroxol + Guaifenesin' },
  { match: 'insulin', generic: 'Human Insulin / Analogue' },
  { match: 'clopidogrel', generic: 'Clopidogrel Bisulphate' },
  { match: 'ondansetron', generic: 'Ondansetron Hydrochloride' },
  { match: 'meropenem', generic: 'Meropenem Trihydrate IV' },
  { match: 'calcium', generic: 'Calcium Carbonate + Vitamin D3' },
  { match: 'methylcobalamin', generic: 'Methylcobalamin + B-Complex' },
  { match: 'omeprazole', generic: 'Omeprazole Magnesium' },
];

export function deriveGenericName(med) {
  if (med?.genericName) return med.genericName;
  const lower = String(med?.name || '').toLowerCase();
  const hit = GENERIC_RULES.find((r) => lower.includes(r.match));
  if (hit) return hit.generic;
  const stripped = String(med?.name || '')
    .replace(/^(Tab\.|Cap\.|Inj\.|Syp\.|Neb\.|Oint\.|Drops)\s+/i, '')
    .replace(/\b\d+\s*(mg|mcg|g|ml|iu|%)\b/gi, '')
    .trim();
  return stripped || 'Standard Pharmaceutical Formulation';
}

/**
 * Hydrates a raw HospitalContext medicine object with expiry countdowns,
 * standardized stock status, valuation, and shortage calculations.
 */
export function hydrateMedicineRecord(med) {
  const stockQuantity = Number(med.stockQuantity) || 0;
  const reorderLevel = Number(med.reorderLevel) || 20;
  const unitPrice = Number(med.unitPrice) || 0;
  const daysToExpiry = med.expiryDate
    ? dayjs(med.expiryDate).startOf('day').diff(dayjs().startOf('day'), 'day')
    : 365;
  const stockStatus = computeMedicineStockStatus(med);
  const isExpired = stockStatus === 'Expired' || daysToExpiry <= 0;
  const isOut = stockQuantity <= 0;
  const isExpiringSoon = !isExpired && daysToExpiry <= 45;
  const isLow = !isOut && stockQuantity <= reorderLevel;

  return {
    ...med,
    stockQuantity,
    reorderLevel,
    unitPrice,
    genericName: deriveGenericName(med),
    stockStatus,
    daysToExpiry,
    isExpired,
    isOut,
    isExpiringSoon,
    isLow,
    inventoryValue: stockQuantity * unitPrice,
    suggestedReorderQty: Math.max(reorderLevel * 2 - stockQuantity, reorderLevel),
  };
}

/**
 * Parses an integer dispensing quantity from prescription duration & frequency strings.
 */
export function estimatePrescribedQuantity(rx) {
  if (typeof rx?.quantity === 'number' && rx.quantity > 0) return rx.quantity;
  const explicitNum = String(rx?.quantity || '').match(/(\d+)/);
  if (explicitNum) {
    const n = Number(explicitNum[1]);
    if (n > 0 && n <= 200) return n;
  }
  const daysMatch = String(rx?.duration || '').match(/(\d+)/);
  const days = daysMatch ? Math.min(Number(daysMatch[1]), 60) : 7;
  const freqStr = String(rx?.frequency || '').toLowerCase();
  let perDay = 1;
  if (freqStr.includes('twice') || freqStr.includes('bd')) perDay = 2;
  else if (freqStr.includes('thrice') || freqStr.includes('tds') || freqStr.includes('three')) perDay = 3;
  else if (freqStr.includes('four') || freqStr.includes('qid')) perDay = 4;
  return Math.max(1, Math.min(days * perDay, 120));
}

/**
 * Hydrates a prescription record with patient demographics, allergies,
 * prescribing MD name, best-matched medicine SKU, and recommended dispense quantity.
 */
export function hydratePrescriptionRecord(
  rx,
  { patients = [], doctors = [], hydratedMedicines = [] } = {}
) {
  const patient = patients.find((p) => p.id === rx.patientId) || null;
  const doctor = doctors.find((d) => d.id === rx.doctorId) || null;

  const medNameClean = String(rx.medication || '').toLowerCase();
  const matchedMedicine =
    hydratedMedicines.find((m) => m.id === rx.dispensedMedId) ||
    hydratedMedicines.find((m) => {
      const token = String(m.name || '')
        .toLowerCase()
        .replace(/^(tab\.|cap\.|inj\.|syp\.|neb\.)\s+/i, '')
        .split(' ')[0];
      return token && token.length >= 4 && medNameClean.includes(token);
    }) ||
    null;

  return {
    ...rx,
    patient,
    patientName: patient?.fullName || rx.patientId,
    patientAge: patient?.dob ? calculateAge(patient.dob) : null,
    patientGender: patient?.gender || '',
    patientBloodGroup: patient?.bloodGroup || '',
    patientAllergies: patient?.allergies || 'None recorded',
    doctor,
    doctorName: doctor?.name || rx.doctorId,
    doctorDepartment: rx.department || doctor?.department || 'General Medicine',
    estimatedQty: estimatePrescribedQuantity(rx),
    matchedMedicine,
  };
}
