import React from 'react';
import { Linking, Share, Text, TouchableOpacity, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { s } from 'react-native-wind';
import { useTheme } from '../contexts/ThemeContext';
import { HistoryItem } from '../utils/storage';

interface HistoryCardProps {
  item: HistoryItem;
  onPress: () => void;
  onDelete: () => void;
}

export const HistoryCard: React.FC<HistoryCardProps> = ({ item, onPress, onDelete }) => {
  const { colors } = useTheme();
  
  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } else if (days === 1) {
      return 'Yesterday';
    } else if (days < 7) {
      return `${days} days ago`;
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const isValidUrl = (text: string) => {
    try {
      const url = new URL(text);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  };

  const handleActionPress = async () => {
    if (isValidUrl(item.content)) {
      try {
        await Linking.openURL(item.content);
      } catch (error) {
        console.error('Failed to open URL:', error);
      }
    } else {
      try {
        await Share.share({ message: item.content });
      } catch (error) {
        console.error('Failed to share:', error);
      }
    }
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        s`flex-row items-center p-4 rounded-2xl mb-3`,
        { backgroundColor: colors.surface }
      ]}
    >
      {/* QR Preview */}
      <View style={[s`w-16 h-16 items-center justify-center rounded-xl mr-4`, { backgroundColor: 'white' }]}>
        <QRCode value={item.content} size={56} />
      </View>

      {/* Content */}
      <View style={s`flex-1`}>
        <View style={s`flex-row items-center mb-1`}>
          <View
            style={[
              s`px-2 py-1 rounded-md mr-2`,
              { backgroundColor: item.type === 'scanned' ? colors.primary + '30' : colors.secondary + '30' }
            ]}
          >
            <Text style={[s`text-xs font-semibold`, { color: item.type === 'scanned' ? colors.primary : colors.secondary }]}>
              {item.type === 'scanned' ? '📷 Scanned' : '✨ Generated'}
            </Text>
          </View>
          <Text style={[s`text-xs`, { color: colors.textSecondary }]}>
            {formatDate(item.timestamp)}
          </Text>
        </View>
        <Text 
          style={[s`text-sm`, { color: colors.text }]}
          numberOfLines={2}
        >
          {item.content}
        </Text>
      </View>

      {/* Action Buttons */}
      <View style={s`flex-row gap-2`}>
        <TouchableOpacity
          onPress={handleActionPress}
          style={[s`w-10 h-10 items-center justify-center rounded-full`, { backgroundColor: colors.surfaceLight }]}
        >
          <Text style={s`text-lg`}>{isValidUrl(item.content) ? '🌐' : '📤'}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onDelete}
          style={[s`w-10 h-10 items-center justify-center rounded-full`, { backgroundColor: colors.surfaceLight }]}
        >
          <Text style={s`text-lg`}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};
