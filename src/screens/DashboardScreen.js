import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useData } from '../context/DataContext';
import { formatCurrency } from '../utils/formatters';
import SummaryCard from '../components/SummaryCard';
import TransactionCard from '../components/TransactionCard';
import EmptyState from '../components/EmptyState';

const DashboardScreen = ({ navigation }) => {
  const { theme } = useTheme();
  const {
    transactions, totalIncome, totalExpense, balance,
    totalSavings, totalDebts, totalReceivables, totalInvestments,
    profileImage, userName, hideAmounts, toggleHideAmounts, deleteTransaction,
  } = useData();

  const recentTransactions = transactions.slice(0, 7);

  const quickAccess = [
    { icon: 'calendar', label: 'History', color: '#6C5CE7', screen: 'History' },
    { icon: 'bar-chart', label: 'Investasi', color: '#0984E3', screen: 'Collection', params: { type: 'investment' } },
    { icon: 'people', label: 'Piutang', color: '#FDCB6E', screen: 'Collection', params: { type: 'receivable' } },
    { icon: 'alert-circle', label: 'Hutang', color: '#E17055', screen: 'Collection', params: { type: 'debt' } },
    { icon: 'wallet', label: 'Tabungan', color: '#00B894', screen: 'Collection', params: { type: 'savings' } },
    { icon: 'document-text', label: 'Laporan', color: '#00CEC9', screen: 'Report' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.statusBar} />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient
          colors={theme.gradientPrimary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <View style={styles.headerLeft}>
              <Text style={styles.greeting}>Halo, 👋</Text>
              <Text style={styles.userName}>{userName}</Text>
            </View>
            <TouchableOpacity onPress={() => navigation.navigate('SettingTab')}>
              {profileImage ? (
                <Image source={{ uri: profileImage }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Ionicons name="person" size={26} color="rgba(255,255,255,0.8)" />
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Balance Card */}
          <View style={styles.balanceCard}>
            <View style={styles.balanceHeaderRow}>
              <Text style={styles.balanceLabel}>Saldo Total</Text>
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
            <Text style={styles.balanceAmount}>
              {hideAmounts ? 'Rp ••••••' : formatCurrency(balance)}
            </Text>
            <View style={styles.balanceRow}>
              <View style={styles.balanceItem}>
                <View style={[styles.balanceDot, { backgroundColor: '#55EFC4' }]} />
                <Text style={styles.balanceItemLabel}>Pemasukan</Text>
                <Text style={styles.balanceItemAmount}>
                  {hideAmounts ? 'Rp ••••••' : formatCurrency(totalIncome)}
                </Text>
              </View>
              <View style={styles.balanceDivider} />
              <View style={styles.balanceItem}>
                <View style={[styles.balanceDot, { backgroundColor: '#FF7675' }]} />
                <Text style={styles.balanceItemLabel}>Pengeluaran</Text>
                <Text style={styles.balanceItemAmount}>
                  {hideAmounts ? 'Rp ••••••' : formatCurrency(totalExpense)}
                </Text>
              </View>
            </View>
          </View>

          {/* Decorative elements */}
          <View style={[styles.decorCircle, styles.decorCircle1]} />
          <View style={[styles.decorCircle, styles.decorCircle2]} />
          <View style={[styles.decorCircle, styles.decorCircle3]} />
        </LinearGradient>

        {/* Summary Cards */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Ringkasan Keuangan</Text>
          <View style={styles.summaryRow}>
            <SummaryCard
              title="Tabungan"
              amount={totalSavings}
              icon="wallet"
              gradient={['#00B894', '#55EFC4']}
              hidden={hideAmounts}
              onPress={() => navigation.navigate('Collection', { type: 'savings' })}
            />
            <View style={{ width: 12 }} />
            <SummaryCard
              title="Investasi"
              amount={totalInvestments}
              icon="bar-chart"
              gradient={['#0984E3', '#74B9FF']}
              hidden={hideAmounts}
              onPress={() => navigation.navigate('Collection', { type: 'investment' })}
            />
          </View>
          <View style={[styles.summaryRow, { marginTop: 12 }]}>
            <SummaryCard
              title="Hutang"
              amount={totalDebts}
              icon="alert-circle"
              gradient={['#E17055', '#FF7675']}
              subtitle="Belum lunas"
              hidden={hideAmounts}
              onPress={() => navigation.navigate('Collection', { type: 'debt' })}
            />
            <View style={{ width: 12 }} />
            <SummaryCard
              title="Piutang"
              amount={totalReceivables}
              icon="people"
              gradient={['#F39C12', '#FDCB6E']}
              subtitle="Belum lunas"
              hidden={hideAmounts}
              onPress={() => navigation.navigate('Collection', { type: 'receivable' })}
            />
          </View>
        </View>

        {/* Menu Lainnya */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Menu Lainnya</Text>
          <View style={styles.quickAccessGrid}>
            {quickAccess.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.quickAccessItem, { backgroundColor: theme.card, borderColor: theme.border }]}
                onPress={() => navigation.navigate(item.screen, item.params)}
                activeOpacity={0.7}
              >
                <View style={[styles.quickAccessIcon, { backgroundColor: item.color + '18' }]}>
                  <Ionicons name={item.icon} size={20} color={item.color} />
                </View>
                <Text style={[styles.quickAccessLabel, { color: theme.text }]} numberOfLines={1}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recent Transactions */}
        <View style={[styles.section, { paddingBottom: 30 }]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Transaksi Terbaru</Text>
            {transactions.length > 0 && (
              <TouchableOpacity onPress={() => navigation.navigate('History')}>
                <Text style={[styles.seeAll, { color: theme.primary }]}>Lihat Semua</Text>
              </TouchableOpacity>
            )}
          </View>

          {recentTransactions.length > 0 ? (
            recentTransactions.map((item) => (
              <TransactionCard
                key={item.id}
                item={item}
                onDelete={deleteTransaction}
              />
            ))
          ) : (
            <EmptyState
              icon="receipt-outline"
              title="Belum ada transaksi"
              subtitle="Mulai catat pemasukan dan pengeluaran Anda"
            />
          )}
        </View>
      </ScrollView>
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
    paddingBottom: 30,
    overflow: 'hidden',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  headerLeft: {},
  greeting: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 2,
  },
  userName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  avatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceCard: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  balanceHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  eyeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
  },
  balanceAmount: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  balanceItem: {
    flex: 1,
    flexDirection: 'column',
  },
  balanceDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 4,
  },
  balanceItemLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 2,
  },
  balanceItemAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  balanceDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginHorizontal: 16,
  },
  decorCircle: {
    position: 'absolute',
    borderRadius: 200,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  decorCircle1: {
    width: 180,
    height: 180,
    top: -40,
    right: -60,
  },
  decorCircle2: {
    width: 120,
    height: 120,
    bottom: 20,
    left: -40,
  },
  decorCircle3: {
    width: 60,
    height: 60,
    top: 60,
    right: 80,
  },
  section: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 14,
  },
  seeAll: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 14,
  },
  summaryRow: {
    flexDirection: 'row',
  },
  quickAccessGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  quickAccessItem: {
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 6,
    borderRadius: 16,
    borderWidth: 1,
    width: '31.5%',
  },
  quickAccessIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  quickAccessLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
});

export default DashboardScreen;
