import React from 'react';
import { Linking, Text, TouchableOpacity, View } from 'react-native';
import { s } from 'react-native-wind';
import { useTheme } from '../contexts/ThemeContext';

interface PermissionGuardProps {
  title: string;
  message: string;
  icon?: string;
  onRequestPermission: () => void;
}

export const PermissionGuard: React.FC<PermissionGuardProps> = ({
  title,
  message,
  onRequestPermission,
}) => {
  const { colors } = useTheme();

  return (
    <View style={s`flex-1 items-center justify-center p-6`}>
      <View 
        style={[
          s`p-8 rounded-3xl items-center max-w-sm`,
          { backgroundColor: colors.surface }
        ]}
      >
        <Text style={[s`text-5xl mb-4`, { color: colors.primary }]}>
          🔒
        </Text>
        <Text style={[s`text-2xl font-bold mb-3 text-center`, { color: colors.text }]}>
          {title}
        </Text>
        <Text style={[s`text-base text-center mb-6`, { color: colors.textSecondary }]}>
          {message}
        </Text>
        
        <TouchableOpacity
          onPress={onRequestPermission}
          style={[
            s`px-8 py-4 rounded-xl`,
            { backgroundColor: colors.primary }
          ]}
        >
          <Text style={s`text-white font-semibold text-lg`}>
            Grant Permission
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => Linking.openSettings()}
          style={s`mt-4`}
        >
          <Text style={[s`text-sm`, { color: colors.secondary }]}>
            Open Settings
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};
