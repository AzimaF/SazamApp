import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, Modal, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform, ScrollView, Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { formatDateFull } from '../utils/formatters';

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

const InlineDatePicker = ({ value, onChange, accentColor, theme }) => {
  const selectedDate = value ? new Date(value) : new Date();
  const [viewYear, setViewYear] = useState(selectedDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(selectedDate.getMonth());
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (value) {
      const d = new Date(value);
      if (!isNaN(d.getTime())) {
        setViewYear(d.getFullYear());
        setViewMonth(d.getMonth());
      }
    }
  }, [value]);

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < firstDayOfMonth; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const changeMonth = (delta) => {
    let m = viewMonth + delta;
    let y = viewYear;
    if (m > 11) { m = 0; y++; }
    if (m < 0) { m = 11; y--; }
    setViewMonth(m);
    setViewYear(y);
  };

  const selectDay = (day) => {
    const picked = new Date(viewYear, viewMonth, day, 12, 0, 0);
    onChange(picked.toISOString());
    setExpanded(false);
  };

  const selectToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    onChange(now.toISOString());
    setExpanded(false);
  };

  const isSameDay = (day) =>
    day &&
    selectedDate.getDate() === day &&
    selectedDate.getMonth() === viewMonth &&
    selectedDate.getFullYear() === viewYear;

  return (
    <View>
      <TouchableOpacity
        style={[
          styles.dateTrigger,
          { backgroundColor: theme.background, borderColor: accentColor || theme.primary },
        ]}
        onPress={() => setExpanded((prev) => !prev)}
        activeOpacity={0.75}
      >
        <Ionicons name="calendar-outline" size={20} color={accentColor || theme.primary} />
        <Text style={[styles.dateTriggerText, { color: theme.text }]}>
          {formatDateFull(selectedDate)}
        </Text>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={theme.textSecondary}
        />
      </TouchableOpacity>

      {expanded && (
        <View style={[styles.calendarBox, { backgroundColor: theme.background, borderColor: theme.border }]}>
          <View style={styles.calendarHeader}>
            <TouchableOpacity onPress={() => changeMonth(-1)} style={styles.calNavBtn}>
              <Ionicons name="chevron-back" size={18} color={theme.text} />
            </TouchableOpacity>
            <Text style={[styles.calMonthTitle, { color: theme.text }]}>
              {MONTH_NAMES[viewMonth]} {viewYear}
            </Text>
            <TouchableOpacity onPress={() => changeMonth(1)} style={styles.calNavBtn}>
              <Ionicons name="chevron-forward" size={18} color={theme.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.weekdayRow}>
            {WEEKDAYS.map((w) => (
              <Text key={w} style={[styles.weekdayLabel, { color: theme.textSecondary }]}>
                {w}
              </Text>
            ))}
          </View>

          <View style={styles.daysGrid}>
            {cells.map((day, idx) => {
              const active = isSameDay(day);
              return (
                <TouchableOpacity
                  key={idx}
                  disabled={!day}
                  style={[
                    styles.dayCell,
                    active && { backgroundColor: accentColor || theme.primary, borderRadius: 10 },
                  ]}
                  onPress={() => selectDay(day)}
                >
                  <Text
                    style={[
                      styles.dayCellText,
                      { color: active ? '#FFFFFF' : theme.text },
                      !day && { opacity: 0 },
                    ]}
                  >
                    {day || ''}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity onPress={selectToday} style={styles.todayBtn}>
            <Text style={[styles.todayBtnText, { color: accentColor || theme.primary }]}>
              Pilih Hari Ini
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const formatThousands = (val) => {
  const digits = String(val || '').replace(/\D/g, '');
  if (!digits) return '';
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

const stripNonDigits = (val) => String(val || '').replace(/\D/g, '');

const InputModal = ({
  visible,
  onClose,
  onSubmit,
  title,
  fields = [],
  gradient,
  initialValues = null,
}) => {
  const { theme } = useTheme();
  const [values, setValues] = useState({});

  useEffect(() => {
    if (visible) {
      const defaults = {};
      fields.forEach((f) => {
        if (initialValues && initialValues[f.key] !== undefined && initialValues[f.key] !== null) {
          defaults[f.key] =
            f.keyboardType === 'numeric'
              ? formatThousands(initialValues[f.key])
              : String(initialValues[f.key]);
        } else if (f.type === 'date') {
          defaults[f.key] = new Date().toISOString();
        } else {
          defaults[f.key] = '';
        }
      });
      setValues(defaults);
    }
  }, [visible, initialValues]);

  const handleSubmit = () => {
    const hasEmpty = fields.some((f) => {
      if (!f.required) return false;
      const raw = f.keyboardType === 'numeric' ? stripNonDigits(values[f.key]) : String(values[f.key] || '').trim();
      return !raw;
    });
    if (hasEmpty) return;

    const cleaned = { ...values };
    fields.forEach((f) => {
      if (f.keyboardType === 'numeric') {
        cleaned[f.key] = stripNonDigits(values[f.key]);
      }
    });

    onSubmit(cleaned);
    setValues({});
    onClose();
  };

  const handleClose = () => {
    setValues({});
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
    >
      <Pressable style={[styles.overlay, { backgroundColor: theme.overlay }]} onPress={handleClose}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardView}
        >
          <Pressable style={[styles.container, { backgroundColor: theme.surface }]} onPress={(e) => e.stopPropagation()}>
            {/* Header */}
            <LinearGradient
              colors={gradient || theme.gradientPrimary}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.header}
            >
              <Text style={styles.headerTitle}>{title}</Text>
              <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                <Ionicons name="close" size={24} color="#FFF" />
              </TouchableOpacity>
            </LinearGradient>

            {/* Form */}
            <ScrollView
              style={styles.form}
              contentContainerStyle={styles.formContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {fields.map((field) => (
                <View key={field.key} style={styles.fieldContainer}>
                  <Text style={[styles.label, { color: theme.textSecondary }]}>
                    {field.label} {field.required && <Text style={{ color: theme.danger }}>*</Text>}
                  </Text>

                  {field.type === 'date' ? (
                    <InlineDatePicker
                      value={values[field.key]}
                      onChange={(iso) => setValues({ ...values, [field.key]: iso })}
                      accentColor={gradient ? gradient[0] : theme.primary}
                      theme={theme}
                    />
                  ) : (
                    <View style={[styles.inputWrapper, {
                      backgroundColor: theme.background,
                      borderColor: values[field.key] ? theme.primary : theme.border,
                    }]}>
                      {field.icon && (
                        <Ionicons
                          name={field.icon}
                          size={20}
                          color={values[field.key] ? theme.primary : theme.textTertiary}
                          style={styles.inputIcon}
                        />
                      )}
                      <TextInput
                        style={[styles.input, { color: theme.text }]}
                        placeholder={field.placeholder}
                        placeholderTextColor={theme.textTertiary}
                        keyboardType={field.keyboardType || 'default'}
                        value={values[field.key] || ''}
                        onChangeText={(text) =>
                          setValues({
                            ...values,
                            [field.key]: field.keyboardType === 'numeric' ? formatThousands(text) : text,
                          })
                        }
                        multiline={field.multiline}
                        numberOfLines={field.multiline ? 3 : 1}
                      />
                    </View>
                  )}
                </View>
              ))}
            </ScrollView>

            {/* Submit Button */}
            <View style={styles.footer}>
              <TouchableOpacity onPress={handleClose} style={[styles.cancelButton, { borderColor: theme.border }]}>
                <Text style={[styles.cancelText, { color: theme.textSecondary }]}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSubmit} style={styles.submitWrapper}>
                <LinearGradient
                  colors={gradient || theme.gradientPrimary}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.submitButton}
                >
                  <Ionicons name="checkmark" size={20} color="#FFF" />
                  <Text style={styles.submitText}>Simpan</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-start',
    paddingTop: 52,
    paddingHorizontal: 14,
  },
  keyboardView: {
    width: '100%',
    maxHeight: '88%',
  },
  container: {
    borderRadius: 24,
    maxHeight: '100%',
    overflow: 'hidden',
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  form: {
    paddingHorizontal: 24,
  },
  formContent: {
    paddingTop: 20,
    paddingBottom: 12,
  },
  fieldContainer: {
    marginBottom: 18,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  dateTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 10,
  },
  dateTriggerText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
  },
  calendarBox: {
    marginTop: 10,
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  calNavBtn: {
    padding: 6,
  },
  calMonthTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  weekdayLabel: {
    width: '14.28%',
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '600',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCellText: {
    fontSize: 13,
    fontWeight: '600',
  },
  todayBtn: {
    alignSelf: 'center',
    marginTop: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  todayBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 14,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingTop: 14,
    paddingBottom: 24,
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '600',
  },
  submitWrapper: {
    flex: 2,
    borderRadius: 14,
    overflow: 'hidden',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
  },
  submitText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

export default InputModal;
