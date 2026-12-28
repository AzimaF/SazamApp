import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { saveData, loadData } from '../utils/storage';
import { STORAGE_KEYS, CATEGORIES } from '../utils/constants';
import { generateId } from '../utils/formatters';

const DataContext = createContext();

export const DataProvider = ({ children }) => {
  const [transactions, setTransactions] = useState([]);
  const [savings, setSavings] = useState([]);
  const [debts, setDebts] = useState([]);
  const [receivables, setReceivables] = useState([]);
  const [investments, setInvestments] = useState([]);
  const [profileImage, setProfileImage] = useState(null);
  const [userName, setUserName] = useState('User');
  const [spreadsheetUrl, setSpreadsheetUrl] = useState('');
  const [spreadsheetWebhook, setSpreadsheetWebhook] = useState('');
  const [hideAmounts, setHideAmounts] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  const toggleHideAmounts = useCallback(() => {
    setHideAmounts((prev) => !prev);
  }, []);

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setIsLoading(true);
    try {
      const [txns, savs, dbts, rcvs, invs, pImg, uName, sheetUrl, sheetHook] = await Promise.all([
        loadData(STORAGE_KEYS.TRANSACTIONS, []),
        loadData(STORAGE_KEYS.SAVINGS, []),
        loadData(STORAGE_KEYS.DEBTS, []),
        loadData(STORAGE_KEYS.RECEIVABLES, []),
        loadData(STORAGE_KEYS.INVESTMENTS, []),
        loadData(STORAGE_KEYS.PROFILE_IMAGE, null),
        loadData(STORAGE_KEYS.USER_NAME, 'User'),
        loadData(STORAGE_KEYS.SPREADSHEET_URL, ''),
        loadData(STORAGE_KEYS.SPREADSHEET_WEBHOOK, ''),
      ]);
      setTransactions(txns);
      setSavings(savs);
      setDebts(dbts);
      setReceivables(rcvs);
      setInvestments(invs);
      setProfileImage(pImg);
      setUserName(uName);
      setSpreadsheetUrl(sheetUrl);
      setSpreadsheetWebhook(sheetHook);
    } catch (error) {
      console.error('Error loading data:', error);
    }
    setIsLoading(false);
  };

  // === TRANSACTIONS (Pemasukan & Pengeluaran) ===
  const addTransaction = useCallback(async (type, data) => {
    const newTransaction = {
      id: generateId(),
      type, // 'income' or 'expense'
      nominal: parseFloat(data.nominal),
      description: data.description || data.keterangan || '',
      day: data.day || '',
      date: data.date || new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    const updated = [newTransaction, ...transactions];
    setTransactions(updated);
    await saveData(STORAGE_KEYS.TRANSACTIONS, updated);
    return newTransaction;
  }, [transactions]);

  const updateTransaction = useCallback(async (id, data) => {
    const updated = transactions.map((t) =>
      t.id === id
        ? {
            ...t,
            nominal: parseFloat(data.nominal),
            description: data.description !== undefined ? data.description : t.description,
            date: data.date !== undefined ? data.date : t.date,
            day: data.day !== undefined ? data.day : t.day,
          }
        : t
    );
    setTransactions(updated);
    await saveData(STORAGE_KEYS.TRANSACTIONS, updated);
  }, [transactions]);

  const deleteTransaction = useCallback(async (id) => {
    const updated = transactions.filter((t) => t.id !== id);
    setTransactions(updated);
    await saveData(STORAGE_KEYS.TRANSACTIONS, updated);
  }, [transactions]);

  // === SAVINGS (Tabungan) ===
  const addSaving = useCallback(async (data) => {
    const newItem = {
      id: generateId(),
      nominal: parseFloat(data.nominal),
      description: data.description || '',
      date: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    const updated = [newItem, ...savings];
    setSavings(updated);
    await saveData(STORAGE_KEYS.SAVINGS, updated);
    return newItem;
  }, [savings]);

  const updateSaving = useCallback(async (id, data) => {
    const updated = savings.map((s) =>
      s.id === id
        ? {
            ...s,
            nominal: parseFloat(data.nominal),
            description: data.description !== undefined ? data.description : s.description,
          }
        : s
    );
    setSavings(updated);
    await saveData(STORAGE_KEYS.SAVINGS, updated);
  }, [savings]);

  const deleteSaving = useCallback(async (id) => {
    const updated = savings.filter((s) => s.id !== id);
    setSavings(updated);
    await saveData(STORAGE_KEYS.SAVINGS, updated);
  }, [savings]);

  // === DEBTS (Hutang) ===
  const addDebt = useCallback(async (data) => {
    const newItem = {
      id: generateId(),
      nominal: parseFloat(data.nominal),
      person: data.person || '',
      day: data.day || '',
      date: data.date || new Date().toISOString(),
      createdAt: new Date().toISOString(),
      isPaid: false,
    };
    const updated = [newItem, ...debts];
    setDebts(updated);
    await saveData(STORAGE_KEYS.DEBTS, updated);
    return newItem;
  }, [debts]);

  const updateDebt = useCallback(async (id, data) => {
    const updated = debts.map((d) =>
      d.id === id
        ? {
            ...d,
            nominal: parseFloat(data.nominal),
            person: data.person !== undefined ? data.person : d.person,
            date: data.date !== undefined ? data.date : d.date,
            day: data.day !== undefined ? data.day : d.day,
          }
        : d
    );
    setDebts(updated);
    await saveData(STORAGE_KEYS.DEBTS, updated);
  }, [debts]);

  const deleteDebt = useCallback(async (id) => {
    const updated = debts.filter((d) => d.id !== id);
    setDebts(updated);
    await saveData(STORAGE_KEYS.DEBTS, updated);
  }, [debts]);

  const toggleDebtPaid = useCallback(async (id) => {
    const updated = debts.map((d) =>
      d.id === id ? { ...d, isPaid: !d.isPaid } : d
    );
    setDebts(updated);
    await saveData(STORAGE_KEYS.DEBTS, updated);
  }, [debts]);

  // === RECEIVABLES (Piutang) ===
  const addReceivable = useCallback(async (data) => {
    const newItem = {
      id: generateId(),
      nominal: parseFloat(data.nominal),
      person: data.person || '',
      day: data.day || '',
      date: data.date || new Date().toISOString(),
      createdAt: new Date().toISOString(),
      isPaid: false,
    };
    const updated = [newItem, ...receivables];
    setReceivables(updated);
    await saveData(STORAGE_KEYS.RECEIVABLES, updated);
    return newItem;
  }, [receivables]);

  const updateReceivable = useCallback(async (id, data) => {
    const updated = receivables.map((r) =>
      r.id === id
        ? {
            ...r,
            nominal: parseFloat(data.nominal),
            person: data.person !== undefined ? data.person : r.person,
            date: data.date !== undefined ? data.date : r.date,
            day: data.day !== undefined ? data.day : r.day,
          }
        : r
    );
    setReceivables(updated);
    await saveData(STORAGE_KEYS.RECEIVABLES, updated);
  }, [receivables]);

  const deleteReceivable = useCallback(async (id) => {
    const updated = receivables.filter((r) => r.id !== id);
    setReceivables(updated);
    await saveData(STORAGE_KEYS.RECEIVABLES, updated);
  }, [receivables]);

  const toggleReceivablePaid = useCallback(async (id) => {
    const updated = receivables.map((r) =>
      r.id === id ? { ...r, isPaid: !r.isPaid } : r
    );
    setReceivables(updated);
    await saveData(STORAGE_KEYS.RECEIVABLES, updated);
  }, [receivables]);

  // === INVESTMENTS (Investasi) ===
  const addInvestment = useCallback(async (data) => {
    const newItem = {
      id: generateId(),
      nominal: parseFloat(data.nominal),
      description: data.description || '',
      date: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    const updated = [newItem, ...investments];
    setInvestments(updated);
    await saveData(STORAGE_KEYS.INVESTMENTS, updated);
    return newItem;
  }, [investments]);

  const updateInvestment = useCallback(async (id, data) => {
    const updated = investments.map((i) =>
      i.id === id
        ? {
            ...i,
            nominal: parseFloat(data.nominal),
            description: data.description !== undefined ? data.description : i.description,
          }
        : i
    );
    setInvestments(updated);
    await saveData(STORAGE_KEYS.INVESTMENTS, updated);
  }, [investments]);

  const deleteInvestment = useCallback(async (id) => {
    const updated = investments.filter((i) => i.id !== id);
    setInvestments(updated);
    await saveData(STORAGE_KEYS.INVESTMENTS, updated);
  }, [investments]);

  // === PROFILE ===
  const updateProfileImage = useCallback(async (uri) => {
    setProfileImage(uri);
    await saveData(STORAGE_KEYS.PROFILE_IMAGE, uri);
  }, []);

  const updateUserName = useCallback(async (name) => {
    setUserName(name);
    await saveData(STORAGE_KEYS.USER_NAME, name);
  }, []);

  const updateSpreadsheetConfig = useCallback(async (url, webhook) => {
    const cleanUrl = (url || '').trim();
    const cleanHook = (webhook || '').trim();
    setSpreadsheetUrl(cleanUrl);
    setSpreadsheetWebhook(cleanHook);
    await Promise.all([
      saveData(STORAGE_KEYS.SPREADSHEET_URL, cleanUrl),
      saveData(STORAGE_KEYS.SPREADSHEET_WEBHOOK, cleanHook),
    ]);
  }, []);

  // === COMPUTED VALUES ===
  const totalIncome = transactions
    .filter((t) => t.type === CATEGORIES.INCOME)
    .reduce((sum, t) => sum + t.nominal, 0);

  const totalExpense = transactions
    .filter((t) => t.type === CATEGORIES.EXPENSE)
    .reduce((sum, t) => sum + t.nominal, 0);

  const balance = totalIncome - totalExpense;

  const totalSavings = savings.reduce((sum, s) => sum + s.nominal, 0);
  const totalDebts = debts.filter(d => !d.isPaid).reduce((sum, d) => sum + d.nominal, 0);
  const totalReceivables = receivables.filter(r => !r.isPaid).reduce((sum, r) => sum + r.nominal, 0);
  const totalInvestments = investments.reduce((sum, i) => sum + i.nominal, 0);

  const value = {
    // Data
    transactions,
    savings,
    debts,
    receivables,
    investments,
    profileImage,
    userName,
    spreadsheetUrl,
    spreadsheetWebhook,
    hideAmounts,
    toggleHideAmounts,
    isLoading,

    // Transaction actions
    addTransaction,
    updateTransaction,
    deleteTransaction,

    // Savings actions
    addSaving,
    updateSaving,
    deleteSaving,

    // Debt actions
    addDebt,
    updateDebt,
    deleteDebt,
    toggleDebtPaid,

    // Receivable actions
    addReceivable,
    updateReceivable,
    deleteReceivable,
    toggleReceivablePaid,

    // Investment actions
    addInvestment,
    updateInvestment,
    deleteInvestment,

    // Profile actions
    updateProfileImage,
    updateUserName,
    updateSpreadsheetConfig,

    // Computed
    totalIncome,
    totalExpense,
    balance,
    totalSavings,
    totalDebts,
    totalReceivables,
    totalInvestments,

    // Refresh
    refreshData: loadAllData,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
