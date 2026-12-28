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
import {
  CATEGORIES,
  DEFAULT_SPREADSHEET_URL,
  DEFAULT_SPREADSHEET_WEBHOOK,
} from '../utils/constants';

const ReportScreen = ({ navigation }) => {
  const { theme } = useTheme();
  const {
    transactions,
    savings,
    debts,
    receivables,
    investments,
    totalIncome,
    totalExpense,
    balance,
    totalSavings,
    totalDebts,
    totalReceivables,
    totalInvestments,
    hideAmounts,
    toggleHideAmounts,
    spreadsheetUrl,
    spreadsheetWebhook,
    updateSpreadsheetConfig,
  } = useData();

  const [activeTab, setActiveTab] = useState('laba_rugi');
  const [showSheetSettings, setShowSheetSettings] = useState(false);
  const [urlInput, setUrlInput] = useState(spreadsheetUrl || DEFAULT_SPREADSHEET_URL);
  const [webhookInput, setWebhookInput] = useState(spreadsheetWebhook || DEFAULT_SPREADSHEET_WEBHOOK);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const fmt = (val) => (hideAmounts ? 'Rp ••••••' : formatCurrency(val));

  // === 1. LABA RUGI ===
  const netProfit = totalIncome - totalExpense;
  const profitMargin = totalIncome > 0 ? ((netProfit / totalIncome) * 100).toFixed(1) : '0.0';

  // === 2. ARUS KAS ===
  const cashInTransactions = useMemo(
    () => transactions.filter((t) => t.type === CATEGORIES.INCOME),
    [transactions]
  );
  const cashOutTransactions = useMemo(
    () => transactions.filter((t) => t.type === CATEGORIES.EXPENSE),
    [transactions]
  );
  const netCashFlow = totalIncome - totalExpense;

  // === 3. NERACA ===
  const kasSaldo = Math.max(balance, 0);
  const totalAssets = kasSaldo + totalSavings + totalInvestments + totalReceivables;
  const totalLiabilities = totalDebts;
  const netEquity = totalAssets - totalLiabilities;

  const activeSheetUrl = (urlInput || spreadsheetUrl || DEFAULT_SPREADSHEET_URL).trim();
  const activeWebhook = (webhookInput || spreadsheetWebhook || DEFAULT_SPREADSHEET_WEBHOOK).trim();

  const buildPayload = () => ({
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
      jumlahTransaksi: transactions.length,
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
      transactions,
      savings,
      debts,
      receivables,
      investments,
    },
  });

  const syncWithWebhook = async (webhookTarget) => {
    if (!webhookTarget) {
      Alert.alert('URL Belum Diisi', 'Masukkan URL Google Apps Script Web App terlebih dahulu.');
      return;
    }
    setIsSyncing(true);
    try {
      const response = await fetch(webhookTarget, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildPayload()),
      });

      if (response.ok) {
        Alert.alert('Berhasil', 'Semua data laporan keuangan berhasil disinkronkan ke Google Spreadsheet!');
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
      const txRows = transactions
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
              .subtitle { color: #636E72; font-size: 13px; margin-bottom: 20px; }
              h2 { font-size: 16px; border-bottom: 2px solid #6C5CE7; padding-bottom: 4px; margin-top: 22px; }
              table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 13px; }
              th, td { border: 1px solid #DFE6E9; padding: 8px 10px; text-align: left; }
              th { background-color: #F5F6FA; }
              .total { font-weight: bold; background-color: #F8F9FA; }
            </style>
          </head>
          <body>
            <h1>SazamApp — Laporan Keuangan</h1>
            <div class="subtitle">Dicetak pada: ${formatDateFull(new Date())}</div>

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

            <h2>4. Rincian Transaksi (${transactions.length})</h2>
            <table>
              <thead>
                <tr><th>Tanggal</th><th>Tipe</th><th>Deskripsi</th><th style="text-align:right">Nominal</th></tr>
              </thead>
              <tbody>
                ${txRows || '<tr><td colspan="4" style="text-align:center">Belum ada transaksi</td></tr>'}
              </tbody>
            </table>
          </body>
        </html>
      `;

      if (Platform.OS === 'web') {
        await Print.printAsync({ html });
      } else {
        const { uri } = await Print.printToFileAsync({ html });
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(uri, {
            mimeType: 'application/pdf',
            dialogTitle: 'Ekspor Laporan Keuangan (PDF)',
            UTI: 'com.adobe.pdf',
          });
        } else {
          Alert.alert('PDF Dibuat', `File PDF tersimpan di: ${uri}`);
        }
      }
    } catch (error) {
      Alert.alert('Gagal Ekspor PDF', 'Terjadi kesalahan saat membuat file PDF.');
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
        ...transactions.map((t) =>
          [
            esc(formatDate(t.date)),
            esc(t.type === CATEGORIES.INCOME ? 'Pemasukan' : 'Pengeluaran'),
            esc(t.description || '-'),
            t.nominal,
          ].join(',')
        ),
      ];

      const csvContent = lines.join('\n');

      if (Platform.OS === 'web') {
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Laporan_SazamApp_${Date.now()}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        const fileUri = `${FileSystem.cacheDirectory}Laporan_SazamApp_${Date.now()}.csv`;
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

  const renderCardHeader = (title, subtitle) => (
    <View style={styles.cardHeaderRow}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>{title}</Text>
        <Text style={[styles.cardSubtitle, { color: theme.textSecondary }]}>{subtitle}</Text>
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
        {/* TAB 1: LABA RUGI */}
        {activeTab === 'laba_rugi' && (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            {renderCardHeader('Laporan Laba Rugi', `Per ${formatDateFull(new Date())}`)}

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
            {renderCardHeader('Laporan Arus Kas', 'Ringkasan kas masuk & kas keluar')}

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
            {renderCardHeader('Laporan Neraca', 'Posisi Aset, Kewajiban, dan Ekuitas')}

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
            Simpan atau bagikan laporan dalam format PDF atau CSV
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

        {/* INTEGRASI GOOGLE SPREADSHEET (ONLINE) */}
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.sheetHeaderRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: theme.text }]}>Google Spreadsheet (Online)</Text>
              <Text style={[styles.cardSubtitle, { color: theme.textSecondary }]}>
                Sinkronkan seluruh laporan ke Spreadsheet Anda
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
                <Text style={styles.saveSyncText}>Simpan Link & Sinkronkan Semua</Text>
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
                  <Text style={styles.syncBtnText}>Kirim ke Spreadsheet (Online)</Text>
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
