import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, Linking, StatusBar, ActivityIndicator, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import { useTheme } from '../context/ThemeContext';
import { useData } from '../context/DataContext';
import { formatCurrency, formatDateFull, formatDate } from '../utils/formatters';
import { loadData, saveData } from '../utils/storage';
import {
  CATEGORIES,
  DEFAULT_SPREADSHEET_URL,
  DEFAULT_SPREADSHEET_WEBHOOK,
} from '../utils/constants';

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

const MiniCalendar = ({ selectedDate, onSelect, theme }) => {
  const [viewYear, setViewYear] = useState(selectedDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(selectedDate.getMonth());

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < firstDayOfMonth; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const changeMonth = (delta) => {
    let m = viewMonth + delta;
    let y = viewYear;
    if (m > 11) { m = 0; y++; }
    if (m < 0) { m = 11; y--; }
    setViewMonth(m);
    setViewYear(y);
  };

  const isSameDay = (day) =>
    day &&
    selectedDate.getDate() === day &&
    selectedDate.getMonth() === viewMonth &&
    selectedDate.getFullYear() === viewYear;

  return (
    <View style={[styles.calendarBox, { backgroundColor: theme.background, borderColor: theme.border }]}>
      <View style={styles.calendarHeader}>
        <TouchableOpacity onPress={() => changeMonth(-1)} style={styles.calNavBtn}>
          <Ionicons name="chevron-back" size={18} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.calMonthTitle, { color: theme.text }]}>
          {MONTH_NAMES[viewMonth]} {viewYear}
        </Text>
        <TouchableOpacity onPress={() => changeMonth(1)} style={styles.calNavBtn}>
          <Ionicons name="chevron-forward" size={18} color={theme.text} />
        </TouchableOpacity>
      </View>
      <View style={styles.weekdayRow}>
        {WEEKDAYS.map((w) => (
          <Text key={w} style={[styles.weekdayLabel, { color: theme.textSecondary }]}>{w}</Text>
        ))}
      </View>
      <View style={styles.daysGrid}>
        {cells.map((day, idx) => {
          const active = isSameDay(day);
          return (
            <TouchableOpacity
              key={idx}
              disabled={!day}
              style={[
                styles.dayCell,
                active && { backgroundColor: theme.primary, borderRadius: 10 },
              ]}
              onPress={() => onSelect(new Date(viewYear, viewMonth, day, 12, 0, 0))}
            >
              <Text
                style={[
                  styles.dayCellText,
                  { color: active ? '#FFFFFF' : theme.text },
                  !day && { opacity: 0 },
                ]}
              >
                {day || ''}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const toYMD = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const ReportScreen = ({ navigation }) => {
  const { theme } = useTheme();
  const {
    transactions,
    savings,
    debts,
    receivables,
    investments,
    hideAmounts,
    toggleHideAmounts,
    spreadsheetUrl,
    spreadsheetWebhook,
    updateSpreadsheetConfig,
  } = useData();

  const now = new Date();
  const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);

  const [activeTab, setActiveTab] = useState('laba_rugi');
  const [useAllDates, setUseAllDates] = useState(false);
  const [startDate, setStartDate] = useState(firstOfMonth);
  const [endDate, setEndDate] = useState(now);
  const [pickingField, setPickingField] = useState(null); // 'start' | 'end' | null

  const initialSheetUrl =
    spreadsheetUrl && !spreadsheetUrl.includes('1_Aq86wyY_9oEHDUrwpBxlzTb5iZzfCDowS1yeuWG3zQ')
      ? spreadsheetUrl
      : DEFAULT_SPREADSHEET_URL;
  const initialWebhook =
    spreadsheetWebhook && !spreadsheetWebhook.includes('student.umj.ac.id')
      ? spreadsheetWebhook
      : DEFAULT_SPREADSHEET_WEBHOOK;

  const [showSheetSettings, setShowSheetSettings] = useState(false);
  const [urlInput, setUrlInput] = useState(initialSheetUrl);
  const [webhookInput, setWebhookInput] = useState(initialWebhook);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const fmt = (val) => (hideAmounts ? 'Rp ••••••' : formatCurrency(val));

  // Filter helper by date range
  const inRange = (isoDate) => {
    if (useAllDates) return true;
    const d = new Date(isoDate);
    if (isNaN(d.getTime())) return true;
    const start = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 0, 0, 0);
    const end = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 23, 59, 59, 999);
    return d >= start && d <= end;
  };

  const filteredTransactions = useMemo(
    () => transactions.filter((t) => inRange(t.date)),
    [transactions, useAllDates, startDate, endDate]
  );
  const filteredSavings = useMemo(
    () => savings.filter((s) => inRange(s.date)),
    [savings, useAllDates, startDate, endDate]
  );
  const filteredDebts = useMemo(
    () => debts.filter((d) => inRange(d.date)),
    [debts, useAllDates, startDate, endDate]
  );
  const filteredReceivables = useMemo(
    () => receivables.filter((r) => inRange(r.date)),
    [receivables, useAllDates, startDate, endDate]
  );
  const filteredInvestments = useMemo(
    () => investments.filter((i) => inRange(i.date)),
    [investments, useAllDates, startDate, endDate]
  );

  // Totals for selected range
  const cashInTransactions = useMemo(
    () => filteredTransactions.filter((t) => t.type === CATEGORIES.INCOME),
    [filteredTransactions]
  );
  const cashOutTransactions = useMemo(
    () => filteredTransactions.filter((t) => t.type === CATEGORIES.EXPENSE),
    [filteredTransactions]
  );

  const totalIncome = cashInTransactions.reduce((sum, t) => sum + t.nominal, 0);
  const totalExpense = cashOutTransactions.reduce((sum, t) => sum + t.nominal, 0);
  const netProfit = totalIncome - totalExpense;
  const profitMargin = totalIncome > 0 ? ((netProfit / totalIncome) * 100).toFixed(1) : '0.0';
  const netCashFlow = netProfit;

  const totalSavings = filteredSavings.reduce((sum, s) => sum + s.nominal, 0);
  const totalDebts = filteredDebts.filter((d) => !d.isPaid).reduce((sum, d) => sum + d.nominal, 0);
  const totalReceivables = filteredReceivables.filter((r) => !r.isPaid).reduce((sum, r) => sum + r.nominal, 0);
  const totalInvestments = filteredInvestments.reduce((sum, i) => sum + i.nominal, 0);

  const kasSaldo = Math.max(netProfit, 0);
  const totalAssets = kasSaldo + totalSavings + totalInvestments + totalReceivables;
  const totalLiabilities = totalDebts;
  const netEquity = totalAssets - totalLiabilities;

  const periodLabel = useAllDates
    ? 'Semua Waktu'
    : `${formatDate(startDate)} - ${formatDate(endDate)}`;

  const activeSheetUrl = (urlInput || initialSheetUrl).trim();
  const activeWebhook = (webhookInput || initialWebhook).trim();

  const buildPayload = () => {
    const timeTag = `${String(new Date().getHours()).padStart(2, '0')}${String(new Date().getMinutes()).padStart(2, '0')}`;
    const sheetName = useAllDates
      ? `Laporan_Semua_${toYMD(new Date())}_${timeTag}`
      : `Laporan_${toYMD(startDate)}_sd_${toYMD(endDate)}`;

    return {
      createNewTab: true,
      sheetName,
      periode: {
        label: periodLabel,
        dari: useAllDates ? 'Semua' : toYMD(startDate),
        sampai: useAllDates ? 'Semua' : toYMD(endDate),
      },
      tanggal: new Date().toISOString(),
      labaRugi: {
        pemasukan: totalIncome,
        pengeluaran: totalExpense,
        labaBersih: netProfit,
        marginPersen: profitMargin,
      },
      arusKas: {
        kasMasuk: totalIncome,
        kasKeluar: totalExpense,
        arusKasBersih: netCashFlow,
        jumlahTransaksi: filteredTransactions.length,
      },
      neraca: {
        kasSaldo,
        tabungan: totalSavings,
        investasi: totalInvestments,
        piutang: totalReceivables,
        totalAset: totalAssets,
        hutang: totalLiabilities,
        ekuitasBersih: netEquity,
      },
      detail: {
        transactions: filteredTransactions,
        savings: filteredSavings,
        debts: filteredDebts,
        receivables: filteredReceivables,
        investments: filteredInvestments,
      },
    };
  };

  const syncWithWebhook = async (webhookTarget) => {
    if (!webhookTarget) {
      Alert.alert('URL Belum Diisi', 'Masukkan URL Google Apps Script Web App terlebih dahulu.');
      return;
    }
    setIsSyncing(true);
    try {
      const payload = buildPayload();
      const response = await fetch(webhookTarget, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        redirect: 'follow',
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        Alert.alert(
          'Berhasil',
          `Laporan periode (${periodLabel}) berhasil dikirim ke tab baru "${payload.sheetName}" di Google Spreadsheet!`
        );
      } else if (response.status === 401 || response.status === 403) {
        Alert.alert(
          'Akses Ditolak (401)',
          'Google Apps Script menolak akses tanpa login.\n\nSolusi:\n1. Di Apps Script → Terapkan → Kelola deployment → Edit → ubah "Yang memiliki akses" menjadi "Siapa saja (Anyone)".\n2. Jika akun kampus (@student.umj.ac.id) memblokir akses publik, gunakan akun Gmail pribadi (@gmail.com) untuk membuat Spreadsheet & Apps Script, lalu tempel link barunya di menu "Atur Link".'
        );
      } else {
        Alert.alert('Gagal Sinkronisasi', `Server merespons dengan status ${response.status}.`);
      }
    } catch (error) {
      Alert.alert(
        'Sedang Offline',
        'Tidak ada koneksi internet. Data tetap aman tersimpan offline di HP, silakan aktifkan internet untuk sinkronisasi ke Google Spreadsheet.'
      );
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSaveAndSync = async () => {
    await updateSpreadsheetConfig(urlInput, webhookInput);
    setShowSheetSettings(false);
    await syncWithWebhook((webhookInput || '').trim());
  };

  const handleOpenSpreadsheet = async () => {
    if (!activeSheetUrl) {
      Alert.alert('Link Belum Diisi', 'Masukkan link Google Spreadsheet terlebih dahulu.');
      return;
    }
    try {
      await Linking.openURL(activeSheetUrl);
    } catch (err) {
      Alert.alert(
        'Butuh Koneksi Internet',
        'Tidak dapat membuka Google Spreadsheet. Pastikan perangkat terhubung ke internet.'
      );
    }
  };

  // === EKSPOR PDF ===
  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      const txRows = filteredTransactions
        .map(
          (t) => `
          <tr>
            <td>${formatDate(t.date)}</td>
            <td>${t.type === CATEGORIES.INCOME ? 'Pemasukan' : 'Pengeluaran'}</td>
            <td>${(t.description || '-').replace(/</g, '&lt;')}</td>
            <td style="text-align:right; color:${t.type === CATEGORIES.INCOME ? '#00B894' : '#E17055'}">
              ${t.type === CATEGORIES.INCOME ? '+' : '-'}${formatCurrency(t.nominal)}
            </td>
          </tr>`
        )
        .join('');

      const html = `
        <html>
          <head>
            <meta charset="utf-8" />
            <style>
              body { font-family: Helvetica, Arial, sans-serif; padding: 24px; color: #2D3436; }
              h1 { color: #6C5CE7; margin-bottom: 4px; }
              .subtitle { color: #636E72; font-size: 13px; margin-bottom: 18px; }
              h2 { font-size: 16px; border-bottom: 2px solid #6C5CE7; padding-bottom: 4px; margin-top: 22px; }
              table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 13px; }
              th, td { border: 1px solid #DFE6E9; padding: 8px 10px; text-align: left; }
              th { background-color: #F5F6FA; }
              .total { font-weight: bold; background-color: #F8F9FA; }
            </style>
          </head>
          <body>
            <h1>SazamApp — Laporan Keuangan</h1>
            <div class="subtitle">Periode: <b>${periodLabel}</b> • Dicetak: ${formatDateFull(new Date())}</div>

            <h2>1. Laporan Laba Rugi</h2>
            <table>
              <tr><td>Total Pendapatan (Pemasukan)</td><td style="text-align:right">${formatCurrency(totalIncome)}</td></tr>
              <tr><td>Total Beban (Pengeluaran)</td><td style="text-align:right">- ${formatCurrency(totalExpense)}</td></tr>
              <tr class="total"><td>${netProfit >= 0 ? 'Laba Bersih' : 'Rugi Bersih'} (Margin ${profitMargin}%)</td><td style="text-align:right">${formatCurrency(netProfit)}</td></tr>
            </table>

            <h2>2. Laporan Arus Kas</h2>
            <table>
              <tr><td>Arus Kas Masuk (${cashInTransactions.length} transaksi)</td><td style="text-align:right">+ ${formatCurrency(totalIncome)}</td></tr>
              <tr><td>Arus Kas Keluar (${cashOutTransactions.length} transaksi)</td><td style="text-align:right">- ${formatCurrency(totalExpense)}</td></tr>
              <tr class="total"><td>Arus Kas Bersih</td><td style="text-align:right">${formatCurrency(netCashFlow)}</td></tr>
            </table>

            <h2>3. Laporan Neraca</h2>
            <table>
              <tr><td>Kas / Saldo Transaksi</td><td style="text-align:right">${formatCurrency(kasSaldo)}</td></tr>
              <tr><td>Tabungan</td><td style="text-align:right">${formatCurrency(totalSavings)}</td></tr>
              <tr><td>Investasi</td><td style="text-align:right">${formatCurrency(totalInvestments)}</td></tr>
              <tr><td>Piutang (Belum Lunas)</td><td style="text-align:right">${formatCurrency(totalReceivables)}</td></tr>
              <tr class="total"><td>Total Aset</td><td style="text-align:right">${formatCurrency(totalAssets)}</td></tr>
              <tr><td>Kewajiban: Hutang (Belum Lunas)</td><td style="text-align:right">${formatCurrency(totalLiabilities)}</td></tr>
              <tr class="total"><td>Ekuitas / Kekayaan Bersih</td><td style="text-align:right">${formatCurrency(netEquity)}</td></tr>
            </table>

            <h2>4. Rincian Transaksi (${filteredTransactions.length})</h2>
            <table>
              <thead>
                <tr><th>Tanggal</th><th>Tipe</th><th>Deskripsi</th><th style="text-align:right">Nominal</th></tr>
              </thead>
              <tbody>
                ${txRows || '<tr><td colspan="4" style="text-align:center">Belum ada transaksi pada periode ini</td></tr>'}
              </tbody>
            </table>
          </body>
        </html>
      `;

      if (Platform.OS === 'web') {
        await Print.printAsync({ html });
      } else {
        try {
          const { uri } = await Print.printToFileAsync({ html });
          if (await Sharing.isAvailableAsync()) {
            await Sharing.shareAsync(uri, {
              mimeType: 'application/pdf',
              dialogTitle: 'Simpan / Bagikan Laporan PDF',
              UTI: 'com.adobe.pdf',
            });
          } else {
            await Print.printAsync({ html });
          }
        } catch (fileErr) {
          // Fallback ke dialog Cetak / Simpan sebagai PDF bawaan Android/iOS
          await Print.printAsync({ html });
        }
      }
    } catch (error) {
      Alert.alert('Gagal Ekspor PDF', `Terjadi kesalahan: ${error?.message || 'Tidak dapat membuat PDF.'}`);
    } finally {
      setIsExporting(false);
    }
  };

  // === EKSPOR CSV ===
  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const lines = [
        'LAPORAN KEUANGAN SAZAMAPP',
        `Periode,${esc(periodLabel)}`,
        `Tanggal Cetak,${esc(formatDateFull(new Date()))}`,
        '',
        '=== LABA RUGI ===',
        'Keterangan,Nominal',
        `Total Pemasukan,${totalIncome}`,
        `Total Pengeluaran,${totalExpense}`,
        `Laba/Rugi Bersih,${netProfit}`,
        `Margin (%),${profitMargin}`,
        '',
        '=== ARUS KAS ===',
        'Keterangan,Nominal',
        `Arus Kas Masuk,${totalIncome}`,
        `Arus Kas Keluar,${totalExpense}`,
        `Arus Kas Bersih,${netCashFlow}`,
        '',
        '=== NERACA ===',
        'Kategori,Nominal',
        `Kas/Saldo,${kasSaldo}`,
        `Tabungan,${totalSavings}`,
        `Investasi,${totalInvestments}`,
        `Piutang (Belum Lunas),${totalReceivables}`,
        `Total Aset,${totalAssets}`,
        `Hutang (Belum Lunas),${totalLiabilities}`,
        `Ekuitas Bersih,${netEquity}`,
        '',
        '=== RINCIAN TRANSAKSI ===',
        'Tanggal,Tipe,Deskripsi,Nominal',
        ...filteredTransactions.map((t) =>
          [
            esc(formatDate(t.date)),
            esc(t.type === CATEGORIES.INCOME ? 'Pemasukan' : 'Pengeluaran'),
            esc(t.description || '-'),
            t.nominal,
          ].join(',')
        ),
      ];

      const csvContent = lines.join('\n');

      const fileName = `Laporan_SazamApp_${toYMD(new Date())}.csv`;

      if (Platform.OS === 'web') {
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.click();
        URL.revokeObjectURL(url);
      } else if (Platform.OS === 'android' && FileSystem.StorageAccessFramework) {
        let savedDir = await loadData('@sazam_export_dir', null);
        if (!savedDir) {
          const permissions = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
          if (permissions.granted) {
            savedDir = permissions.directoryUri;
            await saveData('@sazam_export_dir', savedDir);
          }
        }

        if (savedDir) {
          try {
            const uri = await FileSystem.StorageAccessFramework.createFileAsync(
              savedDir,
              fileName,
              'text/csv'
            );
            await FileSystem.writeAsStringAsync(uri, csvContent, {
              encoding: FileSystem.EncodingType.UTF8,
            });
            Alert.alert('Berhasil Diunduh', `File "${fileName}" berhasil disimpan!`);
          } catch (saveErr) {
            // Jika izin folder lama kedaluwarsa, minta ulang sekali
            const permissions = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
            if (permissions.granted) {
              await saveData('@sazam_export_dir', permissions.directoryUri);
              const uri = await FileSystem.StorageAccessFramework.createFileAsync(
                permissions.directoryUri,
                fileName,
                'text/csv'
              );
              await FileSystem.writeAsStringAsync(uri, csvContent, {
                encoding: FileSystem.EncodingType.UTF8,
              });
              Alert.alert('Berhasil Diunduh', `File "${fileName}" berhasil disimpan!`);
            }
          }
        } else {
          const fileUri = `${FileSystem.cacheDirectory}${fileName}`;
          await FileSystem.writeAsStringAsync(fileUri, csvContent, {
            encoding: FileSystem.EncodingType.UTF8,
          });
          if (await Sharing.isAvailableAsync()) {
            await Sharing.shareAsync(fileUri, {
              mimeType: 'text/csv',
              dialogTitle: 'Simpan / Bagikan Laporan CSV',
            });
          }
        }
      } else {
        const fileUri = `${FileSystem.cacheDirectory}${fileName}`;
        await FileSystem.writeAsStringAsync(fileUri, csvContent, {
          encoding: FileSystem.EncodingType.UTF8,
        });
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(fileUri, {
            mimeType: 'text/csv',
            dialogTitle: 'Ekspor Laporan Keuangan (CSV)',
            UTI: 'public.comma-separated-values-text',
          });
        } else {
          Alert.alert('CSV Dibuat', `File CSV tersimpan di: ${fileUri}`);
        }
      }
    } catch (error) {
      Alert.alert('Gagal Ekspor CSV', 'Terjadi kesalahan saat membuat file CSV.');
    } finally {
      setIsExporting(false);
    }
  };

  const tabs = [
    { key: 'laba_rugi', label: 'Laba Rugi' },
    { key: 'arus_kas', label: 'Arus Kas' },
    { key: 'neraca', label: 'Neraca' },
  ];

  const renderCardHeader = (title) => (
    <View style={styles.cardHeaderRow}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>{title}</Text>
        <Text style={[styles.cardSubtitle, { color: theme.textSecondary }]}>
          Periode: {periodLabel}
        </Text>
      </View>
      <TouchableOpacity
        onPress={toggleHideAmounts}
        style={[styles.eyeButton, { backgroundColor: theme.background }]}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Ionicons
          name={hideAmounts ? 'eye-off-outline' : 'eye-outline'}
          size={20}
          color={theme.textSecondary}
        />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <LinearGradient
        colors={theme.gradientPrimary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Laporan Keuangan</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Sub-tabs */}
        <View style={styles.tabContainer}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, activeTab === tab.key && styles.tabActive]}
              onPress={() => setActiveTab(tab.key)}
            >
              <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* RENTANG TANGGAL */}
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.rangeHeaderRow}>
            <Text style={[styles.rangeTitle, { color: theme.text }]}>Rentang Tanggal</Text>
            <View style={styles.rangeModeRow}>
              <TouchableOpacity
                style={[
                  styles.modeChip,
                  !useAllDates && { backgroundColor: theme.primary, borderColor: theme.primary },
                  useAllDates && { borderColor: theme.border },
                ]}
                onPress={() => setUseAllDates(false)}
              >
                <Text style={[styles.modeChipText, { color: !useAllDates ? '#FFF' : theme.textSecondary }]}>
                  Rentang
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modeChip,
                  useAllDates && { backgroundColor: theme.primary, borderColor: theme.primary },
                  !useAllDates && { borderColor: theme.border },
                ]}
                onPress={() => {
                  setUseAllDates(true);
                  setPickingField(null);
                }}
              >
                <Text style={[styles.modeChipText, { color: useAllDates ? '#FFF' : theme.textSecondary }]}>
                  Semua
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {!useAllDates && (
            <>
              <View style={styles.dateRow}>
                <TouchableOpacity
                  style={[
                    styles.dateBox,
                    {
                      backgroundColor: theme.background,
                      borderColor: pickingField === 'start' ? theme.primary : theme.border,
                    },
                  ]}
                  onPress={() => setPickingField(pickingField === 'start' ? null : 'start')}
                >
                  <Text style={[styles.dateBoxLabel, { color: theme.textSecondary }]}>Dari</Text>
                  <Text style={[styles.dateBoxValue, { color: theme.text }]}>{formatDate(startDate)}</Text>
                </TouchableOpacity>

                <Ionicons name="arrow-forward" size={16} color={theme.textTertiary} />

                <TouchableOpacity
                  style={[
                    styles.dateBox,
                    {
                      backgroundColor: theme.background,
                      borderColor: pickingField === 'end' ? theme.primary : theme.border,
                    },
                  ]}
                  onPress={() => setPickingField(pickingField === 'end' ? null : 'end')}
                >
                  <Text style={[styles.dateBoxLabel, { color: theme.textSecondary }]}>Sampai</Text>
                  <Text style={[styles.dateBoxValue, { color: theme.text }]}>{formatDate(endDate)}</Text>
                </TouchableOpacity>
              </View>

              {pickingField === 'start' && (
                <MiniCalendar
                  selectedDate={startDate}
                  theme={theme}
                  onSelect={(d) => {
                    setStartDate(d);
                    if (d > endDate) setEndDate(d);
                    setPickingField(null);
                  }}
                />
              )}

              {pickingField === 'end' && (
                <MiniCalendar
                  selectedDate={endDate}
                  theme={theme}
                  onSelect={(d) => {
                    setEndDate(d);
                    if (d < startDate) setStartDate(d);
                    setPickingField(null);
                  }}
                />
              )}
            </>
          )}
        </View>

        {/* TAB 1: LABA RUGI */}
        {activeTab === 'laba_rugi' && (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            {renderCardHeader('Laporan Laba Rugi')}

            <View style={[styles.row, { borderBottomColor: theme.divider }]}>
              <Text style={[styles.rowLabel, { color: theme.textSecondary }]}>Total Pendapatan (Pemasukan)</Text>
              <Text style={[styles.rowValue, { color: '#00B894' }]}>{fmt(totalIncome)}</Text>
            </View>
            <View style={[styles.row, { borderBottomColor: theme.divider }]}>
              <Text style={[styles.rowLabel, { color: theme.textSecondary }]}>Total Beban (Pengeluaran)</Text>
              <Text style={[styles.rowValue, { color: '#E17055' }]}>- {fmt(totalExpense)}</Text>
            </View>
            <View style={[styles.totalRow, { backgroundColor: theme.background }]}>
              <View>
                <Text style={[styles.totalLabel, { color: theme.text }]}>
                  {netProfit >= 0 ? 'Laba Bersih' : 'Rugi Bersih'}
                </Text>
                <Text style={[styles.marginText, { color: theme.textSecondary }]}>
                  Margin: {profitMargin}%
                </Text>
              </View>
              <Text style={[styles.totalValue, { color: netProfit >= 0 ? '#00B894' : '#E17055' }]}>
                {fmt(netProfit)}
              </Text>
            </View>
          </View>
        )}

        {/* TAB 2: ARUS KAS */}
        {activeTab === 'arus_kas' && (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            {renderCardHeader('Laporan Arus Kas')}

            <View style={[styles.row, { borderBottomColor: theme.divider }]}>
              <Text style={[styles.rowLabel, { color: theme.textSecondary }]}>
                Arus Kas Masuk ({cashInTransactions.length} transaksi)
              </Text>
              <Text style={[styles.rowValue, { color: '#00B894' }]}>+ {fmt(totalIncome)}</Text>
            </View>
            <View style={[styles.row, { borderBottomColor: theme.divider }]}>
              <Text style={[styles.rowLabel, { color: theme.textSecondary }]}>
                Arus Kas Keluar ({cashOutTransactions.length} transaksi)
              </Text>
              <Text style={[styles.rowValue, { color: '#E17055' }]}>- {fmt(totalExpense)}</Text>
            </View>
            <View style={[styles.totalRow, { backgroundColor: theme.background }]}>
              <Text style={[styles.totalLabel, { color: theme.text }]}>Arus Kas Bersih</Text>
              <Text style={[styles.totalValue, { color: netCashFlow >= 0 ? '#00B894' : '#E17055' }]}>
                {fmt(netCashFlow)}
              </Text>
            </View>
          </View>
        )}

        {/* TAB 3: NERACA */}
        {activeTab === 'neraca' && (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            {renderCardHeader('Laporan Neraca')}

            <Text style={[styles.groupTitle, { color: '#00B894' }]}>ASET</Text>
            <View style={[styles.row, { borderBottomColor: theme.divider }]}>
              <Text style={[styles.rowLabel, { color: theme.textSecondary }]}>Kas / Saldo Transaksi</Text>
              <Text style={[styles.rowValue, { color: theme.text }]}>{fmt(kasSaldo)}</Text>
            </View>
            <View style={[styles.row, { borderBottomColor: theme.divider }]}>
              <Text style={[styles.rowLabel, { color: theme.textSecondary }]}>Tabungan</Text>
              <Text style={[styles.rowValue, { color: theme.text }]}>{fmt(totalSavings)}</Text>
            </View>
            <View style={[styles.row, { borderBottomColor: theme.divider }]}>
              <Text style={[styles.rowLabel, { color: theme.textSecondary }]}>Investasi</Text>
              <Text style={[styles.rowValue, { color: theme.text }]}>{fmt(totalInvestments)}</Text>
            </View>
            <View style={[styles.row, { borderBottomColor: theme.divider }]}>
              <Text style={[styles.rowLabel, { color: theme.textSecondary }]}>Piutang (Belum Lunas)</Text>
              <Text style={[styles.rowValue, { color: theme.text }]}>{fmt(totalReceivables)}</Text>
            </View>
            <View style={[styles.subtotalRow, { borderBottomColor: theme.divider }]}>
              <Text style={[styles.subtotalLabel, { color: theme.text }]}>Total Aset</Text>
              <Text style={[styles.subtotalValue, { color: '#00B894' }]}>{fmt(totalAssets)}</Text>
            </View>

            <Text style={[styles.groupTitle, { color: '#E17055', marginTop: 14 }]}>KEWAJIBAN</Text>
            <View style={[styles.row, { borderBottomColor: theme.divider }]}>
              <Text style={[styles.rowLabel, { color: theme.textSecondary }]}>Hutang (Belum Lunas)</Text>
              <Text style={[styles.rowValue, { color: '#E17055' }]}>{fmt(totalLiabilities)}</Text>
            </View>

            <View style={[styles.totalRow, { backgroundColor: theme.background, marginTop: 12 }]}>
              <Text style={[styles.totalLabel, { color: theme.text }]}>Ekuitas / Kekayaan Bersih</Text>
              <Text style={[styles.totalValue, { color: netEquity >= 0 ? '#0984E3' : '#E17055' }]}>
                {fmt(netEquity)}
              </Text>
            </View>
          </View>
        )}

        {/* EKSPOR FILE (OFFLINE: PDF & CSV) */}
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Ekspor Laporan (Offline)</Text>
          <Text style={[styles.cardSubtitle, { color: theme.textSecondary, marginBottom: 12 }]}>
            Simpan atau bagikan laporan periode ini dalam format PDF atau CSV
          </Text>
          <View style={styles.btnRow}>
            <TouchableOpacity
              style={[styles.exportBtn, { backgroundColor: '#E1705518', borderColor: '#E17055' }]}
              onPress={handleExportPDF}
              disabled={isExporting}
            >
              <Ionicons name="document-outline" size={18} color="#E17055" />
              <Text style={[styles.exportBtnText, { color: '#E17055' }]}>Ekspor PDF</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.exportBtn, { backgroundColor: '#0984E318', borderColor: '#0984E3' }]}
              onPress={handleExportCSV}
              disabled={isExporting}
            >
              <Ionicons name="grid-outline" size={18} color="#0984E3" />
              <Text style={[styles.exportBtnText, { color: '#0984E3' }]}>Ekspor CSV</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* INTEGRASI GOOGLE SPREADSHEET (ONLINE — TAB BARU) */}
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.sheetHeaderRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: theme.text }]}>Google Spreadsheet (Online)</Text>
              <Text style={[styles.cardSubtitle, { color: theme.textSecondary }]}>
                Membuat tab baru tanpa menimpa isi sebelumnya
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setShowSheetSettings((prev) => !prev)}
              style={[styles.configToggleBtn, { backgroundColor: theme.background, borderColor: theme.border }]}
            >
              <Ionicons
                name={showSheetSettings ? 'chevron-up' : 'settings-outline'}
                size={16}
                color={theme.primary}
              />
              <Text style={[styles.configToggleText, { color: theme.primary }]}>
                {showSheetSettings ? 'Tutup' : 'Atur Link'}
              </Text>
            </TouchableOpacity>
          </View>

          {showSheetSettings && (
            <View style={styles.sheetForm}>
              <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>
                LINK GOOGLE SPREADSHEET
              </Text>
              <TextInput
                style={[styles.input, { color: theme.text, backgroundColor: theme.background, borderColor: theme.border }]}
                placeholder="https://docs.google.com/spreadsheets/d/..."
                placeholderTextColor={theme.textTertiary}
                value={urlInput}
                onChangeText={setUrlInput}
                autoCapitalize="none"
              />

              <Text style={[styles.inputLabel, { color: theme.textSecondary, marginTop: 12 }]}>
                URL WEB APP APPS SCRIPT
              </Text>
              <TextInput
                style={[styles.input, { color: theme.text, backgroundColor: theme.background, borderColor: theme.border }]}
                placeholder="https://script.google.com/.../exec"
                placeholderTextColor={theme.textTertiary}
                value={webhookInput}
                onChangeText={setWebhookInput}
                autoCapitalize="none"
              />

              <TouchableOpacity
                style={[styles.saveSyncBtn, { backgroundColor: theme.primary }]}
                onPress={handleSaveAndSync}
                disabled={isSyncing}
              >
                <Ionicons name="sync-outline" size={16} color="#FFF" />
                <Text style={styles.saveSyncText}>Simpan Link & Sinkronkan ke Tab Baru</Text>
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity
            style={styles.syncBtnWrapper}
            onPress={() => syncWithWebhook(activeWebhook)}
            disabled={isSyncing}
          >
            <LinearGradient
              colors={['#00B894', '#55EFC4']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.syncBtn}
            >
              {isSyncing ? (
                <ActivityIndicator color="#FFF" size="small" />
              ) : (
                <>
                  <Ionicons name="cloud-upload-outline" size={18} color="#FFF" />
                  <Text style={styles.syncBtnText}>Kirim ke Tab Baru Spreadsheet</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.openSheetBtn, { backgroundColor: theme.background, borderColor: '#00B894' }]}
            onPress={handleOpenSpreadsheet}
          >
            <Ionicons name="open-outline" size={18} color="#00B894" />
            <Text style={[styles.openSheetText, { color: '#00B894' }]}>Buka Google Spreadsheet</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 9,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: '#FFFFFF',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.8)',
  },
  tabTextActive: {
    color: '#2D3436',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  card: {
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  rangeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  rangeTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  rangeModeRow: {
    flexDirection: 'row',
    gap: 6,
  },
  modeChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  modeChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dateBox: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  dateBoxLabel: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  dateBoxValue: {
    fontSize: 13,
    fontWeight: '700',
  },
  calendarBox: {
    marginTop: 12,
    borderRadius: 14,
    borderWidth: 1,
    padding: 10,
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  calNavBtn: { padding: 6 },
  calMonthTitle: { fontSize: 13, fontWeight: '700' },
  weekdayRow: { flexDirection: 'row', marginBottom: 4 },
  weekdayLabel: { width: '14.28%', textAlign: 'center', fontSize: 11, fontWeight: '600' },
  daysGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: '14.28%', height: 32, alignItems: 'center', justifyContent: 'center' },
  dayCellText: { fontSize: 12, fontWeight: '600' },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  eyeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 12,
  },
  groupTitle: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 11,
    borderBottomWidth: 1,
  },
  rowLabel: {
    fontSize: 13,
    flex: 1,
    paddingRight: 8,
  },
  rowValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  subtotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  subtotalLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  subtotalValue: {
    fontSize: 14,
    fontWeight: '800',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    marginTop: 12,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  marginText: {
    fontSize: 11,
    marginTop: 2,
  },
  totalValue: {
    fontSize: 16,
    fontWeight: '800',
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  exportBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    gap: 6,
  },
  exportBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  sheetHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  configToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    gap: 4,
  },
  configToggleText: {
    fontSize: 12,
    fontWeight: '700',
  },
  sheetForm: {
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
  },
  saveSyncBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 12,
    gap: 6,
  },
  saveSyncText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  syncBtnWrapper: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 10,
  },
  syncBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    gap: 8,
  },
  syncBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  openSheetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    gap: 8,
  },
  openSheetText: {
    fontSize: 14,
    fontWeight: '700',
  },
});

export default ReportScreen;
