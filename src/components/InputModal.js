import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, Modal, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform, ScrollView, Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

const getTodayName = () => {
  const map = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  return map[new Date().getDay()];
};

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
          defaults[f.key] = String(initialValues[f.key]);
        } else if (f.type === 'day') {
          defaults[f.key] = getTodayName();
        } else {
          defaults[f.key] = '';
        }
      });
      setValues(defaults);
    }
  }, [visible, initialValues]);

  const handleSubmit = () => {
    const hasEmpty = fields.some((f) => f.required && !String(values[f.key] || '').trim());
    if (hasEmpty) return;
    onSubmit(values);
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
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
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
            <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
              {fields.map((field) => (
                <View key={field.key} style={styles.fieldContainer}>
                  <Text style={[styles.label, { color: theme.textSecondary }]}>
                    {field.label} {field.required && <Text style={{ color: theme.danger }}>*</Text>}
                  </Text>

                  {field.type === 'day' ? (
                    <View style={styles.dayGrid}>
                      {DAYS.map((dayName) => {
                        const isSelected = values[field.key] === dayName;
                        return (
                          <TouchableOpacity
                            key={dayName}
                            style={[
                              styles.dayChip,
                              {
                                backgroundColor: isSelected
                                  ? (gradient ? gradient[0] : theme.primary)
                                  : theme.background,
                                borderColor: isSelected
                                  ? (gradient ? gradient[0] : theme.primary)
                                  : theme.border,
                              },
                            ]}
                            onPress={() => setValues({ ...values, [field.key]: dayName })}
                            activeOpacity={0.7}
                          >
                            <Text
                              style={[
                                styles.dayChipText,
                                { color: isSelected ? '#FFFFFF' : theme.text },
                              ]}
                            >
                              {dayName}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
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
                        onChangeText={(text) => setValues({ ...values, [field.key]: text })}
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
    justifyContent: 'flex-end',
  },
  keyboardView: {
    justifyContent: 'flex-end',
  },
  container: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '88%',
    overflow: 'hidden',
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
    paddingTop: 20,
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
  dayGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dayChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  dayChipText: {
    fontSize: 13,
    fontWeight: '600',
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
    paddingVertical: 20,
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
