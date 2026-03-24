import React, { useRef, useState } from 'react';
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { s } from 'react-native-wind';
import { useTheme } from '../contexts/ThemeContext';
import { triggerImpact, triggerSuccess } from '../utils/haptics';
import { copyToClipboard, saveQRToGallery, shareQR } from '../utils/qrExport';
import { saveToHistory } from '../utils/storage';

export const GeneratorScreen = () => {
  const { colors } = useTheme();
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const qrRef = useRef<any>(null);

  const handleSaveToGallery = async () => {
    if (!text.trim()) {
      Alert.alert('Error', 'Please enter some text to generate a QR code');
      return;
    }

    setLoading(true);
    try {
      // @ts-ignore - toDataURL exists on QRCode
      qrRef.current?.toDataURL(async (dataURL: string) => {
        try {
          await saveQRToGallery(dataURL);
          await triggerSuccess();
          
          // Save to history
          await saveToHistory({
            type: 'generated',
            content: text,
          });
          
          Alert.alert('Success', 'QR code saved to gallery!');
        } catch (error) {
          Alert.alert('Error', 'Failed to save QR code to gallery');
        } finally {
          setLoading(false);
        }
      });
    } catch (error) {
      setLoading(false);
      Alert.alert('Error', 'Failed to generate QR code');
    }
  };

  const handleShare = async () => {
    if (!text.trim()) {
      Alert.alert('Error', 'Please enter some text to generate a QR code');
      return;
    }

    setLoading(true);
    try {
      // @ts-ignore - toDataURL exists on QRCode
      qrRef.current?.toDataURL(async (dataURL: string) => {
        try {
          await shareQR(dataURL);
          await triggerSuccess();
        } catch (error) {
          Alert.alert('Error', 'Failed to share QR code');
        } finally {
          setLoading(false);
        }
      });
    } catch (error) {
      setLoading(false);
      Alert.alert('Error', 'Failed to generate QR code');
    }
  };

  const handleCopy = async () => {
    if (!text.trim()) {
      Alert.alert('Error', 'Please enter some text to copy');
      return;
    }

    try {
      await copyToClipboard(text);
      await triggerImpact('light');
      Alert.alert('Success', 'Text copied to clipboard!');
    } catch (error) {
      Alert.alert('Error', 'Failed to copy text');
    }
  };

  const handleSaveToHistory = async () => {
    if (!text.trim()) {
      Alert.alert('Error', 'Please enter some text to save');
      return;
    }

    try {
      await saveToHistory({
        type: 'generated',
        content: text,
      });
      await triggerSuccess();
      Alert.alert('Success', 'Saved to history!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save to history');
    }
  };

  return (
    <ScrollView
      style={[s`flex-1`, { backgroundColor: colors.background }]}
      contentContainerStyle={s`p-6`}
    >
      {/* Header */}
      <View style={s`mb-6`}>
        <Text style={[s`text-3xl font-bold mb-2 mt-4`, { color: colors.text }]}>
          QR Generator
        </Text>
        <Text style={[s`text-base`, { color: colors.textSecondary }]}>
          Create custom QR codes instantly
        </Text>
      </View>

      {/* Input Section */}
      <View style={s`mb-6`}>
        <Text style={[s`text-sm font-semibold mb-2`, { color: colors.textSecondary }]}>
          ENTER TEXT OR URL
        </Text>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="https://example.com or any text..."
          placeholderTextColor={colors.textSecondary + '80'}
          multiline
          numberOfLines={4}
          style={[
            s`p-4 rounded-xl text-base`,
            {
              backgroundColor: colors.surfaceLight,
              color: colors.text,
              borderWidth: 2,
              borderColor: text ? colors.primary : colors.border,
              minHeight: 100,
              textAlignVertical: 'top',
            },
          ]}
        />
      </View>

      {/* QR Code Preview */}
      {text.trim() ? (
        <View style={s`items-center mb-6`}>
          <View
            style={[
              s`p-6 rounded-3xl`,
              { backgroundColor: colors.surface }
            ]}
          >
            <View style={[s`p-4 rounded-2xl`, { backgroundColor: 'white' }]}>
              <QRCode
                value={text}
                size={250}
                backgroundColor="white"
                color="black"
                getRef={(ref: any) => (qrRef.current = ref)}
              />
            </View>
          </View>
        </View>
      ) : (
        <View style={s`items-center py-12 mb-6`}>
          <Text style={[s`text-6xl mb-3`, { opacity: 0.3 }]}>📱</Text>
          <Text style={[s`text-base`, { color: colors.textSecondary }]}>
            Your QR code will appear here
          </Text>
        </View>
      )}

      {/* Action Buttons */}
      {text.trim() && (
        <View style={s`gap-3`}>
          <TouchableOpacity
            onPress={handleShare}
            disabled={loading}
            style={[
              s`flex-row items-center justify-center py-4 rounded-xl`,
              { backgroundColor: colors.secondary, opacity: loading ? 0.6 : 1 }
            ]}
          >
            <Text style={s`text-white font-semibold text-lg mr-2`}>📤</Text>
            <Text style={s`text-white font-semibold text-lg`}>
              Share QR Code
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleSaveToHistory}
            disabled={loading}
            style={[
              s`flex-row items-center justify-center py-4 rounded-xl mt-2`,
              { backgroundColor: colors.primary, opacity: loading ? 0.6 : 1 }
            ]}
          >
            <Text style={s`text-white font-semibold text-lg mr-2`}>📝</Text>
            <Text style={s`text-white font-semibold text-lg`}>
              Save to History
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
};
