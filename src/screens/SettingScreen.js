import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Switch, Image, Alert, StatusBar, TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../context/ThemeContext';
import { useData } from '../context/DataContext';
import { APP_VERSION } from '../utils/constants';

const SettingScreen = () => {
  const { theme, isDark, toggleTheme } = useTheme();
  const { profileImage, userName, updateProfileImage, updateUserName } = useData();
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(userName);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Izin Diperlukan', 'Izinkan akses ke galeri untuk mengubah foto profil.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      updateProfileImage(result.assets[0].uri);
    }
  };

  const handleSaveName = () => {
    if (tempName.trim()) {
      updateUserName(tempName.trim());
    }
    setIsEditingName(false);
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
        <Text style={styles.headerTitle}>Pengaturan</Text>
        <Text style={styles.headerSubtitle}>Personalisasi aplikasi Anda</Text>

        <View style={[styles.decorCircle, styles.decorCircle1]} />
        <View style={[styles.decorCircle, styles.decorCircle2]} />
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Section */}
        <View style={[styles.profileCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <TouchableOpacity onPress={pickImage} activeOpacity={0.8}>
            <View style={styles.avatarContainer}>
              {profileImage ? (
                <Image source={{ uri: profileImage }} style={styles.avatar} />
              ) : (
                <LinearGradient
                  colors={theme.gradientPrimary}
                  style={styles.avatarPlaceholder}
                >
                  <Ionicons name="person" size={40} color="rgba(255,255,255,0.9)" />
                </LinearGradient>
              )}
              <View style={[styles.editBadge, { backgroundColor: theme.primary }]}>
                <Ionicons name="camera" size={14} color="#FFF" />
              </View>
            </View>
          </TouchableOpacity>

          {isEditingName ? (
            <View style={styles.nameEditContainer}>
              <TextInput
                style={[styles.nameInput, { color: theme.text, borderColor: theme.primary, backgroundColor: theme.background }]}
                value={tempName}
                onChangeText={setTempName}
                autoFocus
                onSubmitEditing={handleSaveName}
                placeholder="Masukkan username"
                placeholderTextColor={theme.textTertiary}
              />
              <View style={styles.nameEditActions}>
                <TouchableOpacity
                  onPress={() => setIsEditingName(false)}
                  style={[styles.nameActionBtn, { borderColor: theme.border, borderWidth: 1 }]}
                >
                  <Text style={[styles.nameActionText, { color: theme.textSecondary }]}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleSaveName}
                  style={[styles.nameActionBtn, { backgroundColor: theme.primary }]}
                >
                  <Text style={[styles.nameActionText, { color: '#FFFFFF' }]}>Simpan</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity onPress={() => { setTempName(userName); setIsEditingName(true); }}>
              <Text style={[styles.profileName, { color: theme.text }]}>{userName}</Text>
              <Text style={[styles.editNameHint, { color: theme.primary }]}>
                Tap untuk ubah username
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Settings List */}
        <View style={[styles.settingsSection, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>TAMPILAN</Text>

          {/* Dark Mode */}
          <View style={[styles.settingItem, { borderBottomColor: theme.divider }]}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: isDark ? '#A29BFE20' : '#6C5CE720' }]}>
                <Ionicons name={isDark ? 'moon' : 'sunny'} size={22} color={theme.primary} />
              </View>
              <View>
                <Text style={[styles.settingTitle, { color: theme.text }]}>Mode Gelap</Text>
                <Text style={[styles.settingSubtitle, { color: theme.textSecondary }]}>
                  {isDark ? 'Mode gelap aktif' : 'Mode terang aktif'}
                </Text>
              </View>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: theme.border, true: theme.primary + '60' }}
              thumbColor={isDark ? theme.primary : '#f4f3f4'}
            />
          </View>

          {/* Edit Username */}
          <TouchableOpacity
            style={[styles.settingItem, { borderBottomColor: theme.divider }]}
            onPress={() => {
              setTempName(userName);
              setIsEditingName(true);
            }}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#6C5CE720' }]}>
                <Ionicons name="person-outline" size={22} color="#6C5CE7" />
              </View>
              <View>
                <Text style={[styles.settingTitle, { color: theme.text }]}>Ubah Username</Text>
                <Text style={[styles.settingSubtitle, { color: theme.textSecondary }]}>
                  Saat ini: {userName}
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={theme.textTertiary} />
          </TouchableOpacity>

          {/* Profile Photo */}
          <TouchableOpacity
            style={[styles.settingItem, { borderBottomWidth: 0 }]}
            onPress={pickImage}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#00B89420' }]}>
                <Ionicons name="image" size={22} color="#00B894" />
              </View>
              <View>
                <Text style={[styles.settingTitle, { color: theme.text }]}>Ganti Foto Profil</Text>
                <Text style={[styles.settingSubtitle, { color: theme.textSecondary }]}>
                  Pilih foto dari galeri
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={theme.textTertiary} />
          </TouchableOpacity>
        </View>

        {/* App Info */}
        <View style={[styles.settingsSection, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>TENTANG</Text>

          <View style={[styles.settingItem, { borderBottomColor: theme.divider }]}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#0984E320' }]}>
                <Ionicons name="information-circle" size={22} color="#0984E3" />
              </View>
              <View>
                <Text style={[styles.settingTitle, { color: theme.text }]}>Versi Aplikasi</Text>
                <Text style={[styles.settingSubtitle, { color: theme.textSecondary }]}>
                  SazamApp v{APP_VERSION}
                </Text>
              </View>
            </View>
          </View>

          <View style={[styles.settingItem, { borderBottomWidth: 0 }]}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#E1705520' }]}>
                <Ionicons name="heart" size={22} color="#E17055" />
              </View>
              <View>
                <Text style={[styles.settingTitle, { color: theme.text }]}>Dibuat dengan ❤️</Text>
                <Text style={[styles.settingSubtitle, { color: theme.textSecondary }]}>
                  SazamApp — Pencatatan Keuangan
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={{ height: 40 }} />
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
  profileCard: {
    alignItems: 'center',
    padding: 28,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  avatarContainer: {
    marginBottom: 16,
    position: 'relative',
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 3,
    borderColor: 'rgba(108, 92, 231, 0.3)',
  },
  avatarPlaceholder: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  profileName: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  editNameHint: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
  },
  nameEditContainer: {
    width: '100%',
    paddingHorizontal: 10,
  },
  nameInput: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  nameEditActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginTop: 12,
  },
  nameActionBtn: {
    paddingHorizontal: 20,
    paddingVertical: 9,
    borderRadius: 10,
  },
  nameActionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  settingsSection: {
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 20,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 8,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  settingSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
});

export default SettingScreen;
