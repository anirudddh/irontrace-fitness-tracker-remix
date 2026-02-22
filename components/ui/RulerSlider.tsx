import React, { useRef, useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, NativeSyntheticEvent, NativeScrollEvent, Dimensions, Platform } from 'react-native';
import { colors, spacing, typography } from '@/constants/design';
import { useThemeColors } from '@/hooks/useThemeColors';
import * as Haptics from 'expo-haptics';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface RulerSliderProps {
  min: number;
  max: number;
  initialValue: number;
  onValueChange: (value: number) => void;
  unit: string;
  horizontal?: boolean;
}

export const RulerSlider: React.FC<RulerSliderProps> = ({
  min,
  max,
  initialValue,
  onValueChange,
  unit,
  horizontal = false,
}) => {
  const themedColors = useThemeColors();
  const flatListRef = useRef<FlatList>(null);
  const data = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  const ITEM_SIZE = 60; // Increased size for better vertical scrolling
  const [activeValue, setActiveValue] = useState(initialValue);

  useEffect(() => {
    const timer = setTimeout(() => {
      flatListRef.current?.scrollToOffset({
        offset: (initialValue - min) * ITEM_SIZE,
        animated: false,
      });
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offset = horizontal ? event.nativeEvent.contentOffset.x : event.nativeEvent.contentOffset.y;
    const value = Math.round(offset / ITEM_SIZE) + min;
    if (value >= min && value <= max) {
      if (value !== activeValue) {
        setActiveValue(value);
        onValueChange(value);
        if (Platform.OS !== 'web') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
      }
    }
  };

  return (
    <View style={[styles.container, horizontal ? styles.horizontal : styles.vertical]}>
      <FlatList
        ref={flatListRef}
        data={data}
        horizontal={horizontal}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_SIZE}
        decelerationRate="fast"
        onScroll={onScroll}
        scrollEventThrottle={16}
        getItemLayout={(_, index) => ({
          length: ITEM_SIZE,
          offset: ITEM_SIZE * index,
          index,
        })}
        contentContainerStyle={{
          paddingHorizontal: horizontal ? 150 : 0,
          paddingVertical: horizontal ? 0 : 200,
        }}
        keyExtractor={(item) => item.toString()}
        renderItem={({ item }) => {
          const isActive = item === activeValue;
          const isNear = Math.abs(item - activeValue) <= 2;
          
          return (
            <View
              style={[
                styles.item,
                horizontal ? { width: ITEM_SIZE } : { height: ITEM_SIZE },
              ]}
            >
              <Text 
                style={[
                  styles.itemText, 
                  { color: themedColors.textSecondary },
                  isActive ? [styles.activeText, { color: themedColors.text }] : [styles.inactiveText, { color: themedColors.textTertiary }],
                  !isActive && !isNear && { opacity: 0.1 }
                ]}
              >
                {item}
              </Text>
            </View>
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  horizontal: {
    height: 120,
  },
  vertical: {
    height: 400,
  },
  item: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemText: {
    ...typography.h1,
    fontSize: 24,
    textAlign: 'center',
  },
  activeText: {
    fontSize: 48,
    fontWeight: '700',
  },
  inactiveText: {
    fontSize: 20,
  },
});