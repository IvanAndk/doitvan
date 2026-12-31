const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

const integerFormatter = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 0,
});

const roiFormatter = new Intl.NumberFormat('id-ID', {
  style: 'percent',
  maximumFractionDigits: 1,
  signDisplay: 'always',
});

export function formatRupiah(amount) {
  return rupiahFormatter.format(amount);
}

export function formatSignedRupiah(amount, type) {
  const formatted = rupiahFormatter.format(Math.abs(amount));
  if (type === 'income') return `+${formatted}`;
  if (type === 'expense') return `−${formatted}`;
  return formatted;
}

export function formatROI(ratio) {
  if (!Number.isFinite(ratio)) return '0%';
  return roiFormatter.format(ratio);
}

export function parseRupiahInput(str) {
  const digits = String(str || '').replace(/\D/g, '');
  return digits ? Number(digits) : 0;
}

export function formatInputDigits(str) {
  const digits = String(str || '').replace(/\D/g, '');
  if (!digits) return '';
  return integerFormatter.format(Number(digits));
}

export function toISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseISODate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function formatDate(iso, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  return parseISODate(iso).toLocaleDateString('id-ID', options);
}

export function formatDateHeading(iso) {
  const today = toISODate(new Date());
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = toISODate(yesterdayDate);

  if (iso === today) return `Hari ini, ${formatDate(iso, { day: 'numeric', month: 'short' })}`;
  if (iso === yesterday) return `Kemarin, ${formatDate(iso, { day: 'numeric', month: 'short' })}`;
  return formatDate(iso, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

export function greeting(date = new Date()) {
  const hour = date.getHours();
  if (hour >= 4 && hour < 10) return 'Selamat Pagi';
  if (hour >= 10 && hour < 15) return 'Selamat Siang';
  if (hour >= 15 && hour < 18) return 'Selamat Sore';
  return 'Selamat Malam';
}

export const MASKED_AMOUNT = 'Rp ••••••';
