import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { BrandHeader } from '@/components/BrandHeader';
import { Card } from '@/components/Card';
import { ClassBadge } from '@/components/ClassBadge';
import { ConfirmModal } from '@/components/ConfirmModal';
import { ErrorCallout } from '@/components/ErrorCallout';
import { ExportModal } from '@/components/ExportModal';
import { ScreenContainer } from '@/components/ScreenContainer';
import { FontFamily, Radii, Spacing } from '@/constants/theme';
import { useHistory } from '@/context/HistoryContext';
import { useAppTheme } from '@/context/ThemeContext';
import { EGG_CLASS_DESCRIPTIONS } from '@/data/mockClassifications';
import { ExportFormat, exportHistoryRecords } from '@/services/historyExport';
import { EggClass, HistoryRecord } from '@/types/classification';

type FilterOption = 'All' | EggClass;
type TimePeriod = 'All' | 'Daily' | 'Weekly' | 'Monthly';

const FILTERS: FilterOption[] = [
  'All',
  'Balut',
  'Penoy',
  'Baog',
  'Unclassified',
];
const TIME_PERIODS: TimePeriod[] = ['All', 'Daily', 'Weekly', 'Monthly'];

function matchesPeriod(iso: string, period: TimePeriod): boolean {
  if (period === 'All') return true;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return false;
  const now = new Date();

  if (period === 'Daily') {
    return (
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth() &&
      date.getDate() === now.getDate()
    );
  }

  if (period === 'Weekly') {
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return date >= sevenDaysAgo;
  }

  // Monthly: current calendar month
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth()
  );
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function HistoryScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { records, deleteRecord, clearRecords } = useHistory();
  const [period, setPeriod] = useState<TimePeriod>('All');
  const [filter, setFilter] = useState<FilterOption>('All');
  const [confirmClearVisible, setConfirmClearVisible] = useState(false);
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [exportingFormat, setExportingFormat] = useState<ExportFormat | null>(
    null
  );
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  const periodRecords = useMemo(
    () => records.filter((item) => matchesPeriod(item.createdAt, period)),
    [records, period]
  );

  const tally = useMemo(() => {
    let balut = 0;
    let penoy = 0;
    let baog = 0;
    let unclassified = 0;
    for (const item of periodRecords) {
      if (item.predictedClass === 'Balut') balut += 1;
      else if (item.predictedClass === 'Penoy') penoy += 1;
      else if (item.predictedClass === 'Baog') baog += 1;
      else unclassified += 1;
    }
    return { total: periodRecords.length, balut, penoy, baog, unclassified };
  }, [periodRecords]);

  const filteredRecords = useMemo(() => {
    if (filter === 'All') return periodRecords;
    return periodRecords.filter((item) => item.predictedClass === filter);
  }, [periodRecords, filter]);

  const openResult = (item: HistoryRecord) => {
    router.push({
      pathname: '/result',
      params: {
        resultJson: JSON.stringify(item),
        fromHistory: 'true',
      },
    });
  };

  const handleExportFormat = async (format: ExportFormat) => {
    if (filteredRecords.length === 0) return;
    try {
      setExportError(null);
      setExportSuccess(null);
      setExportingFormat(format);
      const message = await exportHistoryRecords(
        filteredRecords,
        format,
        period
      );
      setExportModalVisible(false);
      setExportSuccess(message);
    } catch (error) {
      setExportModalVisible(false);
      setExportError(
        error instanceof Error ? error.message : 'Unable to export history.'
      );
    } finally {
      setExportingFormat(null);
    }
  };

  return (
    <ScreenContainer>
      <BrandHeader subtitle="Saved locally on SQLite" />

      {exportSuccess && (
        <Card
          style={[
            styles.successBanner,
            {
              backgroundColor: colors.primarySoft,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.successRow}>
            <MaterialCommunityIcons
              name="check-circle-outline"
              size={18}
              color={colors.primary}
            />
            <Text style={[styles.successText, { color: colors.text }]}>
              {exportSuccess}
            </Text>
            <Pressable onPress={() => setExportSuccess(null)} hitSlop={8}>
              <MaterialCommunityIcons
                name="close"
                size={16}
                color={colors.textMuted}
              />
            </Pressable>
          </View>
        </Card>
      )}

      {exportError && (
        <ErrorCallout
          title="Export Failed"
          message={exportError}
          onDismiss={() => setExportError(null)}
        />
      )}

      {/* Time Period Sorting (All / Daily / Weekly / Monthly) */}
      <View
        style={[
          styles.segmentedTrack,
          { backgroundColor: colors.surfaceSecondary },
        ]}
      >
        {TIME_PERIODS.map((p) => {
          const active = period === p;
          return (
            <Pressable
              key={p}
              onPress={() => setPeriod(p)}
              style={[
                styles.segmentItem,
                active && { backgroundColor: colors.surface },
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  {
                    color: active ? colors.text : colors.textSecondary,
                    fontFamily: active ? FontFamily.bold : FontFamily.medium,
                  },
                ]}
              >
                {p}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Batch Summary Tally */}
      <Card style={styles.tallyCard}>
        <View style={styles.tallyGrid}>
          <View style={styles.tallyItem}>
            <Text style={[styles.tallyNum, { color: colors.text }]}>
              {tally.total}
            </Text>
            <Text style={[styles.tallyLabel, { color: colors.textMuted }]}>
              TOTAL
            </Text>
          </View>
          <View
            style={[styles.tallyDivider, { backgroundColor: colors.border }]}
          />
          <View style={styles.tallyItem}>
            <Text style={[styles.tallyNum, { color: colors.text }]}>
              {tally.balut}
            </Text>
            <Text style={[styles.tallyLabel, { color: colors.textMuted }]}>
              BALUT
            </Text>
          </View>
          <View
            style={[styles.tallyDivider, { backgroundColor: colors.border }]}
          />
          <View style={styles.tallyItem}>
            <Text style={[styles.tallyNum, { color: colors.text }]}>
              {tally.penoy}
            </Text>
            <Text style={[styles.tallyLabel, { color: colors.textMuted }]}>
              PENOY
            </Text>
          </View>
          <View
            style={[styles.tallyDivider, { backgroundColor: colors.border }]}
          />
          <View style={styles.tallyItem}>
            <Text style={[styles.tallyNum, { color: colors.text }]}>
              {tally.baog}
            </Text>
            <Text style={[styles.tallyLabel, { color: colors.textMuted }]}>
              BAOG
            </Text>
          </View>
          <View
            style={[styles.tallyDivider, { backgroundColor: colors.border }]}
          />
          <View style={styles.tallyItem}>
            <Text style={[styles.tallyNum, { color: colors.text }]}>
              {tally.unclassified}
            </Text>
            <Text style={[styles.tallyLabel, { color: colors.textMuted }]}>
              UNCL.
            </Text>
          </View>
        </View>

        {records.length > 0 && (
          <View
            style={[styles.tallyActions, { borderTopColor: colors.border }]}
          >
            <Pressable
              onPress={() => setExportModalVisible(true)}
              style={({ pressed }) => [
                styles.actionPill,
                {
                  backgroundColor: colors.surfaceSecondary,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <MaterialCommunityIcons
                name="export-variant"
                size={15}
                color={colors.text}
              />
              <Text style={[styles.actionPillText, { color: colors.text }]}>
                Export
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setConfirmClearVisible(true)}
              style={({ pressed }) => [
                styles.actionPill,
                {
                  backgroundColor: colors.errorBg,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={15}
                color={colors.error}
              />
              <Text style={[styles.actionPillText, { color: colors.error }]}>
                Clear All
              </Text>
            </Pressable>
          </View>
        )}
      </Card>

      {/* Class Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {FILTERS.map((option) => {
          const active = filter === option;
          return (
            <Pressable
              key={option}
              onPress={() => setFilter(option)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: active ? colors.primary : colors.surface,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  {
                    color: active ? colors.primaryText : colors.textSecondary,
                    fontFamily: active ? FontFamily.bold : FontFamily.medium,
                  },
                ]}
              >
                {option}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {filteredRecords.length === 0 ? (
        <Card style={styles.emptyCard}>
          <View
            style={[
              styles.emptyIconWrap,
              { backgroundColor: colors.surfaceSecondary },
            ]}
          >
            <MaterialCommunityIcons
              name="history"
              size={28}
              color={colors.textMuted}
            />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            No Saved Scans
          </Text>
          <Text style={[styles.emptyBody, { color: colors.textSecondary }]}>
            {records.length === 0
              ? 'Classified egg photos you save will be stored here on your device.'
              : `No ${filter === 'All' ? '' : `${filter} `}scans found for ${period.toLowerCase()} view.`}
          </Text>
        </Card>
      ) : (
        <View style={styles.list}>
          {filteredRecords.map((item) => {
            const info = EGG_CLASS_DESCRIPTIONS[item.predictedClass];
            const pBalut = Math.round((item.probabilities.Balut ?? 0) * 100);
            const pPenoy = Math.round((item.probabilities.Penoy ?? 0) * 100);
            const pBaog = Math.round((item.probabilities.Baog ?? 0) * 100);

            return (
              <Pressable
                key={item.id}
                onPress={() => openResult(item)}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.92 : 1,
                })}
              >
                <Card style={styles.recordCard}>
                  <View style={styles.recordRow}>
                    {item.imageUri ? (
                      <Image
                        source={{ uri: item.imageUri }}
                        style={styles.thumb}
                        contentFit="cover"
                      />
                    ) : (
                      <View
                        style={[
                          styles.thumbFallback,
                          { backgroundColor: colors.primarySoft },
                        ]}
                      >
                        <MaterialCommunityIcons
                          name="egg-outline"
                          size={24}
                          color={colors.primary}
                        />
                      </View>
                    )}

                    <View style={styles.recordInfo}>
                      <View style={styles.recordTop}>
                        <ClassBadge eggClass={item.predictedClass} />
                        <Text
                          style={[styles.confidence, { color: colors.text }]}
                        >
                          {Math.round(item.confidence * 100)}%
                        </Text>
                      </View>

                      <Text
                        style={[styles.classTitle, { color: colors.text }]}
                        numberOfLines={1}
                      >
                        {info.title}
                      </Text>

                      <Text
                        style={[
                          styles.probSummary,
                          { color: colors.textSecondary },
                        ]}
                      >
                        {item.predictedClass === 'Unclassified'
                          ? item.notes ?? 'Not a recognized candled egg'
                          : `Balut ${pBalut}% · Penoy ${pPenoy}% · Baog ${pBaog}%`}
                      </Text>

                      <Text
                        style={[styles.timestamp, { color: colors.textMuted }]}
                      >
                        {formatDate(item.createdAt)}
                      </Text>
                    </View>

                    <Pressable
                      onPress={(e) => {
                        e.stopPropagation();
                        void deleteRecord(item.id);
                      }}
                      hitSlop={8}
                      style={({ pressed }) => [
                        styles.deleteBtn,
                        {
                          backgroundColor: colors.surfaceSecondary,
                          opacity: pressed ? 0.65 : 1,
                        },
                      ]}
                    >
                      <MaterialCommunityIcons
                        name="trash-can-outline"
                        size={17}
                        color={colors.textSecondary}
                      />
                    </Pressable>
                  </View>
                </Card>
              </Pressable>
            );
          })}
        </View>
      )}

      <ConfirmModal
        visible={confirmClearVisible}
        title="Clear All History?"
        message="This will permanently delete all saved classification records and stored egg photos from this device."
        confirmLabel="Clear All"
        destructive
        onCancel={() => setConfirmClearVisible(false)}
        onConfirm={() => {
          setConfirmClearVisible(false);
          void clearRecords();
        }}
      />

      <ExportModal
        visible={exportModalVisible}
        exporting={exportingFormat}
        onSelect={(format) => void handleExportFormat(format)}
        onClose={() => {
          if (!exportingFormat) setExportModalVisible(false);
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  successBanner: {
    padding: Spacing.sm + 4,
  },
  successRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  successText: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: 13,
  },
  segmentedTrack: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: Radii.md,
    gap: 4,
  },
  segmentItem: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: Radii.sm,
    alignItems: 'center',
  },
  segmentText: {
    fontSize: 12.5,
  },
  tallyCard: {
    padding: Spacing.md,
    gap: Spacing.md,
  },
  tallyGrid: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tallyItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  tallyDivider: {
    width: 1,
    height: 28,
  },
  tallyNum: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
  },
  tallyLabel: {
    fontFamily: FontFamily.bold,
    fontSize: 9.5,
    letterSpacing: 0.7,
  },
  tallyActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: Spacing.sm + 2,
  },
  actionPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: Radii.sm,
  },
  actionPillText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
  },
  chipRow: {
    gap: Spacing.sm,
    paddingVertical: 2,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Radii.full,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 12.5,
  },
  list: {
    gap: Spacing.sm + 2,
  },
  recordCard: {
    padding: Spacing.sm + 4,
  },
  recordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  thumb: {
    width: 68,
    height: 68,
    borderRadius: Radii.md,
  },
  thumbFallback: {
    width: 68,
    height: 68,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordInfo: {
    flex: 1,
    gap: 3,
  },
  recordTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  confidence: {
    fontFamily: FontFamily.bold,
    fontSize: 15.5,
  },
  classTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13.5,
  },
  probSummary: {
    fontFamily: FontFamily.regular,
    fontSize: 11.5,
  },
  timestamp: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    marginTop: 1,
  },
  deleteBtn: {
    width: 34,
    height: 34,
    borderRadius: Radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: Spacing.xl + 8,
    gap: Spacing.sm,
  },
  emptyIconWrap: {
    width: 56,
    height: 56,
    borderRadius: Radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  emptyTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 16.5,
  },
  emptyBody: {
    fontFamily: FontFamily.regular,
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 19,
    maxWidth: 260,
  },
});
