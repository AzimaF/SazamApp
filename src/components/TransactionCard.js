import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { formatCurrency, formatRelativeDate } from '../utils/formatters';
import { CATEGORIES } from '../utils/constants';

const TransactionCard = ({ item, onDelete, onPress }) => {
  const { theme } = useTheme();
  const isIncome = item.type === CATEGORIES.INCOME;

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.iconContainer, {
        backgroundColor: isIncome ? theme.income + '20' : theme.expense + '20',
      }]}>
        <Ionicons
          name={isIncome ? 'arrow-down-circle' : 'arrow-up-circle'}
          size={28}
          color={isIncome ? theme.income : theme.expense}
        />
      </View>

      <View style={styles.content}>
        <Text style={[styles.description, { color: theme.text }]} numberOfLines={1}>
          {item.description || (isIncome ? 'Pemasukan' : 'Pengeluaran')}
        </Text>
        <Text style={[styles.date, { color: theme.textSecondary }]}>
          {formatRelativeDate(item.date)}
        </Text>
      </View>

      <View style={styles.amountContainer}>
        <Text style={[styles.amount, {
          color: isIncome ? theme.income : theme.expense,
        }]}>
          {isIncome ? '+' : '-'}{formatCurrency(item.nominal)}
        </Text>
      </View>

      {onDelete && (
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => onDelete(item.id)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="trash-outline" size={18} color={theme.danger} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 10,
    borderWidth: 1,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  description: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 3,
  },
  date: {
    fontSize: 12,
  },
  amountContainer: {
    alignItems: 'flex-end',
    marginLeft: 8,
  },
  amount: {
    fontSize: 15,
    fontWeight: '700',
  },
  deleteButton: {
    marginLeft: 10,
    padding: 4,
  },
});

export default TransactionCard;
