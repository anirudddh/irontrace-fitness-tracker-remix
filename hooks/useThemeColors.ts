import { useMemo } from 'react';
import { useStore } from './useStore';
import { darkColors, lightColors } from '@/constants/design';

export const useThemeColors = () => {
  const { theme } = useStore();
  const isDark = theme === 'dark';

  return useMemo(() => (isDark ? darkColors : lightColors), [isDark]);
};
