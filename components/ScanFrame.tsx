import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming,
} from 'react-native-reanimated';
import { s } from 'react-native-wind';
import { useTheme } from '../contexts/ThemeContext';

interface ScanFrameProps {
  size?: number;
}

export const ScanFrame: React.FC<ScanFrameProps> = ({ size = 250 }) => {
  const { colors } = useTheme();
  const scanLinePosition = useSharedValue(0);

  useEffect(() => {
    scanLinePosition.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2000, easing: Easing.linear }),
        withTiming(0, { duration: 2000, easing: Easing.linear })
      ),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateY: scanLinePosition.value * (size - 4),
        },
      ],
    };
  });

  const cornerSize = 24;
  const cornerThickness = 4;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {/* Glassmorphism overlay */}
      <View
        style={[
          StyleSheet.absoluteFill,
          s`rounded-3xl`,
          {
            backgroundColor: colors.surface,
            opacity: 0.1,
            borderWidth: 2,
            borderColor: colors.primary + '80',
          },
        ]}
      />

      {/* Corner brackets */}
      {/* Top Left */}
      <View style={[styles.cornerTopLeft, { borderColor: colors.primary, borderTopWidth: cornerThickness, borderLeftWidth: cornerThickness, width: cornerSize, height: cornerSize }]} />
      
      {/* Top Right */}
      <View style={[styles.cornerTopRight, { borderColor: colors.primary, borderTopWidth: cornerThickness, borderRightWidth: cornerThickness, width: cornerSize, height: cornerSize }]} />
      
      {/* Bottom Left */}
      <View style={[styles.cornerBottomLeft, { borderColor: colors.primary, borderBottomWidth: cornerThickness, borderLeftWidth: cornerThickness, width: cornerSize, height: cornerSize }]} />
      
      {/* Bottom Right */}
      <View style={[styles.cornerBottomRight, { borderColor: colors.primary, borderBottomWidth: cornerThickness, borderRightWidth: cornerThickness, width: cornerSize, height: cornerSize }]} />

      {/* Animated scan line */}
      <Animated.View
        style={[
          styles.scanLine,
          {
            backgroundColor: colors.primary,
            shadowColor: colors.primary,
          },
          animatedStyle,
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  cornerTopLeft: {
    position: 'absolute',
    top: 0,
    left: 0,
    borderTopLeftRadius: 16,
  },
  cornerTopRight: {
    position: 'absolute',
    top: 0,
    right: 0,
    borderTopRightRadius: 16,
  },
  cornerBottomLeft: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    borderBottomLeftRadius: 16,
  },
  cornerBottomRight: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderBottomRightRadius: 16,
  },
  scanLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 5,
  },
});
