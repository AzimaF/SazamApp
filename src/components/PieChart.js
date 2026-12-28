import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { G, Circle } from 'react-native-svg';
import { useTheme } from '../context/ThemeContext';
import { formatCurrency } from '../utils/formatters';

const PieChart = ({
  data = [],
  size = 136,
  strokeWidth = 24,
  hideValues = false,
  emptyText = 'Belum ada data',
}) => {
  const { theme } = useTheme();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  const total = data.reduce((sum, item) => sum + (item.value > 0 ? item.value : 0), 0);

  let cumulativePercent = 0;

  return (
    <View style={styles.container}>
      <View style={[styles.chartWrapper, { width: size, height: size }]}>
        <Svg width={size} height={size}>
          <G rotation="-90" origin={`${center}, ${center}`}>
            {total === 0 ? (
              <Circle
                cx={center}
                cy={center}
                r={radius}
                stroke={theme.border}
                strokeWidth={strokeWidth}
                fill="transparent"
              />
            ) : (
              data.map((item, index) => {
                if (!item.value || item.value <= 0) return null;
                const percent = item.value / total;
                const strokeDasharray = `${percent * circumference} ${circumference}`;
                const strokeDashoffset = -cumulativePercent * circumference;
                cumulativePercent += percent;

                return (
                  <Circle
                    key={index}
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke={item.color}
                    strokeWidth={strokeWidth}
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="butt"
                    fill="transparent"
                  />
                );
              })
            )}
          </G>
        </Svg>

        <View style={styles.centerTextWrapper}>
          <Text style={[styles.centerPercent, { color: theme.text }]}>
            {total === 0 ? '0%' : '100%'}
          </Text>
          <Text style={[styles.centerSub, { color: theme.textSecondary }]}>
            {total === 0 ? emptyText : 'Total'}
          </Text>
        </View>
      </View>

      <View style={styles.legend}>
        {data.map((item, index) => {
          const percent = total > 0 ? ((item.value / total) * 100).toFixed(1) : '0.0';
          return (
            <View key={index} style={styles.legendItem}>
              <View style={styles.legendHeader}>
                <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                <Text style={[styles.legendLabel, { color: theme.text }]} numberOfLines={1}>
                  {item.label}
                </Text>
                <Text style={[styles.legendPercent, { color: item.color }]}>
                  {percent}%
                </Text>
              </View>
              <Text style={[styles.legendAmount, { color: theme.textSecondary }]}>
                {hideValues ? 'Rp ••••••' : formatCurrency(item.value)}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  chartWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerTextWrapper: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  centerPercent: {
    fontSize: 16,
    fontWeight: '800',
  },
  centerSub: {
    fontSize: 10,
    textAlign: 'center',
  },
  legend: {
    flex: 1,
    gap: 8,
  },
  legendItem: {
    gap: 2,
  },
  legendHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  legendLabel: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
  },
  legendPercent: {
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 6,
  },
  legendAmount: {
    fontSize: 11,
    paddingLeft: 14,
  },
});

export default PieChart;
