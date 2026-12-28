export const CATEGORIES = {
  INCOME: 'income',
  EXPENSE: 'expense',
  SAVINGS: 'savings',
  DEBT: 'debt',
  RECEIVABLE: 'receivable',
  INVESTMENT: 'investment',
};

export const CATEGORY_LABELS = {
  [CATEGORIES.INCOME]: 'Pemasukan',
  [CATEGORIES.EXPENSE]: 'Pengeluaran',
  [CATEGORIES.SAVINGS]: 'Tabungan',
  [CATEGORIES.DEBT]: 'Hutang',
  [CATEGORIES.RECEIVABLE]: 'Piutang',
  [CATEGORIES.INVESTMENT]: 'Investasi',
};

export const CATEGORY_ICONS = {
  [CATEGORIES.INCOME]: 'trending-up',
  [CATEGORIES.EXPENSE]: 'trending-down',
  [CATEGORIES.SAVINGS]: 'wallet',
  [CATEGORIES.DEBT]: 'alert-circle',
  [CATEGORIES.RECEIVABLE]: 'people',
  [CATEGORIES.INVESTMENT]: 'bar-chart',
};

export const STORAGE_KEYS = {
  TRANSACTIONS: '@sazam_transactions',
  SAVINGS: '@sazam_savings',
  DEBTS: '@sazam_debts',
  RECEIVABLES: '@sazam_receivables',
  INVESTMENTS: '@sazam_investments',
  THEME: '@sazam_theme',
  PROFILE_IMAGE: '@sazam_profile_image',
  USER_NAME: '@sazam_user_name',
  SPREADSHEET_URL: '@sazam_spreadsheet_url',
  SPREADSHEET_WEBHOOK: '@sazam_spreadsheet_webhook',
};

export const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export const APP_VERSION = '1.0.0';

export const DEFAULT_SPREADSHEET_URL =
  'https://docs.google.com/spreadsheets/d/1_Aq86wyY_9oEHDUrwpBxlzTb5iZzfCDowS1yeuWG3zQ/edit?usp=sharing';

export const DEFAULT_SPREADSHEET_WEBHOOK =
  'https://script.google.com/a/macros/student.umj.ac.id/s/AKfycbzYWdxQTPfUzFUfsKgi2YXbrq0hsabCxG-0dtkTIEwVLisU8v7SnGPGPFaXB9qaA9eaeQ/exec';
