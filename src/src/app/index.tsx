import { useMemo } from 'react';
import * as Device from 'expo-device';
import { ActivityIndicator, FlatList, Platform, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HintRow } from '@/components/hint-row';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';

import { SHEETS, useExcel } from '@/components/Excel/UseExcel';
import { toSheetsExportUrl, getCell, getTable } from '@/components/Excel/Read';

import { Joueur } from '@/components/Joueur';

const SHEET_URL = ('https://docs.google.com/spreadsheets/d/e/2PACX-1vQT7LniFZLuVgd9SHoKZTcXHXyGsvBUpokqK5RNEEfmfbnj7VHSRp5elbWfuq-uqTie4W0zJtMzPEYA/pub?output=xlsx');
const EXPORT_URL = toSheetsExportUrl(SHEET_URL);

function ExcelJoueursScreen() {
  const { wb, loading, error } = useExcel(EXPORT_URL);

  const parsed = useMemo(() => {
    if (!wb) return null;
    try {
      return {
        joueurs: getTable<any>(wb, SHEETS.joueurs),
        total: getCell(wb, SHEETS.joueurs, 'B3'),
      };
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e) };
    }
  }, [wb]);

  if (loading) return <ActivityIndicator />;
  if (error) return <ThemedText>Erreur : {error}</ThemedText>;
  if (!parsed) return null;
  if ('error' in parsed) return <ThemedText>Feuille introuvable : {parsed.error}</ThemedText>;

  const { joueurs, total } = parsed;

  return (
    <View style={{ flex: 1, padding: 16 }}>
      {joueurs.slice(2, total+2).map((joueur, index) => {
        const valeurs = Object.values(joueur)
          .filter((valeur) => valeur !== null && valeur !== '')
          .map(String)
          .join('         |         ');

         

        return <ThemedText key={index}>{valeurs}</ThemedText>;
      })}
    </View>
  );
}

export default function HomeScreen() {
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedView style={styles.heroSection}>
          <ThemedText type="title" style={styles.title}>
            Folis
          </ThemedText>
        </ThemedView>

        <ThemedText type="code" style={styles.code}>
          Joueurs
        </ThemedText>

        <ThemedView type="backgroundElement" style={styles.stepContainer}>
            <ExcelJoueursScreen />
        </ThemedView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    flexDirection: 'row',
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    alignItems: 'center',
    gap: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
    maxWidth: MaxContentWidth,
  },
  heroSection: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingHorizontal: Spacing.four,
    gap: Spacing.two,
  },
  title: {
    textAlign: 'center',
  },
  code: {
    textTransform: 'uppercase',
  },
  stepContainer: {
    gap: Spacing.three,
    alignSelf: 'stretch',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.four,
    borderRadius: Spacing.four,
  },
});
