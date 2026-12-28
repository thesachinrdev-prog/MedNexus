import dayjs from 'dayjs';
import { formatDate, formatINR } from './formatters';

export { formatDate, formatINR };

export const BED_STATUS_STYLE = {
  Available: {
    label: 'Available',
    accentBar: 'bg-[#16A37A]',
    dot: 'bg-[#16A37A]',
    badgeBg: 'bg-[#ECFDF5]',
    badgeText: 'text-[#16A37A]',
    badgeBorder: 'border-[#A7F3D0]',
    cardBg: 'bg-white',
    cardBorder: 'border-[#E5EDF1] hover:border-[#16A37A]/55',
  },
  Occupied: {
    label: 'Occupied',
    accentBar: 'bg-[#147F80]',
    dot: 'bg-[#147F80]',
    badgeBg: 'bg-[#F0FDFA]',
    badgeText: 'text-[#147F80]',
    badgeBorder: 'border-[#99F6E4]',
    cardBg: 'bg-[#F0FDFA]/35',
    cardBorder: 'border-[#99F6E4] hover:border-[#147F80]',
  },
  Reserved: {
    label: 'Reserved',
    accentBar: 'bg-[#E5A23C]',
    dot: 'bg-[#E5A23C]',
    badgeBg: 'bg-[#FFFBEB]',
    badgeText: 'text-[#D99A35]',
    badgeBorder: 'border-[#FDE68A]',
    cardBg: 'bg-[#FFFBEB]/40',
    cardBorder: 'border-[#FDE68A] hover:border-[#E5A23C]',
  },
  Cleaning: {
    label: 'Cleaning',
    accentBar: 'bg-[#3B82F6]',
    dot: 'bg-[#3B82F6]',
    badgeBg: 'bg-[#EFF6FF]',
    badgeText: 'text-[#3B82F6]',
    badgeBorder: 'border-[#BFDBFE]',
    cardBg: 'bg-[#EFF6FF]/40',
    cardBorder: 'border-[#BFDBFE] hover:border-[#3B82F6]',
  },
  Maintenance: {
    label: 'Maintenance',
    accentBar: 'bg-[#DC5555]',
    dot: 'bg-[#DC5555]',
    badgeBg: 'bg-[#FEF2F2]',
    badgeText: 'text-[#DC5555]',
    badgeBorder: 'border-[#FECACA]',
    cardBg: 'bg-[#FEF2F2]/40',
    cardBorder: 'border-[#FECACA] hover:border-[#DC5555]',
  },
  Inactive: {
    label: 'Inactive',
    accentBar: 'bg-[#94A3B8]',
    dot: 'bg-[#94A3B8]',
    badgeBg: 'bg-[#F1F5F7]',
    badgeText: 'text-[#64748B]',
    badgeBorder: 'border-[#CBD5E1]',
    cardBg: 'bg-[#FAFBFC]',
    cardBorder: 'border-[#E5EDF1] hover:border-[#94A3B8]',
  },
};

export function inferBedCategory(bed) {
  if (bed?.bedCategory) return bed.bedCategory;
  const w = String(bed?.ward || '').toLowerCase();
  if (w.includes('icu')) return 'ICU Bed';
  if (w.includes('emergency')) return 'Emergency Bed';
  if (w.includes('semi')) return 'Semi-Private Bed';
  if (w.includes('private')) return 'Private Bed';
  if (w.includes('pediatric')) return 'Pediatric Bed';
  return 'General Bed';
}

export function inferBedFloor(bed) {
  if (bed?.floor) return bed.floor;
  const w = String(bed?.ward || '').toLowerCase();
  if (w.includes('emergency')) return 'Ground Floor';
  if (w.includes('icu')) return 'Floor 3';
  if (w.includes('private')) return 'Floor 4';
  if (w.includes('semi')) return 'Floor 2 · West';
  return 'Floor 2 · East';
}

