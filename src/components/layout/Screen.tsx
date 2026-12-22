import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { layout, useTheme } from '@/theme';

export type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  centered?: boolean;
  edges?: Edge[];
  /** Removes the standard 16 dp horizontal padding (for image-led layouts). */
  flush?: boolean;
  contentStyle?: ViewStyle;
};

const DEFAULT_EDGES: Edge[] = ['top', 'bottom', 'left', 'right'];

export function Screen({ children, scroll = false, centered = false, edges = DEFAULT_EDGES, flush = false, contentStyle }: ScreenProps) {
  const theme = useTheme();
  const padding = flush ? 0 : layout.screenPadding;

  if (scroll) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]} edges={edges}>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingHorizontal: padding },
            centered ? styles.centered : null,
            contentStyle,
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]} edges={edges}>
      <View style={[styles.content, { paddingHorizontal: padding }, centered ? styles.centered : null, contentStyle]}>
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingVertical: layout.screenPadding,
  },
  scrollContent: {
    flexGrow: 1,
    paddingVertical: layout.screenPadding,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
