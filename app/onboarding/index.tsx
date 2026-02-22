import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, typography, shadows, borderRadius } from '@/constants/design';
import { useStore } from '@/hooks/useStore';
import { RulerSlider } from '@/components/ui/RulerSlider';
import DateTimePicker from '@react-native-community/datetimepicker';
import { ChevronRight, ChevronLeft, X, Check, Calendar as CalendarIcon } from 'lucide-react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '@/hooks/useThemeColors';
import Animated, { FadeInRight, FadeOutLeft } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

const STEPS = [
  'What is your sex?',
  'When is your birthday?',
  'How tall are you?',
  'How much do you weigh?',
  'Activity Level'
];

export default function OnboardingScreen() {
  const router = useRouter();
  const themedColors = useThemeColors();
  const { userStats, setUserStats, setHasCompletedOnboarding } = useStore();
  const [currentStep, setCurrentStep] = useState(0);

  const nextStep = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setHasCompletedOnboarding(true);
      router.replace('/(tabs)');
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <Animated.View entering={FadeInRight} exiting={FadeOutLeft} style={styles.stepContainer}>
            <Text style={[styles.title, { color: themedColors.text }]}>{STEPS[0]}</Text>
            <View style={styles.optionsContainer}>
              <TouchableOpacity
                style={[
                  styles.genderCard, 
                  { backgroundColor: themedColors.backgroundSecondary },
                  userStats.gender === 'male' && [styles.genderCardActive, { backgroundColor: themedColors.text, borderColor: themedColors.text }]
                ]}
                onPress={() => setUserStats({ gender: 'male' })}
              >
                <View style={styles.genderIconContainer}>
                  <Ionicons name="male" size={24} color={userStats.gender === 'male' ? themedColors.background : themedColors.text} />
                </View>
                <Text style={[styles.genderLabel, { color: themedColors.textSecondary }, userStats.gender === 'male' && [styles.genderLabelActive, { color: themedColors.background }]]}>Male</Text>
                {userStats.gender === 'male' && (
                  <View style={[styles.checkIcon, { backgroundColor: themedColors.background, borderColor: themedColors.border }]}>
                    <Check size={16} color={themedColors.text} />
                  </View>
                )}
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.genderCard, 
                  { backgroundColor: themedColors.backgroundSecondary, opacity: 0.5 },
                  userStats.gender === 'female' && [styles.genderCardActive, { backgroundColor: themedColors.text, borderColor: themedColors.text, opacity: 1 }]
                ]}
                onPress={() => setUserStats({ gender: 'female' })}
              >
                <View style={styles.genderIconContainer}>
                  <Ionicons name="female" size={24} color={userStats.gender === 'female' ? themedColors.background : themedColors.text} />
                </View>
                <Text style={[styles.genderLabel, { color: themedColors.textSecondary }, userStats.gender === 'female' && [styles.genderLabelActive, { color: themedColors.background }]]}>Female</Text>
                {userStats.gender === 'female' && (
                  <View style={[styles.checkIcon, { backgroundColor: themedColors.background, borderColor: themedColors.border }]}>
                    <Check size={16} color={themedColors.text} />
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </Animated.View>
        );
      case 1:
        return (
          <Animated.View entering={FadeInRight} exiting={FadeOutLeft} style={styles.stepContainer}>
            <View style={[styles.iconCircleLarge, { backgroundColor: themedColors.backgroundSecondary }]}>
              <Ionicons name="calendar-outline" size={32} color={themedColors.text} />
            </View>
            <Text style={[styles.title, { color: themedColors.text }]}>{STEPS[1]}</Text>
            <View style={styles.datePickerWrapper}>
              <View style={[styles.datePickerBox, { backgroundColor: themedColors.backgroundSecondary }]}>
                <Text style={[styles.datePickerLabel, { color: themedColors.textSecondary }]}>Birthday</Text>
                <Text style={[styles.datePickerValue, { color: themedColors.text }]}>
                  {userStats.birthday ? new Date(userStats.birthday).toISOString().split('T')[0] : '1990-01-01'}
                </Text>
                <CalendarIcon size={20} color={themedColors.textSecondary} style={styles.dateIcon} />
              </View>
              {Platform.OS !== 'web' ? (
                <DateTimePicker
                  value={userStats.birthday ? new Date(userStats.birthday) : new Date(1990, 0, 1)}
                  mode="date"
                  display="spinner"
                  onChange={(_, date) => date && setUserStats({ birthday: date.toISOString() })}
                  textColor={themedColors.text}
                  style={{ width: '100%', height: 200 }}
                />
              ) : (
                <View style={[styles.webDatePickerPlaceholder, { backgroundColor: themedColors.backgroundSecondary }]}>
                  <Text style={[styles.webDatePickerText, { color: themedColors.textSecondary }]}>Date Picker not available on web</Text>
                  <TouchableOpacity 
                    style={[styles.webDatePickerButton, { backgroundColor: themedColors.primary }]}
                    onPress={() => setUserStats({ birthday: new Date(1990, 0, 1).toISOString() })}
                  >
                    <Text style={[styles.webDatePickerButtonText, { color: themedColors.white }]}>Set Default (1990-01-01)</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </Animated.View>
        );
      case 2:
        return (
          <Animated.View entering={FadeInRight} exiting={FadeOutLeft} style={styles.stepContainer}>
            <Text style={[styles.title, { color: themedColors.text }]}>{STEPS[2]}</Text>
            <View style={styles.unitToggle}>
              <TouchableOpacity style={[styles.unitButton, styles.unitButtonActive]}><Text style={styles.unitButtonTextActive}>cm</Text></TouchableOpacity>
              <TouchableOpacity style={styles.unitButton}><Text style={styles.unitButtonText}>ft</Text></TouchableOpacity>
            </View>
            <View style={styles.rulerContainer}>
              <RulerSlider
                min={100}
                max={250}
                initialValue={userStats.height || 170}
                unit="cm"
                onValueChange={(height) => setUserStats({ height })}
              />
            </View>
          </Animated.View>
        );
      case 3:
        return (
          <Animated.View entering={FadeInRight} exiting={FadeOutLeft} style={styles.stepContainer}>
            <Text style={[styles.title, { color: themedColors.text }]}>{STEPS[3]}</Text>
            <View style={styles.unitToggle}>
              <TouchableOpacity style={[styles.unitButton, styles.unitButtonActive]}><Text style={styles.unitButtonTextActive}>kg</Text></TouchableOpacity>
              <TouchableOpacity style={styles.unitButton}><Text style={styles.unitButtonText}>lb</Text></TouchableOpacity>
            </View>
            <View style={styles.rulerContainer}>
              <RulerSlider
                min={30}
                max={200}
                initialValue={userStats.weight || 70}
                unit="kg"
                horizontal
                onValueChange={(weight) => setUserStats({ weight })}
              />
            </View>
          </Animated.View>
        );
      case 4:
        return (
          <Animated.View entering={FadeInRight} exiting={FadeOutLeft} style={styles.stepContainer}>
            <Text style={[styles.title, { color: themedColors.text }]}>{STEPS[4]}</Text>
            <ScrollView showsVerticalScrollIndicator={false} style={styles.activityList}>
              {[
                { label: 'Sedentary', desc: 'Little or no exercise', value: 1 },
                { label: 'Lightly Active', desc: '1-3 times a week', value: 2 },
                { label: 'Moderately Active', desc: '3-5 times a week', value: 3 },
                { label: 'Very Active', desc: '6-7 times a week', value: 4 },
                { label: 'Extra Active', desc: 'Physical job or 2x training', value: 5 },
              ].map((item) => (
                <TouchableOpacity
                  key={item.value}
                  style={[
                    styles.activityItem, 
                    { backgroundColor: themedColors.backgroundSecondary },
                    userStats.activityLevel === item.value && [styles.activityItemActive, { backgroundColor: themedColors.text, borderColor: themedColors.text }]
                  ]}
                  onPress={() => setUserStats({ activityLevel: item.value })}
                >
                  <View>
                    <Text style={[styles.activityItemLabel, { color: themedColors.text }, userStats.activityLevel === item.value && [styles.activityItemLabelActive, { color: themedColors.background }]]}>
                      {item.label}
                    </Text>
                    <Text style={[styles.activityItemDesc, { color: themedColors.textSecondary }, userStats.activityLevel === item.value && { color: themedColors.background, opacity: 0.7 }]}>{item.desc}</Text>
                  </View>
                  {userStats.activityLevel === item.value && (
                    <View style={[styles.activityCheck, { backgroundColor: themedColors.background }]}>
                      <Check size={16} color={themedColors.text} />
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Animated.View>
        );
      default:
        return null;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: themedColors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={prevStep} style={currentStep === 0 && { opacity: 0 }} disabled={currentStep === 0}>
          <ChevronLeft color={themedColors.text} size={24} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.replace('/')}>
          <X color={themedColors.text} size={24} />
        </TouchableOpacity>
      </View>

      <View style={styles.progressHeader}>
        <View style={[styles.progressBarBackground, { backgroundColor: themedColors.border }]}>
          <Animated.View 
            style={[
              styles.progressBarFill, 
              { backgroundColor: themedColors.primary, width: `${((currentStep + 1) / STEPS.length) * 100}%` }
            ]} 
          />
        </View>
      </View>

      <View style={styles.content}>
        {renderStep()}
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.nextButtonAction, { backgroundColor: themedColors.text }]}
          onPress={nextStep}
        >
          <Text style={[styles.nextButtonText, { color: themedColors.background }]}>
            {currentStep === STEPS.length - 1 ? 'Finish' : 'Next'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: 60,
    marginBottom: spacing.lg,
  },
  progressHeader: {
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.xxxl,
  },
  progressBarBackground: {
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 2,
    width: '100%',
  },
  progressBarFill: {
    height: 3,
    backgroundColor: 'white',
    borderRadius: 2,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
  },
  stepContainer: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    ...typography.h2,
    fontSize: 24,
    color: 'white',
    textAlign: 'center',
    marginBottom: spacing.xxxl,
  },
  optionsContainer: {
    width: '100%',
  },
  genderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    height: 72,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  genderCardInactive: {
    backgroundColor: 'rgba(28, 28, 30, 0.5)',
  },
  genderCardActive: {
    backgroundColor: colors.white,
    borderColor: colors.white,
  },
  genderIconContainer: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  genderLabel: {
    ...typography.bodyBold,
    color: colors.textSecondary,
    marginLeft: spacing.md,
    flex: 1,
  },
  genderLabelActive: {
    color: 'black',
  },
  checkIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  iconCircleLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  datePickerWrapper: {
    width: '100%',
    alignItems: 'center',
  },
  datePickerBox: {
    width: '100%',
    height: 60,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xl,
  },
  datePickerLabel: {
    ...typography.small,
    color: colors.textSecondary,
    position: 'absolute',
    top: 8,
    left: spacing.lg,
  },
  datePickerValue: {
    ...typography.body,
    color: 'white',
    marginTop: 12,
  },
  dateIcon: {
    position: 'absolute',
    right: spacing.lg,
  },
  unitToggle: {
    flexDirection: 'row',
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.md,
    padding: 4,
    marginBottom: spacing.xxxxl,
  },
  unitButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.sm,
  },
  unitButtonActive: {
    backgroundColor: 'white',
  },
  unitButtonText: {
    ...typography.smallBold,
    color: colors.textSecondary,
  },
  unitButtonTextActive: {
    ...typography.smallBold,
    color: 'black',
  },
  rulerContainer: {
    width: '100%',
    height: 300,
    justifyContent: 'center',
  },
  activityList: {
    width: '100%',
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    padding: spacing.lg,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  activityItemActive: {
    backgroundColor: colors.white,
    borderColor: colors.white,
  },
  activityItemLabel: {
    ...typography.bodyBold,
    color: 'white',
  },
  activityItemLabelActive: {
    color: 'black',
  },
  activityItemDesc: {
    ...typography.small,
    color: colors.textSecondary,
    marginTop: 2,
  },
  activityCheck: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 'auto',
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingBottom: 40,
  },
  nextButtonAction: {
    width: '100%',
    height: 56,
    backgroundColor: 'white',
    borderRadius: borderRadius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nextButtonText: {
    ...typography.bodyBold,
    color: 'black',
  },
  webDatePickerPlaceholder: {
    width: '100%',
    padding: spacing.lg,
    alignItems: 'center',
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.lg,
  },
  webDatePickerText: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  webDatePickerButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
  },
  webDatePickerButtonText: {
    ...typography.bodyBold,
    color: 'white',
  },
});
