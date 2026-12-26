import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useData } from '../context/DataContext';
import { formatCurrency } from '../utils/formatters';
import InputModal from '../components/InputModal';

const FinanceScreen = ({ navigation }) => {
  const { theme } = useTheme();
  const {
    totalSavings, totalDebts, totalReceivables, totalInvestments,
    addSaving, addDebt, addReceivable, addInvestment,
    savings, debts, receivables, investments,
  } = useData();
  const [modalType, setModalType] = useState(null);

  const categories = [
    {
      key: 'savings',
      icon: 'wallet',
      label: 'Tabungan',
      total: totalSavings,
      count: savings.length,
      gradient: ['#00B894', '#55EFC4'],
      color: '#00B894',
    },
    {
      key: 'debt',
      icon: 'alert-circle',
      label: 'Hutang',
      total: totalDebts,
      count: debts.filter(d => !d.isPaid).length,
      gradient: ['#E17055', '#FF7675'],
      color: '#E17055',
      subtitle: 'Belum lunas',
    },
    {
      key: 'receivable',
      icon: 'people',
      label: 'Piutang',
      total: totalReceivables,
      count: receivables.filter(r => !r.isPaid).length,
      gradient: ['#F39C12', '#FDCB6E'],
      color: '#F39C12',
      subtitle: 'Belum lunas',
    },
    {
      key: 'investment',
      icon: 'bar-chart',
      label: 'Investasi',
      total: totalInvestments,
      count: investments.length,
      gradient: ['#0984E3', '#74B9FF'],
      color: '#0984E3',
    },
  ];

  const getModalConfig = () => {
    switch (modalType) {
      case 'savings':
        return {
          title: 'Tambah Tabungan',
          gradient: ['#00B894', '#55EFC4'],
          fields: [
            { key: 'nominal', label: 'Nominal', placeholder: 'Contoh: 1000000', keyboardType: 'numeric', icon: 'cash-outline', required: true },
            { key: 'description', label: 'Deskripsi', placeholder: 'Contoh: Tabungan darurat', icon: 'document-text-outline', required: false },
          ],
          onSubmit: (values) => addSaving(values),
        };
      case 'debt':
        return {
          title: 'Tambah Hutang',
          gradient: ['#E17055', '#FF7675'],
          fields: [
            { key: 'nominal', label: 'Nominal', placeholder: 'Contoh: 500000', keyboardType: 'numeric', icon: 'cash-outline', required: true },
            { key: 'person', label: 'Orang', placeholder: 'Nama pemberi hutang', icon: 'person-outline', required: true },
          ],
          onSubmit: (values) => addDebt(values),
        };
      case 'receivable':
        return {
          title: 'Tambah Piutang',
          gradient: ['#F39C12', '#FDCB6E'],
          fields: [
            { key: 'nominal', label: 'Nominal', placeholder: 'Contoh: 200000', keyboardType: 'numeric', icon: 'cash-outline', required: true },
            { key: 'person', label: 'Orang', placeholder: 'Nama peminjam', icon: 'person-outline', required: true },
          ],
          onSubmit: (values) => addReceivable(values),
        };
      case 'investment':
        return {
          title: 'Tambah Investasi',
          gradient: ['#0984E3', '#74B9FF'],
          fields: [
            { key: 'nominal', label: 'Nominal', placeholder: 'Contoh: 5000000', keyboardType: 'numeric', icon: 'cash-outline', required: true },
            { key: 'description', label: 'Deskripsi', placeholder: 'Contoh: Saham BBCA', icon: 'document-text-outline', required: false },
          ],
          onSubmit: (values) => addInvestment(values),
        };
      default:
        return null;
    }
  };

  const modalConfig = getModalConfig();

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
        <Text style={styles.headerTitle}>Input Keuangan</Text>
        <Text style={styles.headerSubtitle}>Kelola tabungan, hutang, piutang, dan investasi</Text>

        <View style={[styles.decorCircle, styles.decorCircle1]} />
        <View style={[styles.decorCircle, styles.decorCircle2]} />
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Category Cards */}
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat.key}
            style={[styles.categoryCard, { backgroundColor: theme.card, borderColor: theme.border }]}
            onPress={() => navigation.navigate('Collection', { type: cat.key })}
            activeOpacity={0.7}
          >
            <View style={styles.categoryLeft}>
              <View style={[styles.categoryIcon, { backgroundColor: cat.color + '18' }]}>
                <Ionicons name={cat.icon} size={28} color={cat.color} />
              </View>
              <View style={styles.categoryInfo}>
                <Text style={[styles.categoryLabel, { color: theme.text }]}>{cat.label}</Text>
                <Text style={[styles.categoryCount, { color: theme.textSecondary }]}>
                  {cat.count} item{cat.subtitle ? ` • ${cat.subtitle}` : ''}
                </Text>
              </View>
            </View>

            <View style={styles.categoryRight}>
              <Text style={[styles.categoryTotal, { color: cat.color }]}>
                {formatCurrency(cat.total)}
              </Text>
              <TouchableOpacity
                style={[styles.addButton]}
                onPress={(e) => {
                  e.stopPropagation();
                  setModalType(cat.key);
                }}
              >
                <LinearGradient
                  colors={cat.gradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.addButtonGradient}
                >
                  <Ionicons name="add" size={18} color="#FFF" />
                  <Text style={styles.addButtonText}>Tambah</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))}

        {/* Total Overview */}
        <View style={[styles.overviewCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.overviewTitle, { color: theme.text }]}>Ringkasan</Text>
          <View style={styles.overviewRow}>
            <View style={styles.overviewItem}>
              <View style={[styles.overviewDot, { backgroundColor: '#00B894' }]} />
              <Text style={[styles.overviewLabel, { color: theme.textSecondary }]}>Tabungan</Text>
              <Text style={[styles.overviewAmount, { color: theme.text }]}>{formatCurrency(totalSavings)}</Text>
            </View>
            <View style={styles.overviewItem}>
              <View style={[styles.overviewDot, { backgroundColor: '#0984E3' }]} />
              <Text style={[styles.overviewLabel, { color: theme.textSecondary }]}>Investasi</Text>
              <Text style={[styles.overviewAmount, { color: theme.text }]}>{formatCurrency(totalInvestments)}</Text>
            </View>
          </View>
          <View style={[styles.overviewDivider, { backgroundColor: theme.divider }]} />
          <View style={styles.overviewRow}>
            <View style={styles.overviewItem}>
              <View style={[styles.overviewDot, { backgroundColor: '#E17055' }]} />
              <Text style={[styles.overviewLabel, { color: theme.textSecondary }]}>Hutang</Text>
              <Text style={[styles.overviewAmount, { color: theme.text }]}>{formatCurrency(totalDebts)}</Text>
            </View>
            <View style={styles.overviewItem}>
              <View style={[styles.overviewDot, { backgroundColor: '#F39C12' }]} />
              <Text style={[styles.overviewLabel, { color: theme.textSecondary }]}>Piutang</Text>
              <Text style={[styles.overviewAmount, { color: theme.text }]}>{formatCurrency(totalReceivables)}</Text>
            </View>
          </View>
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* Input Modal */}
      {modalConfig && (
        <InputModal
          visible={!!modalType}
          onClose={() => setModalType(null)}
          onSubmit={modalConfig.onSubmit}
          title={modalConfig.title}
          fields={modalConfig.fields}
          gradient={modalConfig.gradient}
        />
      )}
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
    bottom: -20,
    left: -20,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  categoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryLabel: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 3,
  },
  categoryCount: {
    fontSize: 12,
  },
  categoryRight: {
    alignItems: 'flex-end',
  },
  categoryTotal: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 8,
  },
  addButton: {
    borderRadius: 10,
    overflow: 'hidden',
  },
  addButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    gap: 4,
  },
  addButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  overviewCard: {
    padding: 20,
    borderRadius: 18,
    borderWidth: 1,
    marginTop: 6,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  overviewTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 16,
  },
  overviewRow: {
    flexDirection: 'row',
    gap: 16,
  },
  overviewItem: {
    flex: 1,
    paddingVertical: 4,
  },
  overviewDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 6,
  },
  overviewLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  overviewAmount: {
    fontSize: 15,
    fontWeight: '700',
  },
  overviewDivider: {
    height: 1,
    marginVertical: 12,
  },
});

export default FinanceScreen;
