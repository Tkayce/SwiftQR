import { CameraView, useCameraPermissions } from 'expo-camera';
import React, { useState } from 'react';
import { Alert, Linking, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { s } from 'react-native-wind';
import { PermissionGuard } from '../components/PermissionGuard';
import { ScanFrame } from '../components/ScanFrame';
import { useTheme } from '../contexts/ThemeContext';
import { triggerSuccess } from '../utils/haptics';
import { copyToClipboard } from '../utils/qrExport';
import { saveToHistory } from '../utils/storage';

export const ScannerScreen = () => {
  const { colors } = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [lastResult, setLastResult] = useState<string | null>(null);

  if (!permission) {
    return (
      <View style={[s`flex-1 items-center justify-center`, { backgroundColor: colors.background }]}>
        <Text style={[s`text-lg`, { color: colors.textSecondary }]}>Loading camera...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={[s`flex-1`, { backgroundColor: colors.background }]}>
        <PermissionGuard
          title="Camera Access Required"
          message="SwiftQR needs camera access to scan QR codes. Grant permission to continue."
          onRequestPermission={requestPermission}
        />
      </View>
    );
  }

  const isValidUrl = (text: string) => {
    try {
      const url = new URL(text);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  };

  const handleBarCodeScanned = async ({ data }: { type: string; data: string }) => {
    if (scanned) return;

    setScanned(true);
    setLastResult(data);
    await triggerSuccess();

    // Save to history
    try {
      await saveToHistory({
        type: 'scanned',
        content: data,
      });
    } catch (error) {
      console.error('Failed to save scan to history:', error);
    }
  };

  const handleOpenUrl = async () => {
    if (lastResult && isValidUrl(lastResult)) {
      try {
        await Linking.openURL(lastResult);
      } catch (error) {
        Alert.alert('Error', 'Failed to open URL');
      }
    }
  };

  const handleCopy = async () => {
    if (lastResult) {
      try {
        await copyToClipboard(lastResult);
        Alert.alert('Copied', 'Content copied to clipboard');
      } catch (error) {
        Alert.alert('Error', 'Failed to copy');
      }
    }
  };

  const handleShare = async () => {
    if (lastResult) {
      try {
        await Share.share({ message: lastResult });
      } catch (error) {
        console.error('Failed to share:', error);
      }
    }
  };

  const resetScanner = () => {
    setScanned(false);
    setLastResult(null);
  };

  return (
    <View style={[s`flex-1`, { backgroundColor: colors.background }]}>
      {/* Camera View */}
      <View style={s`flex-1`}>
        <CameraView
          style={StyleSheet.absoluteFillObject}
          facing="back"
          onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
          barcodeScannerSettings={{
            barcodeTypes: ['qr'],
          }}
        />

        {/* Overlay */}
        <View style={s`flex-1 items-center justify-center`}>
          {/* Top gradient overlay */}
          <View
            style={[
              s`absolute top-0 left-0 right-0 h-32`,
              {
                backgroundColor: colors.background + 'CC',
              },
            ]}
          >
            <View style={s`flex-1 items-center justify-center pt-12`}>
              <Text style={[s`text-2xl font-bold`, { color: colors.text }]}>
                Scan QR Code
              </Text>
              <Text style={[s`text-sm mt-1`, { color: colors.textSecondary }]}>
                Position the QR code within the frame
              </Text>
            </View>
          </View>

          {/* Scan Frame */}
          <ScanFrame size={280} />

          {/* Bottom gradient overlay */}
          <View
            style={[
              s`absolute bottom-0 left-0 right-0 h-40`,
              {
                backgroundColor: colors.background + 'CC',
              },
            ]}
          >
            {scanned && lastResult && (
              <View style={s`flex-1 justify-center p-4 gap-2`}>
                <View style={s`flex-row gap-2`}>
                  <TouchableOpacity
                    onPress={handleCopy}
                    style={[
                      s`flex-1 px-4 py-3 rounded-xl flex-row items-center justify-center mr-2`,
                      { backgroundColor: colors.surfaceLight }
                    ]}
                  >
                    <Text style={[s`font-semibold text-sm`, { color: colors.text }]}>📋 Copy</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={isValidUrl(lastResult) ? handleOpenUrl : handleShare}
                    style={[
                      s`flex-1 px-4 py-3 rounded-xl flex-row items-center justify-center`,
                      { backgroundColor: colors.secondary }
                    ]}
                  >
                    <Text style={s`text-white font-semibold text-sm`}>
                      {isValidUrl(lastResult) ? '🌐 Visit' : '📤 Share'}
                    </Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity
                  onPress={resetScanner}
                  style={[
                    s`px-6 py-3 rounded-xl mt-2`,
                    { backgroundColor: colors.surfaceLight }
                  ]}
                >
                  <Text style={[s`font-semibold text-base text-center`, { color: colors.text }]}>
                    Scan Again
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </View>
    </View>
  );
};
