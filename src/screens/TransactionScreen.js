import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useData } from '../context/DataContext';
import { formatCurrency } from '../utils/formatters';
import { CATEGORIES } from '../utils/constants';
import TransactionCard from '../components/TransactionCard';
import InputModal from '../components/InputModal';
import EmptyState from '../components/EmptyState';

const TransactionScreen = ({ navigation }) => {
  const { theme } = useTheme();
  const {
    transactions, totalIncome, totalExpense,
    hideAmounts, toggleHideAmounts,
    addTransaction, updateTransaction, deleteTransaction,
  } = useData();
  const [activeTab, setActiveTab] = useState('expense');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const filteredTransactions = transactions.filter((t) =>
    activeTab === 'income' ? t.type === CATEGORIES.INCOME : t.type === CATEGORIES.EXPENSE
  );

  const incomeFields = [
    { key: 'nominal', label: 'Nominal', placeholder: 'Contoh: 5000000', keyboardType: 'numeric', icon: 'cash-outline', required: true },
    { key: 'description', label: 'Keterangan', placeholder: 'Contoh: Gaji bulanan', icon: 'document-text-outline', required: true },
    { key: 'date', label: 'Tanggal', type: 'date', required: true },
  ];

  const expenseFields = [
    { key: 'nominal', label: 'Nominal', placeholder: 'Contoh: 50000', keyboardType: 'numeric', icon: 'cash-outline', required: true },
    { key: 'description', label: 'Deskripsi', placeholder: 'Contoh: Makan siang', icon: 'document-text-outline', required: true },
    { key: 'date', label: 'Tanggal', type: 'date', required: true },
  ];

  const handleSubmit = (values) => {
    if (editingItem) {
      updateTransaction(editingItem.id, {
        nominal: values.nominal,
        description: values.description,
        date: values.date,
        day: '',
      });
      setEditingItem(null);
      return;
    }
    const type = activeTab === 'income' ? CATEGORIES.INCOME : CATEGORIES.EXPENSE;
    addTransaction(type, {
      nominal: values.nominal,
      description: values.description,
      date: values.date || new Date().toISOString(),
    });
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setEditingItem(null);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.statusBar} />

      {/* Header */}
      <LinearGradient
        colors={activeTab === 'income' ? theme.gradientSecondary : theme.gradientDanger}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Transaksi</Text>
        <Text style={styles.headerSubtitle}>
          {activeTab === 'income' ? 'Catat pemasukan Anda' : 'Catat pengeluaran Anda'}
        </Text>

        {/* Tab Toggle */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'expense' && styles.tabActive]}
            onPress={() => setActiveTab('expense')}
          >
            <Ionicons
              name="arrow-up-circle"
              size={18}
              color={activeTab === 'expense' ? '#E17055' : 'rgba(255,255,255,0.6)'}
            />
            <Text style={[styles.tabText, activeTab === 'expense' && styles.tabTextActive]}>
              Pengeluaran
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'income' && styles.tabActive]}
            onPress={() => setActiveTab('income')}
          >
            <Ionicons
              name="arrow-down-circle"
              size={18}
              color={activeTab === 'income' ? '#00B894' : 'rgba(255,255,255,0.6)'}
            />
            <Text style={[styles.tabText, activeTab === 'income' && styles.tabTextActive]}>
              Pemasukan
            </Text>
          </TouchableOpacity>
        </View>

        {/* Summary */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Total Pemasukan</Text>
            <Text style={styles.summaryAmount}>
              {hideAmounts ? 'Rp ••••••' : formatCurrency(totalIncome)}
            </Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Total Pengeluaran</Text>
            <Text style={styles.summaryAmount}>
              {hideAmounts ? 'Rp ••••••' : formatCurrency(totalExpense)}
            </Text>
          </View>
          <TouchableOpacity
            onPress={toggleHideAmounts}
            style={styles.eyeButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons
              name={hideAmounts ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color="rgba(255,255,255,0.85)"
            />
          </TouchableOpacity>
        </View>

        <View style={[styles.decorCircle, styles.decorCircle1]} />
        <View style={[styles.decorCircle, styles.decorCircle2]} />
      </LinearGradient>

      {/* Transaction List */}
      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        <View style={styles.listHeader}>
          <Text style={[styles.listTitle, { color: theme.text }]}>
            {activeTab === 'income' ? 'Daftar Pemasukan' : 'Daftar Pengeluaran'}
          </Text>
          <Text style={[styles.listCount, { color: theme.textSecondary }]}>
            {filteredTransactions.length} transaksi
          </Text>
        </View>

        {filteredTransactions.length > 0 ? (
          filteredTransactions.map((item) => (
            <TransactionCard
              key={item.id}
              item={item}
              onEdit={handleEdit}
              onDelete={deleteTransaction}
            />
          ))
        ) : (
          <EmptyState
            icon={activeTab === 'income' ? 'arrow-down-circle-outline' : 'arrow-up-circle-outline'}
            title={activeTab === 'income' ? 'Belum ada pemasukan' : 'Belum ada pengeluaran'}
            subtitle={`Tekan tombol + untuk menambah ${activeTab === 'income' ? 'pemasukan' : 'pengeluaran'}`}
          />
        )}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        style={styles.fabWrapper}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.85}
      >
        <LinearGradient
          colors={activeTab === 'income' ? ['#00B894', '#55EFC4'] : ['#E17055', '#FF7675']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.fab}
        >
          <Ionicons name="add" size={28} color="#FFF" />
        </LinearGradient>
      </TouchableOpacity>

      {/* Input Modal */}
      <InputModal
        visible={modalVisible}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
        title={
          editingItem
            ? (activeTab === 'income' ? 'Edit Pemasukan' : 'Edit Pengeluaran')
            : (activeTab === 'income' ? 'Tambah Pemasukan' : 'Tambah Pengeluaran')
        }
        fields={activeTab === 'income' ? incomeFields : expenseFields}
        initialValues={editingItem}
        gradient={activeTab === 'income' ? ['#00B894', '#55EFC4'] : ['#E17055', '#FF7675']}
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
    paddingBottom: 24,
    overflow: 'hidden',
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 20,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 14,
    padding: 4,
    marginBottom: 20,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 11,
    gap: 6,
  },
  tabActive: {
    backgroundColor: '#FFFFFF',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
  },
  tabTextActive: {
    color: '#2D3436',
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
  },
  summaryLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 4,
  },
  summaryAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  summaryDivider: {
    width: 1,
    height: 32,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginHorizontal: 14,
  },
  eyeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  decorCircle: {
    position: 'absolute',
    borderRadius: 200,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  decorCircle1: {
    width: 140,
    height: 140,
    top: -30,
    right: -40,
  },
  decorCircle2: {
    width: 80,
    height: 80,
    bottom: 10,
    left: -30,
  },
  list: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  listTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  listCount: {
    fontSize: 13,
  },
  fabWrapper: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    borderRadius: 30,
    elevation: 8,
    shadowColor: '#6C5CE7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  fab: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default TransactionScreen;
