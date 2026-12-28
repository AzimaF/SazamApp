import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, Linking, StatusBar, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useData } from '../context/DataContext';
import { formatCurrency, formatDateFull } from '../utils/formatters';
import { CATEGORIES } from '../utils/constants';

const ReportScreen = ({ navigation }) => {
  const { theme } = useTheme();
  const {
    transactions,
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
  const [urlInput, setUrlInput] = useState(spreadsheetUrl || '');
  const [webhookInput, setWebhookInput] = useState(spreadsheetWebhook || '');
  const [isSyncing, setIsSyncing] = useState(false);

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

  const handleSaveLinks = async () => {
    await updateSpreadsheetConfig(urlInput, webhookInput);
    Alert.alert('Tersimpan', 'Link Spreadsheet berhasil disimpan.');
  };

  const handleOpenSpreadsheet = async () => {
    const target = (urlInput || spreadsheetUrl || '').trim();
    if (!target) {
      Alert.alert('Link Belum Diisi', 'Masukkan link Google Spreadsheet Anda terlebih dahulu.');
      return;
    }
    try {
      const supported = await Linking.canOpenURL(target);
      if (supported) {
        await Linking.openURL(target);
      } else {
        Alert.alert('URL Tidak Valid', 'Pastikan link diawali dengan https://');
      }
    } catch (err) {
      Alert.alert('Gagal Membuka', 'Tidak dapat membuka link Spreadsheet.');
    }
  };

  const handleSyncToSpreadsheet = async () => {
    const webhook = (webhookInput || spreadsheetWebhook || '').trim();
    if (!webhook) {
      Alert.alert(
        'Webhook Belum Diisi',
        'Masukkan URL Google Apps Script Web App untuk mengirim laporan otomatis ke Spreadsheet.'
      );
      return;
    }

    setIsSyncing(true);
    try {
      const payload = {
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
      };

      const response = await fetch(webhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        Alert.alert('Berhasil', 'Laporan keuangan berhasil dikirim ke Google Spreadsheet!');
      } else {
        Alert.alert('Gagal Sinkronisasi', `Server merespons dengan status ${response.status}.`);
      }
    } catch (error) {
      Alert.alert('Error', 'Gagal mengirim data. Pastikan URL Apps Script benar dan dapat diakses.');
    } finally {
      setIsSyncing(false);
    }
  };

  const tabs = [
    { key: 'laba_rugi', label: 'Laba Rugi' },
    { key: 'arus_kas', label: 'Arus Kas' },
    { key: 'neraca', label: 'Neraca' },
  ];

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
          <TouchableOpacity onPress={toggleHideAmounts} style={styles.iconBtn}>
            <Ionicons
              name={hideAmounts ? 'eye-off-outline' : 'eye-outline'}
              size={22}
              color="#FFF"
            />
          </TouchableOpacity>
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
            <Text style={[styles.cardTitle, { color: theme.text }]}>Laporan Laba Rugi</Text>
            <Text style={[styles.cardSubtitle, { color: theme.textSecondary }]}>
              Per {formatDateFull(new Date())}
            </Text>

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
            <Text style={[styles.cardTitle, { color: theme.text }]}>Laporan Arus Kas</Text>
            <Text style={[styles.cardSubtitle, { color: theme.textSecondary }]}>
              Ringkasan kas masuk & kas keluar
            </Text>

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
            <Text style={[styles.cardTitle, { color: theme.text }]}>Laporan Neraca</Text>
            <Text style={[styles.cardSubtitle, { color: theme.textSecondary }]}>
              Posisi Aset, Kewajiban, dan Ekuitas
            </Text>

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

        {/* INTEGRASI GOOGLE SPREADSHEET */}
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.sheetHeader}>
            <View style={[styles.sheetIcon, { backgroundColor: '#00B89420' }]}>
              <Ionicons name="document-text" size={22} color="#00B894" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: theme.text, marginBottom: 2 }]}>
                Integrasi Google Spreadsheet
              </Text>
              <Text style={[styles.cardSubtitle, { color: theme.textSecondary, marginBottom: 0 }]}>
                Hubungkan link spreadsheet & kirim laporan otomatis
              </Text>
            </View>
          </View>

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
            URL GOOGLE APPS SCRIPT (OPSIONAL UNTUK SYNC OTOMATIS)
          </Text>
          <TextInput
            style={[styles.input, { color: theme.text, backgroundColor: theme.background, borderColor: theme.border }]}
            placeholder="https://script.google.com/macros/s/.../exec"
            placeholderTextColor={theme.textTertiary}
            value={webhookInput}
            onChangeText={setWebhookInput}
            autoCapitalize="none"
          />

          <View style={styles.btnRow}>
            <TouchableOpacity
              style={[styles.secondaryBtn, { borderColor: theme.primary }]}
              onPress={handleSaveLinks}
            >
              <Ionicons name="save-outline" size={16} color={theme.primary} />
              <Text style={[styles.secondaryBtnText, { color: theme.primary }]}>Simpan Link</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.secondaryBtn, { borderColor: '#00B894' }]}
              onPress={handleOpenSpreadsheet}
            >
              <Ionicons name="open-outline" size={16} color="#00B894" />
              <Text style={[styles.secondaryBtnText, { color: '#00B894' }]}>Buka Sheet</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.syncBtnWrapper}
            onPress={handleSyncToSpreadsheet}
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
                  <Text style={styles.syncBtnText}>Kirim Laporan ke Spreadsheet</Text>
                </>
              )}
            </LinearGradient>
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
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 12,
    marginBottom: 14,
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
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  sheetIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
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
    paddingVertical: 11,
    fontSize: 13,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1.5,
    gap: 6,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  syncBtnWrapper: {
    marginTop: 10,
    borderRadius: 12,
    overflow: 'hidden',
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
});

export default ReportScreen;
