import dayjs from 'dayjs';

export function formatINR(amount, options = {}) {
  const num = Number(amount) || 0;
  const { showSign = false, decimals = 0 } = options;
  const absFormatted = `₹${Math.abs(num).toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
  if (num < 0) return `-${absFormatted}`;
  if (showSign && num > 0) return `+${absFormatted}`;
  return absFormatted;
}

export function formatCompactINR(amount) {
  const num = Number(amount) || 0;
  const sign = num < 0 ? '-' : '';
  const abs = Math.abs(num);
  if (abs >= 10000000) {
    return `${sign}₹${(abs / 10000000).toFixed(2)} Cr`;
  }
  if (abs >= 100000) {
    return `${sign}₹${(abs / 100000).toFixed(2)} L`;
  }
  if (abs >= 1000) {
    return `${sign}₹${(abs / 1000).toFixed(1)}k`;
  }
  return formatINR(num);
}

export function formatDate(dateStr, fmt = 'DD MMM YYYY') {
  if (!dateStr) return '—';
  const parsed = dayjs(dateStr);
  return parsed.isValid() ? parsed.format(fmt) : String(dateStr);
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  const parsed = dayjs(dateStr);
  return parsed.isValid() ? parsed.format('DD MMM YYYY · hh:mm A') : String(dateStr);
}

export function formatPercentDelta(current, previous) {
  const cur = Number(current) || 0;
  const prev = Number(previous) || 0;
  if (prev <= 0) {
    return null;
  }
  const pct = ((cur - prev) / prev) * 100;
  const rounded = Math.round(pct * 10) / 10;
  return {
    value: rounded,
    formatted: `${rounded >= 0 ? '+' : ''}${rounded}%`,
    direction: rounded > 0 ? 'up' : rounded < 0 ? 'down' : 'neutral',
  };
}

export function exportExcelCompatibleCSV(filename, columns, rows) {
  if (!rows || rows.length === 0) return;
  const escapeCell = (val) => {
    const str = val === null || val === undefined ? '' : String(val);
    return `"${str.replace(/"/g, '""')}"`;
  };
  const header = columns.map((c) => escapeCell(c.label)).join(',');
  const body = rows.map((row) =>
    columns
      .map((col) => {
        const val =
          typeof col.accessor === 'function' ? col.accessor(row) : row[col.accessor];
        return escapeCell(val);
      })
      .join(',')
  );
  const csv = '\uFEFF' + [header, ...body].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
