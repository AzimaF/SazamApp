/**
 * Format angka ke format Rupiah
 * @param {number} amount
 * @returns {string}
 */
export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return 'Rp 0';
  const absAmount = Math.abs(amount);
  const formatted = absAmount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `Rp ${amount < 0 ? '-' : ''}${formatted}`;
};

/**
 * Format tanggal ke format Indonesia
 * @param {string|Date} date
 * @returns {string}
 */
export const formatDate = (date) => {
  const d = new Date(date);
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des',
  ];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
};

/**
 * Format tanggal ke format lengkap Indonesia
 * @param {string|Date} date
 * @returns {string}
 */
export const formatDateFull = (date) => {
  const d = new Date(date);
  const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];
  return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
};

/**
 * Format tanggal ke format relatif (hari ini, kemarin, dll)
 * @param {string|Date} date
 * @returns {string}
 */
export const formatRelativeDate = (date) => {
  const d = new Date(date);
  const now = new Date();
  const diff = Math.floor((now - d) / (1000 * 60 * 60 * 24));

  if (diff === 0) return 'Hari ini';
  if (diff === 1) return 'Kemarin';
  if (diff < 7) return `${diff} hari lalu`;
  return formatDate(date);
};

/**
 * Generate unique ID
 * @returns {string}
 */
export const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
};

/**
 * Mendapatkan bulan dan tahun dari tanggal
 * @param {string|Date} date
 * @returns {{ month: number, year: number, monthName: string }}
 */
export const getMonthYear = (date) => {
  const d = new Date(date);
  const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];
  return {
    month: d.getMonth(),
    year: d.getFullYear(),
    monthName: months[d.getMonth()],
  };
};

/**
 * Format angka singkat (1jt, 1rb, dll)
 * @param {number} num
 * @returns {string}
 */
export const formatShortNumber = (num) => {
  if (num >= 1000000000) return `${(num / 1000000000).toFixed(1)}M`;
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}jt`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}rb`;
  return num.toString();
};
