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
  'https://docs.google.com/spreadsheets/d/15nGByQcALX60NcoNnmKujE1Z0AdiG3Znqim87jq9wdk/edit?usp=sharing';

export const DEFAULT_SPREADSHEET_WEBHOOK =
  'https://script.google.com/macros/s/AKfycbyEp3K-5WO7tDlzzQfKZ7mNUgbaL8L5gAdf7e1Y1If53fI2mQM1sIuF5DkUBhEVW_gkqg/exec';
