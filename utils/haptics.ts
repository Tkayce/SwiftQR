import * as Haptics from 'expo-haptics';

export const triggerSuccess = async () => {
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch (error) {
    console.log('Haptics not available');
  }
};

export const triggerError = async () => {
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  } catch (error) {
    console.log('Haptics not available');
  }
};

export const triggerWarning = async () => {
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  } catch (error) {
    console.log('Haptics not available');
  }
};

export const triggerImpact = async (style: 'light' | 'medium' | 'heavy' = 'medium') => {
  try {
    const impactStyle = {
      light: Haptics.ImpactFeedbackStyle.Light,
      medium: Haptics.ImpactFeedbackStyle.Medium,
      heavy: Haptics.ImpactFeedbackStyle.Heavy,
    }[style];
    
    await Haptics.impactAsync(impactStyle);
  } catch (error) {
    console.log('Haptics not available');
  }
};

export const triggerSelection = async () => {
  try {
    await Haptics.selectionAsync();
  } catch (error) {
    console.log('Haptics not available');
  }
};
