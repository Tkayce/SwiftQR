import * as Clipboard from 'expo-clipboard';
import * as FileSystemLegacy from 'expo-file-system/legacy';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';

export const saveQRToGallery = async (base64Data: string): Promise<boolean> => {
  try {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      throw new Error('Media library permission not granted');
    }

    const filename = `qr_${Date.now()}.png`;
    const fileUri = `${FileSystemLegacy.documentDirectory}${filename}`;
    
    // Write base64 to file
    await FileSystemLegacy.writeAsStringAsync(fileUri, base64Data, {
      encoding: FileSystemLegacy.EncodingType.Base64,
    });

    // Save to media library
    await MediaLibrary.saveToLibraryAsync(fileUri);
    
    // Clean up cache file
    await FileSystemLegacy.deleteAsync(fileUri, { idempotent: true });
    
    return true;
  } catch (error) {
    console.error('Failed to save QR to gallery:', error);
    throw error;
  }
};

export const shareQR = async (base64Data: string): Promise<boolean> => {
  try {
    const isAvailable = await Sharing.isAvailableAsync();
    if (!isAvailable) {
      throw new Error('Sharing is not available on this device');
    }

    const filename = `qr_${Date.now()}.png`;
    const fileUri = `${FileSystemLegacy.documentDirectory}${filename}`;
    
    // Write base64 to file
    await FileSystemLegacy.writeAsStringAsync(fileUri, base64Data, {
      encoding: FileSystemLegacy.EncodingType.Base64,
    });

    // Share the file
    await Sharing.shareAsync(fileUri);
    
    // Clean up after a delay
    setTimeout(async () => {
      await FileSystemLegacy.deleteAsync(fileUri, { idempotent: true });
    }, 5000);
    
    return true;
  } catch (error) {
    console.error('Failed to share QR:', error);
    throw error;
  }
};

export const copyToClipboard = async (text: string): Promise<void> => {
  try {
    await Clipboard.setStringAsync(text);
  } catch (error) {
    console.error('Failed to copy to clipboard:', error);
    throw error;
  }
};
