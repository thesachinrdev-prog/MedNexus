import dayjs from 'dayjs';

export const DATE_RANGE_PRESETS = [
  { id: 'all', label: 'All Records' },
  { id: 'today', label: 'Today' },
  { id: 'yesterday', label: 'Yesterday' },
  { id: '7d', label: 'Last 7 days' },
  { id: '30d', label: 'Last 30 days' },
  { id: 'this-month', label: 'This Month' },
  { id: 'last-month', label: 'Last Month' },
  { id: 'this-quarter', label: 'This Quarter' },
  { id: 'this-year', label: 'This Year' },
  { id: 'custom', label: 'Custom Range' },
];

export const COMPARISON_MODES = [
  { id: 'none', label: 'No Comparison' },
  { id: 'prev-period', label: 'Previous Period' },
  { id: 'prev-month', label: 'Previous Month' },
  { id: 'prev-quarter', label: 'Previous Quarter' },
  { id: 'prev-year', label: 'Previous Year' },
];

export function resolveDateRange({
  preset = 'all',
  customStart = '',
  customEnd = '',
  compareMode = 'prev-period',
}) {
  const now = dayjs();
  let start = null;
  let end = null;
  let label = 'All Recorded History';

  switch (preset) {
    case 'today':
      start = now.startOf('day');
      end = now.endOf('day');
      label = `Today (${now.format('DD MMM YYYY')})`;
      break;
    case 'yesterday': {
      const y = now.subtract(1, 'day');
      start = y.startOf('day');
      end = y.endOf('day');
      label = `Yesterday (${y.format('DD MMM YYYY')})`;
      break;
    }
    case '7d':
      start = now.subtract(6, 'day').startOf('day');
      end = now.endOf('day');
      label = `${start.format('DD MMM')} – ${end.format('DD MMM YYYY')}`;
      break;
    case '30d':
      start = now.subtract(29, 'day').startOf('day');
      end = now.endOf('day');
      label = `${start.format('DD MMM')} – ${end.format('DD MMM YYYY')}`;
      break;
    case 'this-month':
      start = now.startOf('month');
      end = now.endOf('day');
      label = now.format('MMMM YYYY');
      break;
    case 'last-month': {
      const lm = now.subtract(1, 'month');
      start = lm.startOf('month');
      end = lm.endOf('month');
      label = lm.format('MMMM YYYY');
      break;
    }
    case 'this-quarter': {
      const qMonth = Math.floor(now.month() / 3) * 3;
      start = now.month(qMonth).startOf('month');
      end = now.endOf('day');
      label = `Q${Math.floor(now.month() / 3) + 1} ${now.year()}`;
      break;
    }
    case 'this-year':
      start = now.startOf('year');
      end = now.endOf('day');
      label = `FY ${now.year()}`;
      break;
    case 'custom':
      start = customStart ? dayjs(customStart).startOf('day') : null;
      end = customEnd ? dayjs(customEnd).endOf('day') : null;
      label =
        start && end
          ? `${start.format('DD MMM YYYY')} – ${end.format('DD MMM YYYY')}`
          : start
          ? `From ${start.format('DD MMM YYYY')}`
          : end
          ? `Until ${end.format('DD MMM YYYY')}`
          : 'Custom Date Range';
      break;
    case 'all':
    default:
      start = null;
      end = null;
      label = 'All Recorded Periods';
      break;
  }

  let prevStart = null;
  let prevEnd = null;
  let prevLabel = 'Prior Period';

  if (compareMode !== 'none') {
    const refStart = start || now.subtract(29, 'day').startOf('day');
    const refEnd = end || now.endOf('day');
    const spanDays = Math.max(1, refEnd.diff(refStart, 'day') + 1);

    if (compareMode === 'prev-period') {
      if (start && end) {
        prevEnd = start.subtract(1, 'day').endOf('day');
        prevStart = prevEnd.subtract(spanDays - 1, 'day').startOf('day');
        prevLabel = `${prevStart.format('DD MMM')} – ${prevEnd.format('DD MMM')}`;
      } else {
        // When showing all records, compare current 30-day window vs prior 30 days safely
        prevEnd = now.subtract(30, 'day').endOf('day');
        prevStart = now.subtract(59, 'day').startOf('day');
        prevLabel = 'Prior 30d window';
      }
    } else if (compareMode === 'prev-month') {
      prevStart = refStart.subtract(1, 'month');
      prevEnd = refEnd.subtract(1, 'month');
      prevLabel = prevStart.format('MMM YYYY');
    } else if (compareMode === 'prev-quarter') {
      prevStart = refStart.subtract(3, 'month');
      prevEnd = refEnd.subtract(3, 'month');
      prevLabel = `Prev Quarter (${prevStart.format('MMM')})`;
    } else if (compareMode === 'prev-year') {
      prevStart = refStart.subtract(1, 'year');
      prevEnd = refEnd.subtract(1, 'year');
      prevLabel = String(prevStart.year());
    }
  }

  return {
    startDate: start ? start.format('YYYY-MM-DD') : '',
    endDate: end ? end.format('YYYY-MM-DD') : '',
    label,
    prevStartDate: prevStart ? prevStart.format('YYYY-MM-DD') : '',
    prevEndDate: prevEnd ? prevEnd.format('YYYY-MM-DD') : '',
    prevLabel,
  };
}

export function isDateInWindow(dateStr, startIso, endIso) {
  if (!startIso && !endIso) return true;
  if (!dateStr) return false;
  const iso = String(dateStr).slice(0, 10);
  if (startIso && iso < startIso) return false;
  if (endIso && iso > endIso) return false;
  return true;
}

export function computeSafeComparison(currentVal, previousVal, prevLabel = 'vs prior') {
  const cur = Number(currentVal) || 0;
  const prev = Number(previousVal) || 0;
  if (prev <= 0) {
    return {
      available: false,
      percent: null,
      text: 'No prior data',
      type: 'neutral',
      comparisonLabel: prevLabel,
    };
  }
  const pct = Math.round(((cur - prev) / prev) * 1000) / 10;
  const sign = pct > 0 ? '+' : '';
  return {
    available: true,
    percent: pct,
    text: `${sign}${pct}%`,
    type: pct > 0 ? 'up' : pct < 0 ? 'down' : 'neutral',
    comparisonLabel: prevLabel,
  };
}
