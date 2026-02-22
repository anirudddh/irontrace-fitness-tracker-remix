import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, Text } from 'react-native';
import { spacing, typography, borderRadius } from '@/constants/design';
import { useThemeColors } from '@/hooks/useThemeColors';

interface LineDataPoint {
  label: string;
  value: number;
}

interface AnimatedLineChartProps {
  data: LineDataPoint[];
  height?: number;
  lineColor?: string;
  showDots?: boolean;
  showLabels?: boolean;
  showArea?: boolean;
  yMin?: number;
  yMax?: number;
}

export default function AnimatedLineChart({
  data,
  height = 180,
  lineColor,
  showDots = true,
  showLabels = true,
  showArea = true,
  yMin,
  yMax,
}: AnimatedLineChartProps) {
  const themedColors = useThemeColors();
  const color = lineColor || themedColors.primary;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const dotAnims = useRef(data.map(() => new Animated.Value(0))).current;

  const minVal = yMin ?? Math.min(...data.map((d) => d.value));
  const maxVal = yMax ?? Math.max(...data.map((d) => d.value));
  const range = maxVal - minVal || 1;
  const chartHeight = height - 40;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: false,
      }),
      Animated.stagger(
        60,
        dotAnims.map((anim) =>
          Animated.spring(anim, {
            toValue: 1,
            tension: 80,
            friction: 6,
            useNativeDriver: false,
          })
        )
      ),
    ]).start();
  }, []);

  const points = data.map((d, i) => ({
    x: data.length > 1 ? i / (data.length - 1) : 0.5,
    y: 1 - (d.value - minVal) / range,
  }));

  return (
    <View style={[styles.container, { height }]}>
      {/* Y-axis grid lines */}
      {[0, 0.25, 0.5, 0.75, 1].map((frac, i) => (
        <View
          key={i}
          style={[
            styles.gridLine,
            {
              top: frac * chartHeight + 4,
              backgroundColor: themedColors.backgroundTertiary,
            },
          ]}
        />
      ))}

      {/* Area fill segments */}
      {showArea &&
        points.map((pt, i) => {
          if (i === points.length - 1) return null;
          const leftX = `${pt.x * 100}%`;
          const segWidth = `${((points[i + 1].x - pt.x) * 100).toFixed(2)}%`;
          const avgY = ((pt.y + points[i + 1].y) / 2) * chartHeight;
          const fillHeight = chartHeight - avgY;

          return (
            <Animated.View
              key={`area-${i}`}
              style={[
                styles.areaSegment,
                {
                  left: leftX,
                  width: segWidth,
                  bottom: 0,
                  height: fillHeight + 4,
                  opacity: progressAnim.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [0, 0.08, 0.12],
                  }),
                  backgroundColor: color,
                },
              ]}
            />
          );
        })}

      {/* Line segments */}
      {points.map((pt, i) => {
        if (i === points.length - 1) return null;
        const next = points[i + 1];
        const x1 = pt.x * 100;
        const x2 = next.x * 100;
        const y1 = pt.y * chartHeight;
        const y2 = next.y * chartHeight;
        const dx = x2 - x1;
        const segLength = Math.sqrt(
          Math.pow((dx / 100) * 300, 2) + Math.pow(y2 - y1, 2)
        );
        const angle = Math.atan2(y2 - y1, (dx / 100) * 300) * (180 / Math.PI);

        return (
          <Animated.View
            key={`line-${i}`}
            style={[
              styles.lineSegment,
              {
                left: `${x1}%`,
                top: y1 + 4,
                width: segLength,
                backgroundColor: color,
                transform: [{ rotate: `${angle}deg` }],
                opacity: progressAnim,
              },
            ]}
          />
        );
      })}

      {/* Dots */}
      {showDots &&
        points.map((pt, i) => {
          const dotScale = dotAnims[i].interpolate({
            inputRange: [0, 1],
            outputRange: [0, 1],
          });
          return (
            <Animated.View
              key={`dot-${i}`}
              style={[
                styles.dot,
                {
                  left: `${pt.x * 100}%`,
                  top: pt.y * chartHeight,
                  backgroundColor: color,
                  borderColor: themedColors.backgroundSecondary,
                  transform: [{ scale: dotScale }],
                },
              ]}
            />
          );
        })}

      {/* X labels */}
      {showLabels && (
        <View style={styles.labelsRow}>
          {data.map((d, i) => (
            <Text
              key={i}
              style={[styles.label, { color: themedColors.textSecondary }]}
            >
              {d.label}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    opacity: 0.5,
  },
  areaSegment: {
    position: 'absolute',
    borderRadius: 0,
  },
  lineSegment: {
    position: 'absolute',
    height: 3,
    borderRadius: 1.5,
    transformOrigin: 'left center',
  },
  dot: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    marginLeft: -5,
    marginTop: -1,
  },
  labelsRow: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    ...typography.tiny,
    textAlign: 'center',
  },
});
