import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { spacing, typography, borderRadius } from '@/constants/design';
import { useThemeColors } from '@/hooks/useThemeColors';

interface BarDataPoint {
  label: string;
  value: number;
}

interface AnimatedBarChartProps {
  data: BarDataPoint[];
  height?: number;
  barColor?: string;
  barActiveColor?: string;
  showValues?: boolean;
}

export default function AnimatedBarChart({
  data,
  height = 140,
  barColor,
  barActiveColor,
  showValues = false,
}: AnimatedBarChartProps) {
  const themedColors = useThemeColors();
  const animatedValues = useRef(data.map(() => new Animated.Value(0))).current;
  const opacityValues = useRef(data.map(() => new Animated.Value(0))).current;
  const maxValue = Math.max(...data.map((d) => d.value), 1);
  const color = barColor || themedColors.primary;
  const activeColor = barActiveColor || themedColors.primaryLight;

  useEffect(() => {
    const animations = data.map((_, i) =>
      Animated.parallel([
        Animated.spring(animatedValues[i], {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: false,
          delay: i * 80,
        }),
        Animated.timing(opacityValues[i], {
          toValue: 1,
          duration: 400,
          delay: i * 80,
          useNativeDriver: false,
        }),
      ])
    );
    Animated.stagger(60, animations).start();
  }, []);

  const barMaxHeight = height - 36;

  return (
    <View style={[styles.container, { height }]}>
      <View style={styles.barsRow}>
        {data.map((point, i) => {
          const fraction = point.value / maxValue;
          const barHeight = animatedValues[i].interpolate({
            inputRange: [0, 1],
            outputRange: [0, fraction * barMaxHeight],
          });
          const isActive = point.value > 0;

          return (
            <View key={i} style={styles.barColumn}>
              {showValues && isActive && (
                <Animated.Text
                  style={[
                    styles.valueLabel,
                    { color: themedColors.textSecondary, opacity: opacityValues[i] },
                  ]}
                >
                  {point.value}
                </Animated.Text>
              )}
              <View style={[styles.barTrack, { height: barMaxHeight, backgroundColor: themedColors.backgroundTertiary }]}>
                <Animated.View
                  style={[
                    styles.bar,
                    {
                      height: barHeight,
                      backgroundColor: isActive ? color : themedColors.backgroundTertiary,
                      opacity: opacityValues[i],
                    },
                  ]}
                />
                {isActive && (
                  <Animated.View
                    style={[
                      styles.barGlow,
                      {
                        height: barHeight,
                        backgroundColor: activeColor,
                        opacity: opacityValues[i].interpolate({
                          inputRange: [0, 1],
                          outputRange: [0, 0.3],
                        }),
                      },
                    ]}
                  />
                )}
              </View>
              <Text style={[styles.label, { color: themedColors.textSecondary }]}>
                {point.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  barsRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xs,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  barTrack: {
    width: '55%',
    maxWidth: 32,
    borderRadius: borderRadius.sm,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  bar: {
    width: '100%',
    borderRadius: borderRadius.sm,
  },
  barGlow: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    borderRadius: borderRadius.sm,
  },
  label: {
    ...typography.tiny,
    marginTop: 6,
    textAlign: 'center',
  },
  valueLabel: {
    ...typography.tiny,
    marginBottom: 4,
    fontWeight: '600',
  },
});
