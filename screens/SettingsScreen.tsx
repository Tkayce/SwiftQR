import React, { useEffect, useState } from 'react';
import { Alert, Linking, ScrollView, Switch, Text, TouchableOpacity, View } from 'react-native';
import { s } from 'react-native-wind';
import { useTheme } from '../contexts/ThemeContext';
import { triggerImpact } from '../utils/haptics';
import { AppSettings, getSettings, saveSettings } from '../utils/storage';

export const SettingsScreen = () => {
  const { colors, theme, themeMode, setThemeMode } = useTheme();
  const [settings, setSettingsState] = useState<AppSettings>({
    vibrationEnabled: true,
    soundEnabled: true,
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const data = await getSettings();
    setSettingsState(data);
  };

  const updateSetting = async (key: keyof AppSettings, value: boolean) => {
    const updated = { ...settings, [key]: value };
    setSettingsState(updated);
    await saveSettings({ [key]: value });
    await triggerImpact('light');
  };

  const handleThemeChange = async (mode: 'light' | 'dark' | 'system') => {
    await setThemeMode(mode);
    await triggerImpact('light');
  };

  const openURL = (url: string) => {
    Linking.openURL(url).catch(() => {
      Alert.alert('Error', 'Failed to open link');
    });
  };

  return (
    <ScrollView
      style={[s`flex-1`, { backgroundColor: colors.background }]}
      contentContainerStyle={s`p-6`}
    >
      {/* Header */}
      <View style={s`mb-6`}>
        <Text style={[s`text-3xl font-bold mb-2 mt-4`, { color: colors.text }]}>
          Settings
        </Text>
        <Text style={[s`text-base`, { color: colors.textSecondary }]}>
          Customize your experience
        </Text>
      </View>

      {/* Appearance Section */}
      <View style={s`mb-6`}>
        <Text style={[s`text-sm font-semibold mb-3 px-1`, { color: colors.textSecondary }]}>
          APPEARANCE
        </Text>
        <View style={[s`rounded-2xl overflow-hidden`, { backgroundColor: colors.surface }]}>
          {/* Dark Mode Toggle */}
          <View
            style={[
              s`flex-row items-center justify-between p-4`,
              {
                borderBottomWidth: 1,
                borderBottomColor: colors.border,
              },
            ]}
          >
            <View style={s`flex-row items-center flex-1`}>
              <Text style={s`text-2xl mr-3`}>{theme === 'dark' ? '🌙' : '☀️'}</Text>
              <View style={s`flex-1`}>
                <Text style={[s`text-base font-semibold`, { color: colors.text }]}>
                  {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                </Text>
                <Text style={[s`text-sm mt-1`, { color: colors.textSecondary }]}>
                  {themeMode === 'system' ? 'Currently following system' : 'Manual selection'}
                </Text>
              </View>
            </View>
            <Switch
              value={themeMode === 'system' ? theme === 'dark' : themeMode === 'dark'}
              onValueChange={(value) => handleThemeChange(value ? 'dark' : 'light')}
              disabled={themeMode === 'system'}
              trackColor={{ false: colors.border, true: colors.primary + '80' }}
              thumbColor={theme === 'dark' ? colors.primary : colors.textSecondary}
            />
          </View>

          {/* System Mode Toggle */}
          <View style={s`flex-row items-center justify-between p-4`}>
            <View style={s`flex-row items-center flex-1`}>
              <Text style={s`text-2xl mr-3`}>⚙️</Text>
              <View style={s`flex-1`}>
                <Text style={[s`text-base font-semibold`, { color: colors.text }]}>
                  Use System Settings
                </Text>
                <Text style={[s`text-sm mt-1`, { color: colors.textSecondary }]}>
                  Follow device theme automatically
                </Text>
              </View>
            </View>
            <Switch
              value={themeMode === 'system'}
              onValueChange={(value) => handleThemeChange(value ? 'system' : theme)}
              trackColor={{ false: colors.border, true: colors.secondary + '80' }}
              thumbColor={themeMode === 'system' ? colors.secondary : colors.textSecondary}
            />
          </View>
        </View>
      </View>

      {/* Preferences Section */}
      <View style={s`mb-6`}>
        <Text style={[s`text-sm font-semibold mb-3 px-1`, { color: colors.textSecondary }]}>
          PREFERENCES
        </Text>
        <View style={[s`rounded-2xl overflow-hidden`, { backgroundColor: colors.surface }]}>
          {/* Vibration */}
          <View
            style={[
              s`flex-row items-center justify-between p-4`,
              {
                borderBottomWidth: 1,
                borderBottomColor: colors.border,
              },
            ]}
          >
            <View style={s`flex-row items-center flex-1`}>
              <Text style={s`text-2xl mr-3`}>📳</Text>
              <View style={s`flex-1`}>
                <Text style={[s`text-base font-semibold`, { color: colors.text }]}>
                  Vibration
                </Text>
                <Text style={[s`text-sm mt-1`, { color: colors.textSecondary }]}>
                  Haptic feedback on actions
                </Text>
              </View>
            </View>
            <Switch
              value={settings.vibrationEnabled}
              onValueChange={(value) => updateSetting('vibrationEnabled', value)}
              trackColor={{ false: colors.border, true: colors.primary + '80' }}
              thumbColor={settings.vibrationEnabled ? colors.primary : colors.textSecondary}
            />
          </View>

          {/* Sound */}
          <View style={s`flex-row items-center justify-between p-4`}>
            <View style={s`flex-row items-center flex-1`}>
              <Text style={s`text-2xl mr-3`}>🔔</Text>
              <View style={s`flex-1`}>
                <Text style={[s`text-base font-semibold`, { color: colors.text }]}>
                  Sound
                </Text>
                <Text style={[s`text-sm mt-1`, { color: colors.textSecondary }]}>
                  Audio feedback
                </Text>
              </View>
            </View>
            <Switch
              value={settings.soundEnabled}
              onValueChange={(value) => updateSetting('soundEnabled', value)}
              trackColor={{ false: colors.border, true: colors.primary + '80' }}
              thumbColor={settings.soundEnabled ? colors.primary : colors.textSecondary}
            />
          </View>
        </View>
      </View>

      {/* Permissions Section */}
      <View style={s`mb-6`}>
        <Text style={[s`text-sm font-semibold mb-3 px-1`, { color: colors.textSecondary }]}>
          PERMISSIONS
        </Text>
        <View style={[s`rounded-2xl overflow-hidden`, { backgroundColor: colors.surface }]}>
          {/* Camera Permission */}
          <TouchableOpacity
            onPress={() => Linking.openSettings()}
            style={[
              s`flex-row items-center justify-between p-4`,
              {
                borderBottomWidth: 1,
                borderBottomColor: colors.border,
              },
            ]}
          >
            <View style={s`flex-row items-center flex-1`}>
              <Text style={s`text-2xl mr-3`}>📷</Text>
              <View style={s`flex-1`}>
                <Text style={[s`text-base font-semibold`, { color: colors.text }]}>
                  Camera Access
                </Text>
                <Text style={[s`text-sm mt-1`, { color: colors.textSecondary }]}>
                  Required for scanning QR codes
                </Text>
              </View>
            </View>
            <Text style={[s`text-base`, { color: colors.secondary }]}>›</Text>
          </TouchableOpacity>

          {/* Media Library Permission */}
          <TouchableOpacity
            onPress={() => Linking.openSettings()}
            style={s`flex-row items-center justify-between p-4`}
          >
            <View style={s`flex-row items-center flex-1`}>
              <Text style={s`text-2xl mr-3`}>🖼️</Text>
              <View style={s`flex-1`}>
                <Text style={[s`text-base font-semibold`, { color: colors.text }]}>
                  Photo Library
                </Text>
                <Text style={[s`text-sm mt-1`, { color: colors.textSecondary }]}>
                  Save QR codes to gallery
                </Text>
              </View>
            </View>
            <Text style={[s`text-base`, { color: colors.secondary }]}>›</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* About Section */}
      <View style={s`mb-6`}>
        <Text style={[s`text-sm font-semibold mb-3 px-1`, { color: colors.textSecondary }]}>
          ABOUT
        </Text>
        <View style={[s`rounded-2xl overflow-hidden`, { backgroundColor: colors.surface }]}>
          {/* Version */}
          <View style={s`flex-row items-center justify-between p-4`}>
            <View style={s`flex-row items-center`}>
              <Text style={s`text-2xl mr-3`}>ℹ️</Text>
              <Text style={[s`text-base font-semibold`, { color: colors.text }]}>
                Version
              </Text>
            </View>
            <Text style={[s`text-base`, { color: colors.textSecondary }]}>
              1.0.0
            </Text>
          </View>
        </View>
      </View>

      {/* Footer */}
      <View style={s`items-center py-6`}>
        <Text style={[s`text-xs`, { color: colors.textSecondary }]}>
          SwiftQR © 2026
        </Text>
      </View>
    </ScrollView>
  );
};
