import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors, typography } from '@/constants/design';
import { useThemeColors } from '@/hooks/useThemeColors';
import Animated, { useAnimatedProps, withTiming } from 'react-native-reanimated';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface CaloriesRingProps {
  current: number;
  total: number;
  size?: number;
  strokeWidth?: number;
}

export const CaloriesRing: React.FC<CaloriesRingProps> = ({
  current,
  total,
  size = 200,
  strokeWidth = 15,
}) => {
  const themedColors = useThemeColors();
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const progress = Math.min(current / total, 1);
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={themedColors.backgroundTertiary}
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={themedColors.primary}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={styles.textContainer}>
        <Text style={[styles.currentText, { color: themedColors.text }]}>{current}</Text>
        <Text style={[styles.totalText, { color: themedColors.textSecondary }]}>/ {total} cal</Text>
        <Text style={[styles.label, { color: themedColors.primary }]}>Calories Today</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  currentText: {
    ...typography.display,
    fontSize: 32,
    color: colors.text,
  },
  totalText: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: -4,
  },
  label: {
    ...typography.smallBold,
    color: colors.primary,
    marginTop: 8,
  },
});