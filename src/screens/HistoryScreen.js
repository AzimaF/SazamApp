import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useData } from '../context/DataContext';
import { formatCurrency, getMonthYear } from '../utils/formatters';
import { MONTHS } from '../utils/constants';
import TransactionCard from '../components/TransactionCard';
import EmptyState from '../components/EmptyState';
import PieChart from '../components/PieChart';
import InputModal from '../components/InputModal';

const HistoryScreen = ({ navigation }) => {
  const { theme } = useTheme();
  const { transactions, hideAmounts, toggleHideAmounts, updateTransaction, deleteTransaction } = useData();
  const [editingItem, setEditingItem] = useState(null);

  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());

  // Get available years
  const years = useMemo(() => {
    const yearSet = new Set(transactions.map((t) => new Date(t.date).getFullYear()));
    yearSet.add(now.getFullYear());
    return Array.from(yearSet).sort((a, b) => b - a);
  }, [transactions]);

  // Filter transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const d = new Date(t.date);
      return d.getMonth() === selectedMonth && d.getFullYear() === selectedYear;
    }).sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [transactions, selectedMonth, selectedYear]);

  // Calculate totals
  const monthlyIncome = filteredTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.nominal, 0);

  const monthlyExpense = filteredTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.nominal, 0);

  const monthlyBalance = monthlyIncome - monthlyExpense;
  const totalMonthly = monthlyIncome + monthlyExpense;

  const historyChartData = [
    { label: 'Pemasukan', value: monthlyIncome, color: '#00B894' },
    { label: 'Pengeluaran', value: monthlyExpense, color: '#E17055' },
  ];

  const comparisonText =
    totalMonthly === 0
      ? 'Belum ada data transaksi bulan ini'
      : monthlyExpense > monthlyIncome
      ? 'Pengeluaran lebih besar dari pemasukan'
      : monthlyIncome > monthlyExpense
      ? 'Pemasukan lebih besar dari pengeluaran'
      : 'Pemasukan dan pengeluaran seimbang';

  const editFields = [
    { key: 'nominal', label: 'Nominal', placeholder: 'Contoh: 50000', keyboardType: 'numeric', icon: 'cash-outline', required: true },
    { key: 'description', label: 'Deskripsi', placeholder: 'Contoh: Makan siang', icon: 'document-text-outline', required: true },
    { key: 'date', label: 'Tanggal', type: 'date', required: true },
  ];

  const changeMonth = (direction) => {
    let newMonth = selectedMonth + direction;
    let newYear = selectedYear;
    if (newMonth > 11) { newMonth = 0; newYear++; }
    if (newMonth < 0) { newMonth = 11; newYear--; }
    setSelectedMonth(newMonth);
    setSelectedYear(newYear);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.statusBar} />

      {/* Header */}
      <LinearGradient
        colors={theme.gradientPrimary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>History</Text>
          <TouchableOpacity onPress={toggleHideAmounts} style={styles.backButton}>
            <Ionicons
              name={hideAmounts ? 'eye-off-outline' : 'eye-outline'}
              size={22}
              color="#FFF"
            />
          </TouchableOpacity>
        </View>

        {/* Month Selector */}
        <View style={styles.monthSelector}>
          <TouchableOpacity onPress={() => changeMonth(-1)} style={styles.monthArrow}>
            <Ionicons name="chevron-back" size={22} color="rgba(255,255,255,0.8)" />
          </TouchableOpacity>
          <View style={styles.monthCenter}>
            <Text style={styles.monthName}>{MONTHS[selectedMonth]}</Text>
            <Text style={styles.yearText}>{selectedYear}</Text>
          </View>
          <TouchableOpacity onPress={() => changeMonth(1)} style={styles.monthArrow}>
            <Ionicons name="chevron-forward" size={22} color="rgba(255,255,255,0.8)" />
          </TouchableOpacity>
        </View>

        {/* Monthly Summary */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Pemasukan</Text>
            <Text style={[styles.summaryAmount, { color: '#55EFC4' }]}>
              {hideAmounts ? 'Rp ••••••' : formatCurrency(monthlyIncome)}
            </Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Pengeluaran</Text>
            <Text style={[styles.summaryAmount, { color: '#FF7675' }]}>
              {hideAmounts ? 'Rp ••••••' : formatCurrency(monthlyExpense)}
            </Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Saldo</Text>
            <Text style={[styles.summaryAmount, { color: '#FFFFFF' }]}>
              {hideAmounts ? 'Rp ••••••' : formatCurrency(monthlyBalance)}
            </Text>
          </View>
        </View>

        <View pointerEvents="none" style={[styles.decorCircle, styles.decorCircle1]} />
        <View pointerEvents="none" style={[styles.decorCircle, styles.decorCircle2]} />
      </LinearGradient>

      {/* Year Tabs */}
      <View style={styles.yearTabs}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.yearTabRow}>
            {years.map((year) => (
              <TouchableOpacity
                key={year}
                style={[styles.yearTab, {
                  backgroundColor: selectedYear === year ? theme.primary : theme.card,
                  borderColor: selectedYear === year ? theme.primary : theme.border,
                }]}
                onPress={() => setSelectedYear(year)}
              >
                <Text style={[styles.yearTabText, {
                  color: selectedYear === year ? '#FFF' : theme.textSecondary,
                }]}>
                  {year}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      {/* Transaction List */}
      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {/* Pie Chart Comparison */}
        <View style={[styles.chartCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.chartTitle, { color: theme.text }]}>
            Perbandingan Pemasukan & Pengeluaran
          </Text>
          <Text style={[styles.chartSubtitle, { color: theme.textSecondary }]}>
            {comparisonText}
          </Text>
          <PieChart data={historyChartData} size={132} strokeWidth={22} hideValues={hideAmounts} />
        </View>

        <Text style={[styles.listTitle, { color: theme.text }]}>
          {filteredTransactions.length} Transaksi (Rincian)
        </Text>

        {filteredTransactions.length > 0 ? (
          filteredTransactions.map((item) => (
            <TransactionCard
              key={item.id}
              item={item}
              onEdit={(tx) => setEditingItem(tx)}
              onDelete={deleteTransaction}
            />
          ))
        ) : (
          <EmptyState
            icon="calendar-outline"
            title="Belum ada transaksi"
            subtitle={`Tidak ada transaksi di ${MONTHS[selectedMonth]} ${selectedYear}`}
          />
        )}

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* Edit Modal */}
      <InputModal
        visible={!!editingItem}
        onClose={() => setEditingItem(null)}
        onSubmit={(values) => {
          if (editingItem) {
            updateTransaction(editingItem.id, values);
          }
        }}
        title={editingItem?.type === 'income' ? 'Edit Pemasukan' : 'Edit Pengeluaran'}
        fields={editFields}
        initialValues={editingItem}
        gradient={editingItem?.type === 'income' ? ['#00B894', '#55EFC4'] : ['#E17055', '#FF7675']}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 50,
    paddingHorizontal: 24,
    paddingBottom: 20,
    overflow: 'hidden',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    zIndex: 10,
  },
  backButton: {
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
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  monthArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthCenter: {
    alignItems: 'center',
    marginHorizontal: 24,
  },
  monthName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  yearText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 14,
    padding: 14,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  summaryAmount: {
    fontSize: 13,
    fontWeight: '700',
  },
  summaryDivider: {
    width: 1,
    height: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  decorCircle: {
    position: 'absolute',
    borderRadius: 200,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  decorCircle1: {
    width: 120,
    height: 120,
    top: -30,
    right: -30,
  },
  decorCircle2: {
    width: 70,
    height: 70,
    bottom: 10,
    left: -20,
  },
  yearTabs: {
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  yearTabRow: {
    flexDirection: 'row',
    gap: 8,
  },
  yearTab: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  yearTabText: {
    fontSize: 13,
    fontWeight: '600',
  },
  list: {
    flex: 1,
    paddingHorizontal: 20,
  },
  chartCard: {
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 18,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  chartTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  chartSubtitle: {
    fontSize: 12,
    marginBottom: 14,
  },
  listTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 14,
  },
});

export default HistoryScreen;