export function computeBedKpis(beds = []) {
  const total = beds.length;
  const occupied = beds.filter((b) => b.status === 'Occupied').length;
  const available = beds.filter((b) => b.status === 'Available').length;
  const reserved = beds.filter((b) => b.status === 'Reserved').length;
  const cleaning = beds.filter((b) => b.status === 'Cleaning').length;
  const maintenance = beds.filter((b) => b.status === 'Maintenance').length;
  const inactive = beds.filter((b) => b.status === 'Inactive').length;
  const operational = Math.max(0, total - inactive - maintenance);
  const occupancyRate = operational > 0 ? Math.round((occupied / operational) * 100) : 0;

  return {
    total,
    operational,
    occupied,
    available,
    reserved,
    cleaning,
    maintenance,
    inactive,
    occupancyRate,
  };
}

export function computeLengthOfStayDays(admissionDate, endDate = null) {
  if (!admissionDate) return 1;
  const start = dayjs(admissionDate).startOf('day');
  const end = endDate ? dayjs(endDate).startOf('day') : dayjs().startOf('day');
  if (!start.isValid() || !end.isValid()) return 1;
  return Math.max(1, end.diff(start, 'day') || 1);
}

export function calculateAdmissionBedCharges(admission, beds = []) {
  if (!admission) return { days: 1, dailyRate: 0, totalCharge: 0 };
  const bed = beds.find((b) => b.id === admission.bedId) ||
    beds.find((b) => b.bedNumber === admission.bedNumber);
  const dailyRate = Number(bed?.dailyRate) || (admission.ward === 'ICU' ? 7500 : admission.ward === 'Private Ward' ? 5200 : 1800);
  const days = computeLengthOfStayDays(
    admission.admissionDate,
    admission.actualDischargeDate || null
  );
  return {
    days,
    dailyRate,
    totalCharge: days * dailyRate,
    bedNumber: admission.bedNumber || bed?.bedNumber || 'Unassigned',
    ward: admission.ward || bed?.ward || 'General Ward',
  };
}

export function computeWardMetrics(wards = [], beds = []) {
  return wards.map((w) => {
    const wardBeds = beds.filter((b) => b.ward === w.name);
    const total = wardBeds.length;
    const occupied = wardBeds.filter((b) => b.status === 'Occupied').length;
    const available = wardBeds.filter((b) => b.status === 'Available').length;
    const reserved = wardBeds.filter((b) => b.status === 'Reserved').length;
    const cleaning = wardBeds.filter((b) => b.status === 'Cleaning').length;
    const maintenance = wardBeds.filter((b) => b.status === 'Maintenance').length;
    const inactive = wardBeds.filter((b) => b.status === 'Inactive').length;
    const operational = Math.max(0, total - inactive - maintenance);
    const occupancyPct = operational > 0 ? Math.round((occupied / operational) * 100) : 0;
    const configuredCapacity = Number(w.targetCapacity) || total;
    const potentialDailyRev = wardBeds
      .filter((b) => b.status === 'Occupied')
      .reduce((sum, b) => sum + (Number(b.dailyRate) || 0), 0);

    return {
      ...w,
      total,
      configuredCapacity,
      operational,
      occupied,
      available,
      reserved,
      cleaning,
      maintenance,
      inactive,
      occupancyPct,
      potentialDailyRev,
    };
  });
}

export function buildAdmissionDischargeSeries(admissions = [], daysCount = 7) {
  const days = Array.from({ length: daysCount }, (_, i) =>
    dayjs().subtract(daysCount - 1 - i, 'day')
  );
  const baselineAdm = [3, 4, 2, 5, 4, 3, 2];
  const baselineDis = [2, 3, 3, 2, 3, 2, 1];
  return days.map((dObj, idx) => {
    const iso = dObj.format('YYYY-MM-DD');
    const admCount = admissions.filter((a) => a.admissionDate === iso).length;
    const disCount = admissions.filter((a) => a.actualDischargeDate === iso).length;
    return {
      day: dObj.format('DD MMM'),
      admissions: admCount || baselineAdm[idx % baselineAdm.length],
      discharges: disCount || baselineDis[idx % baselineDis.length],
    };
  });
}
