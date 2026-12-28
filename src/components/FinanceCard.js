import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { formatCurrency, formatDate, formatDateFull } from '../utils/formatters';

const FinanceCard = ({ item, type, onEdit, onDelete, onTogglePaid, onPress }) => {
  const { theme } = useTheme();

  const getTypeConfig = () => {
    switch (type) {
      case 'savings':
        return { icon: 'wallet', color: theme.savings, label: 'Tabungan' };
      case 'debt':
        return { icon: 'alert-circle', color: theme.debt, label: 'Hutang' };
      case 'receivable':
        return { icon: 'people', color: theme.receivable, label: 'Piutang' };
      case 'investment':
        return { icon: 'bar-chart', color: theme.investment, label: 'Investasi' };
      default:
        return { icon: 'cash', color: theme.primary, label: '' };
    }
  };

  const config = getTypeConfig();
  const hasPerson = type === 'debt' || type === 'receivable';
  const hasPaidStatus = type === 'debt' || type === 'receivable';

  return (
    <TouchableOpacity
      style={[styles.card, {
        backgroundColor: theme.card,
        borderColor: item.isPaid ? theme.secondary + '40' : theme.border,
        opacity: item.isPaid ? 0.7 : 1,
      }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.iconContainer, { backgroundColor: config.color + '20' }]}>
        <Ionicons name={config.icon} size={26} color={config.color} />
      </View>

      <View style={styles.content}>
        <Text style={[styles.title, {
          color: theme.text,
          textDecorationLine: item.isPaid ? 'line-through' : 'none',
        }]} numberOfLines={1}>
          {hasPerson ? item.person : item.description || config.label}
        </Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          {item.day ? `${item.day}, ${formatDate(item.date)}` : formatDateFull(item.date)}
          {hasPerson && item.description ? ` • ${item.description}` : ''}
        </Text>
        {item.isPaid && (
          <View style={[styles.paidBadge, { backgroundColor: theme.secondary + '20' }]}>
            <Text style={[styles.paidText, { color: theme.secondary }]}>Lunas</Text>
          </View>
        )}
      </View>

      <View style={styles.actions}>
        <Text style={[styles.amount, { color: config.color }]}>
          {formatCurrency(item.nominal)}
        </Text>

        <View style={styles.buttonRow}>
          {hasPaidStatus && onTogglePaid && (
            <TouchableOpacity
              style={[styles.actionButton, {
                backgroundColor: item.isPaid ? theme.secondary + '20' : theme.primary + '20',
              }]}
              onPress={() => onTogglePaid(item.id)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons
                name={item.isPaid ? 'checkmark-circle' : 'checkmark-circle-outline'}
                size={18}
                color={item.isPaid ? theme.secondary : theme.primary}
              />
            </TouchableOpacity>
          )}

          {onEdit && (
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: theme.primary + '15' }]}
              onPress={() => onEdit(item)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="create-outline" size={16} color={theme.primary} />
            </TouchableOpacity>
          )}

          {onDelete && (
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: theme.danger + '15' }]}
              onPress={() => onDelete(item.id)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="trash-outline" size={16} color={theme.danger} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    marginBottom: 10,
    borderWidth: 1,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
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
  title: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
  },
  paidBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginTop: 4,
  },
  paidText: {
    fontSize: 11,
    fontWeight: '600',
  },
  actions: {
    alignItems: 'flex-end',
    marginLeft: 8,
  },
  amount: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 6,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 6,
  },
  actionButton: {
    padding: 6,
    borderRadius: 8,
  },
});

export default FinanceCard;
