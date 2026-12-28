import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useData } from '../context/DataContext';
import { formatCurrency } from '../utils/formatters';
import { CATEGORY_LABELS } from '../utils/constants';
import FinanceCard from '../components/FinanceCard';
import InputModal from '../components/InputModal';
import EmptyState from '../components/EmptyState';

const CollectionScreen = ({ route, navigation }) => {
  const { type } = route.params;
  const { theme } = useTheme();
  const {
    savings, debts, receivables, investments,
    addSaving, addDebt, addReceivable, addInvestment,
    updateSaving, updateDebt, updateReceivable, updateInvestment,
    deleteSaving, deleteDebt, deleteReceivable, deleteInvestment,
    toggleDebtPaid, toggleReceivablePaid,
    totalSavings, totalDebts, totalReceivables, totalInvestments,
    hideAmounts, toggleHideAmounts,
  } = useData();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const config = useMemo(() => {
    switch (type) {
      case 'savings':
        return {
          label: 'Tabungan',
          icon: 'wallet',
          color: '#00B894',
          gradient: ['#00B894', '#55EFC4'],
          data: savings,
          total: totalSavings,
          onDelete: deleteSaving,
          onAdd: addSaving,
          onUpdate: updateSaving,
          fields: [
            { key: 'nominal', label: 'Nominal', placeholder: 'Contoh: 1000000', keyboardType: 'numeric', icon: 'cash-outline', required: true },
            { key: 'description', label: 'Deskripsi', placeholder: 'Contoh: Tabungan darurat', icon: 'document-text-outline' },
          ],
        };
      case 'debt':
        return {
          label: 'Hutang',
          icon: 'alert-circle',
          color: '#E17055',
          gradient: ['#E17055', '#FF7675'],
          data: debts,
          total: totalDebts,
          onDelete: deleteDebt,
          onAdd: addDebt,
          onUpdate: updateDebt,
          onTogglePaid: toggleDebtPaid,
          fields: [
            { key: 'nominal', label: 'Nominal', placeholder: 'Contoh: 500000', keyboardType: 'numeric', icon: 'cash-outline', required: true },
            { key: 'person', label: 'Orang', placeholder: 'Nama pemberi hutang', icon: 'person-outline', required: true },
            { key: 'date', label: 'Tanggal', type: 'date', required: true },
          ],
        };
      case 'receivable':
        return {
          label: 'Piutang',
          icon: 'people',
          color: '#F39C12',
          gradient: ['#F39C12', '#FDCB6E'],
          data: receivables,
          total: totalReceivables,
          onDelete: deleteReceivable,
          onAdd: addReceivable,
          onUpdate: updateReceivable,
          onTogglePaid: toggleReceivablePaid,
          fields: [
            { key: 'nominal', label: 'Nominal', placeholder: 'Contoh: 200000', keyboardType: 'numeric', icon: 'cash-outline', required: true },
            { key: 'person', label: 'Orang', placeholder: 'Nama peminjam', icon: 'person-outline', required: true },
            { key: 'date', label: 'Tanggal', type: 'date', required: true },
          ],
        };
      case 'investment':
        return {
          label: 'Investasi',
          icon: 'bar-chart',
          color: '#0984E3',
          gradient: ['#0984E3', '#74B9FF'],
          data: investments,
          total: totalInvestments,
          onDelete: deleteInvestment,
          onAdd: addInvestment,
          onUpdate: updateInvestment,
          fields: [
            { key: 'nominal', label: 'Nominal', placeholder: 'Contoh: 5000000', keyboardType: 'numeric', icon: 'cash-outline', required: true },
            { key: 'description', label: 'Deskripsi', placeholder: 'Contoh: Saham BBCA', icon: 'document-text-outline' },
          ],
        };
      default:
        return { label: '', icon: 'list', color: '#6C5CE7', gradient: ['#6C5CE7', '#A29BFE'], data: [], total: 0, fields: [] };
    }
  }, [type, savings, debts, receivables, investments]);

  const unpaidCount = config.data.filter(d => d.isPaid === false).length;
  const paidCount = config.data.filter(d => d.isPaid === true).length;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <LinearGradient
        colors={config.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Kumpulan {config.label}</Text>
          <TouchableOpacity onPress={toggleHideAmounts} style={styles.backButton}>
            <Ionicons
              name={hideAmounts ? 'eye-off-outline' : 'eye-outline'}
              size={22}
              color="#FFF"
            />
          </TouchableOpacity>
        </View>

        <View style={styles.totalCard}>
          <View style={[styles.totalIcon, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
            <Ionicons name={config.icon} size={32} color="#FFF" />
          </View>
          <View>
            <Text style={styles.totalLabel}>Total {config.label}</Text>
            <Text style={styles.totalAmount}>
              {hideAmounts ? 'Rp ••••••' : formatCurrency(config.total)}
            </Text>
          </View>
        </View>

        {(type === 'debt' || type === 'receivable') && (
          <View style={styles.statusRow}>
            <View style={styles.statusItem}>
              <Text style={styles.statusCount}>{unpaidCount}</Text>
              <Text style={styles.statusLabel}>Belum Lunas</Text>
            </View>
            <View style={styles.statusDivider} />
            <View style={styles.statusItem}>
              <Text style={styles.statusCount}>{paidCount}</Text>
              <Text style={styles.statusLabel}>Sudah Lunas</Text>
            </View>
          </View>
        )}

        <View pointerEvents="none" style={[styles.decorCircle, styles.decorCircle1]} />
        <View pointerEvents="none" style={[styles.decorCircle, styles.decorCircle2]} />
      </LinearGradient>

      {/* List */}
      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        <View style={styles.listHeader}>
          <Text style={[styles.listTitle, { color: theme.text }]}>
            {config.data.length} Item
          </Text>
        </View>

        {config.data.length > 0 ? (
          config.data.map((item) => (
            <FinanceCard
              key={item.id}
              item={item}
              type={type}
              onEdit={(selected) => {
                setEditingItem(selected);
                setModalVisible(true);
              }}
              onDelete={config.onDelete}
              onTogglePaid={config.onTogglePaid}
            />
          ))
        ) : (
          <EmptyState
            icon={`${config.icon}-outline`}
            title={`Belum ada ${config.label.toLowerCase()}`}
            subtitle={`Tekan tombol + untuk menambah ${config.label.toLowerCase()}`}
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
          colors={config.gradient}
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
        onClose={() => {
          setModalVisible(false);
          setEditingItem(null);
        }}
        onSubmit={(values) => {
          if (editingItem && config.onUpdate) {
            config.onUpdate(editingItem.id, values);
            setEditingItem(null);
          } else if (config.onAdd) {
            config.onAdd(values);
          }
        }}
        title={editingItem ? `Edit ${config.label}` : `Tambah ${config.label}`}
        fields={config.fields}
        initialValues={editingItem}
        gradient={config.gradient}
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
  totalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 16,
    padding: 16,
    gap: 14,
    marginBottom: 12,
  },
  totalIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  totalLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 2,
  },
  totalAmount: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    padding: 12,
  },
  statusItem: {
    flex: 1,
    alignItems: 'center',
  },
  statusCount: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  statusLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
  },
  statusDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  decorCircle: {
    position: 'absolute',
    borderRadius: 200,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  decorCircle1: {
    width: 130,
    height: 130,
    top: -30,
    right: -40,
  },
  decorCircle2: {
    width: 70,
    height: 70,
    bottom: -10,
    left: -20,
  },
  list: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  listHeader: {
    marginBottom: 14,
  },
  listTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  fabWrapper: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    borderRadius: 30,
    elevation: 8,
    shadowColor: '#000',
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

export default CollectionScreen;
