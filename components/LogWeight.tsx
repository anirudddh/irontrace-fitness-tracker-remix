import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, FlatList } from 'react-native';
import { Button } from '@/components/ui';
import { colors, spacing, typography, borderRadius, shadows } from '@/constants/design';
import { X, Trash2, Scale, TrendingDown, TrendingUp } from 'lucide-react-native';
import { useStore } from '@/hooks/useStore';
import { useThemeColors } from '@/hooks/useThemeColors';
import Animated, { FadeInUp } from 'react-native-reanimated';

interface LogWeightProps {
  onClose: () => void;
}

export default function LogWeight({ onClose }: LogWeightProps) {
  const themedColors = useThemeColors();
  const { weightLog, logWeight, deleteWeightEntry, userStats } = useStore();
  const [inputValue, setInputValue] = useState(userStats.weight?.toString() || '');

  const handleLog = () => {
    const weight = parseFloat(inputValue);
    if (isNaN(weight) || weight <= 0 || weight > 500) return;
    logWeight(weight);
    setInputValue(weight.toString());
  };

  const latestWeight = weightLog.length > 0 ? weightLog[0].weight : null;
  const previousWeight = weightLog.length > 1 ? weightLog[1].weight : null;
  const weightDiff = latestWeight && previousWeight ? latestWeight - previousWeight : null;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <View style={[styles.container, { backgroundColor: themedColors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <X size={24} color={themedColors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: themedColors.text }]}>Log Weight</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.content}>
        {/* Current Stats */}
        {latestWeight && (
          <Animated.View entering={FadeInUp.delay(100)} style={[styles.statsCard, { backgroundColor: themedColors.backgroundSecondary, borderColor: themedColors.border }]}>
            <View style={[styles.statsIcon, { backgroundColor: themedColors.backgroundTertiary }]}>
              <Scale size={24} color={themedColors.textSecondary} />
            </View>
            <View style={styles.statsInfo}>
              <Text style={[styles.statsValue, { color: themedColors.text }]}>{latestWeight.toFixed(1)} kg</Text>
              {weightDiff !== null && (
                <View style={styles.trendRow}>
                  {weightDiff < 0 ? (
                    <TrendingDown size={14} color={themedColors.success} />
                  ) : weightDiff > 0 ? (
                    <TrendingUp size={14} color={themedColors.error} />
                  ) : null}
                  <Text style={[styles.trendText, { color: weightDiff <= 0 ? themedColors.success : themedColors.error }]}>
                    {weightDiff > 0 ? '+' : ''}{weightDiff.toFixed(1)} kg
                  </Text>
                </View>
              )}
            </View>
          </Animated.View>
        )}

        {/* Input */}
        <Animated.View entering={FadeInUp.delay(200)} style={styles.inputSection}>
          <Text style={[styles.inputLabel, { color: themedColors.textSecondary }]}>Enter your weight</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={[styles.weightInput, { backgroundColor: themedColors.backgroundSecondary, color: themedColors.text, borderColor: themedColors.border }]}
              value={inputValue}
              onChangeText={setInputValue}
              keyboardType="decimal-pad"
              placeholder="0.0"
              placeholderTextColor={themedColors.textTertiary}
              autoFocus
            />
            <Text style={[styles.unitLabel, { color: themedColors.textSecondary }]}>kg</Text>
          </View>
          <Button variant="primary" onPress={handleLog} style={styles.logButton}>
            Log Weight
          </Button>
        </Animated.View>

        {/* History */}
        {weightLog.length > 0 && (
          <Animated.View entering={FadeInUp.delay(300)} style={styles.historySection}>
            <Text style={[styles.historyTitle, { color: themedColors.text }]}>History</Text>
            <FlatList
              data={weightLog.slice(0, 10)}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <View style={[styles.historyItem, { borderBottomColor: themedColors.border }]}>
                  <View>
                    <Text style={[styles.historyWeight, { color: themedColors.text }]}>{item.weight.toFixed(1)} kg</Text>
                    <Text style={[styles.historyDate, { color: themedColors.textTertiary }]}>{formatDate(item.date)}</Text>
                  </View>
                  <TouchableOpacity onPress={() => deleteWeightEntry(item.id)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                    <Trash2 size={18} color={themedColors.textTertiary} />
                  </TouchableOpacity>
                </View>
              )}
            />
          </Animated.View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
  },
  closeButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    ...typography.h3,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
  },
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: borderRadius.xxl,
    borderWidth: 1,
    marginBottom: spacing.xl,
    ...shadows.sm,
  },
  statsIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsInfo: {
    marginLeft: spacing.md,
  },
  statsValue: {
    ...typography.h2,
  },
  trendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  trendText: {
    ...typography.caption,
    marginLeft: 4,
  },
  inputSection: {
    marginBottom: spacing.xl,
  },
  inputLabel: {
    ...typography.caption,
    marginBottom: spacing.sm,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  weightInput: {
    flex: 1,
    height: 60,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    ...typography.h2,
    textAlign: 'center',
  },
  unitLabel: {
    ...typography.h3,
    marginLeft: spacing.md,
  },
  logButton: {
    height: 52,
  },
  historySection: {
    flex: 1,
  },
  historyTitle: {
    ...typography.h4,
    marginBottom: spacing.md,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
  },
  historyWeight: {
    ...typography.bodyBold,
  },
  historyDate: {
    ...typography.tiny,
    marginTop: 2,
  },
});
