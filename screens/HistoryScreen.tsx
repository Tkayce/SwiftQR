import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { Alert, FlatList, Text, TouchableOpacity, View } from 'react-native';
import { s } from 'react-native-wind';
import { HistoryCard } from '../components/HistoryCard';
import { useTheme } from '../contexts/ThemeContext';
import { triggerImpact } from '../utils/haptics';
import { clearHistory, deleteHistoryItem, getHistory, HistoryItem } from '../utils/storage';

export const HistoryScreen = () => {
  const { colors } = useTheme();
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadHistory = async () => {
    try {
      const data = await getHistory();
      setHistory(data);
    } catch (error) {
      console.error('Failed to load history:', error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [])
  );

  const handleDelete = async (id: string) => {
    await triggerImpact('light');
    Alert.alert(
      'Delete Item',
      'Are you sure you want to delete this item?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteHistoryItem(id);
              await loadHistory();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete item');
            }
          },
        },
      ]
    );
  };

  const handleClearAll = async () => {
    await triggerImpact('medium');
    Alert.alert(
      'Clear All History',
      'Are you sure you want to delete all history items? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearHistory();
              await loadHistory();
            } catch (error) {
              Alert.alert('Error', 'Failed to clear history');
            }
          },
        },
      ]
    );
  };

  const handleItemPress = (item: HistoryItem) => {
    Alert.alert(item.type === 'scanned' ? '📷 Scanned QR' : '✨ Generated QR', item.content);
  };

  if (loading) {
    return (
      <View style={[s`flex-1 items-center justify-center`, { backgroundColor: colors.background }]}>
        <Text style={[s`text-lg`, { color: colors.textSecondary }]}>Loading history...</Text>
      </View>
    );
  }

  return (
    <View style={[s`flex-1`, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={s`p-6 pb-3`}>
        <View style={s`flex-row items-center justify-between mb-2 mt-4`}>
          <View>
            <Text style={[s`text-3xl font-bold`, { color: colors.text }]}>
              History
            </Text>
            <Text style={[s`text-base mt-1`, { color: colors.textSecondary }]}>
              {history.length} {history.length === 1 ? 'item' : 'items'}
            </Text>
          </View>
          
          {history.length > 0 && (
            <TouchableOpacity
              onPress={handleClearAll}
              style={[
                s`px-4 py-2 rounded-xl`,
                { backgroundColor: colors.surfaceLight }
              ]}
            >
              <Text style={[s`font-semibold`, { color: colors.error }]}>
                Clear All
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* List */}
      {history.length === 0 ? (
        <View style={s`flex-1 items-center justify-center p-6`}>
          <Text style={s`text-6xl mb-4`}>📭</Text>
          <Text style={[s`text-xl font-semibold mb-2`, { color: colors.text }]}>
            No History Yet
          </Text>
          <Text style={[s`text-base text-center`, { color: colors.textSecondary }]}>
            Scan or generate QR codes to see them here
          </Text>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <HistoryCard
              item={item}
              onPress={() => handleItemPress(item)}
              onDelete={() => handleDelete(item.id)}
            />
          )}
          contentContainerStyle={s`px-6 pb-6`}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};
