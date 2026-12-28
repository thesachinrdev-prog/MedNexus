import dayjs from 'dayjs';

export function formatINR(amount, includeDecimals = false) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: includeDecimals ? 2 : 0,
    maximumFractionDigits: includeDecimals ? 2 : 0,
  }).format(num);
}

export function formatNumberIN(value) {
  return new Intl.NumberFormat('en-IN').format(Number(value) || 0);
}

export function formatDate(dateStr, format = 'DD MMM YYYY') {
  if (!dateStr) return '—';
  const d = dayjs(dateStr);
  return d.isValid() ? d.format(format) : dateStr;
}

export function formatDateShort(dateStr) {
  return formatDate(dateStr, 'DD/MM/YYYY');
}

export function calculateAge(dob) {
  if (!dob) return '—';
  const birth = dayjs(dob);
  if (!birth.isValid()) return '—';
  return dayjs().diff(birth, 'year');
}

export function getInitials(name = '') {
  const cleaned = name.replace(/^Dr\.\s+/i, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MN';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function computeMedicineStockStatus(med) {
  const qty = Number(med.stockQuantity) || 0;
  const reorder = Number(med.reorderLevel) || 20;
  if (qty <= 0) return 'Out of Stock';
  const daysToExpiry = dayjs(med.expiryDate).diff(dayjs(), 'day');
  if (daysToExpiry <= 0) return 'Expired';
  if (daysToExpiry <= 45) return 'Expiring Soon';
  if (qty <= reorder) return 'Low Stock';
  return 'In Stock';
}

export function calculateInvoiceTotals(items = [], taxPercent = 5, discount = 0) {
  const subtotal = items.reduce((sum, item) => {
    const qty = Number(item.quantity) || 0;
    const price = Number(item.unitPrice) || 0;
    return sum + qty * price;
  }, 0);
  const taxAmount = Math.round((subtotal * (Number(taxPercent) || 0)) / 100);
  const discountVal = Math.max(0, Number(discount) || 0);
  const totalAmount = Math.max(0, subtotal + taxAmount - discountVal);
  return { subtotal, taxAmount, discountVal, totalAmount };
}

export function generateNextId(prefix, existingItems = [], startNumber = 1001) {
  const numbers = existingItems
    .map((item) => {
      const match = String(item.id || '').match(/(\d+)$/);
      return match ? parseInt(match[1], 10) : 0;
    })
    .filter((n) => !Number.isNaN(n));
  const maxNum = numbers.length > 0 ? Math.max(...numbers) : startNumber - 1;
  return `${prefix}-${maxNum + 1}`;
}

