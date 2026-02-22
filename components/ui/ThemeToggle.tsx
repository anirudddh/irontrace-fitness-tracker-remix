import React, { useEffect } from 'react';
import { StyleSheet, Pressable, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
  interpolateColor,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius } from '@/constants/design';
import { animationTimings } from '@/constants/animations';
import { useStore } from '@/hooks/useStore';

export const ThemeToggle = () => {
  const { theme, setTheme } = useStore();
  const isDark = theme === 'dark';
  
  const translateX = useSharedValue(isDark ? 36 : 4);

  useEffect(() => {
    translateX.value = withSpring(isDark ? 36 : 4, animationTimings.spring);
  }, [isDark]);

  const animatedIndicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <Pressable
      onPress={() => setTheme(isDark ? 'light' : 'dark')}
      style={[
        styles.container,
        { backgroundColor: isDark ? '#1C1C1E' : '#E5E5EA' }
      ]}
    >
      <Animated.View style={[styles.indicator, animatedIndicatorStyle]} />
      
      <View style={styles.iconContainer}>
        <Ionicons
          name="sunny"
          size={18}
          color={!isDark ? colors.black : '#8E8E93'}
        />
      </View>
      
      <View style={styles.iconContainer}>
        <Ionicons
          name="moon"
          size={18}
          color={isDark ? colors.white : '#8E8E93'}
        />
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 72,
    height: 36,
    borderRadius: borderRadius.full,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
    position: 'relative',
  },
  indicator: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  iconContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
});
