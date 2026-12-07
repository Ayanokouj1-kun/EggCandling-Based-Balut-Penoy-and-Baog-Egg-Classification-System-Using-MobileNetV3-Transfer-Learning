import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native';

import { BrandHeader } from '@/components/BrandHeader';
import { Card } from '@/components/Card';
import { ClassBadge } from '@/components/ClassBadge';
import { ConfirmModal } from '@/components/ConfirmModal';
import { ErrorCallout } from '@/components/ErrorCallout';
import { ScreenContainer } from '@/components/ScreenContainer';
import { FontFamily, Radii, Spacing } from '@/constants/theme';
import { useHistory } from '@/context/HistoryContext';
import { useAppTheme } from '@/context/ThemeContext';
import { EGG_CLASS_DESCRIPTIONS } from '@/data/mockClassifications';
import { EggClass, HistoryRecord } from '@/types/classification';

type FilterOption = 'All' | EggClass;
const FILTERS: FilterOption[] = ['All', 'Balut', 'Penoy', 'Baog'];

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

function buildCsv(records: HistoryRecord[]): string {
  const header = 'ID,Timestamp,PredictedClass,Confidence,BalutProb,PenoyProb,BaogProb';
  const rows = records.map((item) => {
    const conf = (item.confidence * 100).toFixed(2);
    const b = ((item.probabilities.Balut ?? 0) * 100).toFixed(2);
    const p = ((item.probabilities.Penoy ?? 0) * 100).toFixed(2);
    const g = ((item.probabilities.Baog ?? 0) * 100).toFixed(2);
    return `"${item.id}","${item.createdAt}","${item.predictedClass}",${conf}%,${b}%,${p}%,${g}%`;
  });
  return [header, ...rows].join('\n');
}

export default function HistoryScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { records, deleteRecord, clearRecords } = useHistory();
  const [filter, setFilter] = useState<FilterOption>('All');
  const [confirmClearVisible, setConfirmClearVisible] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const tally = useMemo(() => {
    let balut = 0;
    let penoy = 0;
    let baog = 0;
    for (const item of records) {
      if (item.predictedClass === 'Balut') balut += 1;
      else if (item.predictedClass === 'Penoy') penoy += 1;
      else if (item.predictedClass === 'Baog') baog += 1;
    }
    return { total: records.length, balut, penoy, baog };
  }, [records]);

  const filteredRecords = useMemo(() => {
    if (filter === 'All') return records;
    return records.filter((item) => item.predictedClass === filter);
  }, [records, filter]);

  const openResult = (item: HistoryRecord) => {
    router.push({
      pathname: '/result',
      params: {
        resultJson: JSON.stringify(item),
        fromHistory: 'true',
      },
    });
  };

  const handleExportCsv = async () => {
    if (records.length === 0) return;
    try {
      setExportError(null);
      const csv = buildCsv(records);

      if (Platform.OS === 'web' && typeof document !== 'undefined') {
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `candlix-history-${new Date().toISOString().slice(0, 10)}.csv`;
        link.click();
        URL.revokeObjectURL(url);
        return;
      }

      await Share.share({
        title: 'Candlix Classification History (CSV)',
        message: csv,
      });
    } catch (error) {
      setExportError(
        error instanceof Error ? error.message : 'Unable to export CSV.'
      );
    }
  };

  return (
    <ScreenContainer>
      <BrandHeader subtitle="Saved locally on your device" />

      {exportError && (
        <ErrorCallout
          title="Export Failed"
          message={exportError}
          onDismiss={() => setExportError(null)}
        />
      )}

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
          <View style={[styles.tallyDivider, { backgroundColor: colors.border }]} />
          <View style={styles.tallyItem}>
            <Text style={[styles.tallyNum, { color: colors.text }]}>
              {tally.balut}
            </Text>
            <Text style={[styles.tallyLabel, { color: colors.textMuted }]}>
              BALUT
            </Text>
          </View>
          <View style={[styles.tallyDivider, { backgroundColor: colors.border }]} />
          <View style={styles.tallyItem}>
            <Text style={[styles.tallyNum, { color: colors.text }]}>
              {tally.penoy}
            </Text>
            <Text style={[styles.tallyLabel, { color: colors.textMuted }]}>
              PENOY
            </Text>
          </View>
          <View style={[styles.tallyDivider, { backgroundColor: colors.border }]} />
          <View style={styles.tallyItem}>
            <Text style={[styles.tallyNum, { color: colors.text }]}>
              {tally.baog}
            </Text>
            <Text style={[styles.tallyLabel, { color: colors.textMuted }]}>
              BAOG
            </Text>
          </View>
        </View>

        {records.length > 0 && (
          <View style={[styles.tallyActions, { borderTopColor: colors.border }]}>
            <Pressable
              onPress={() => void handleExportCsv()}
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
                Export CSV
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

      {/* Monochrome Segmented Control */}
      <View
        style={[
          styles.segmentedTrack,
          { backgroundColor: colors.surfaceSecondary },
        ]}
      >
        {FILTERS.map((option) => {
          const active = filter === option;
          return (
            <Pressable
              key={option}
              onPress={() => setFilter(option)}
              style={[
                styles.segmentItem,
                active && {
                  backgroundColor: colors.surface,
                },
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
                {option}
              </Text>
            </Pressable>
          );
        })}
      </View>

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
            {filter === 'All'
              ? 'Classified egg photos you save will be stored here on your device.'
              : `No ${filter} classifications saved yet.`}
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
                        Balut {pBalut}% · Penoy {pPenoy}% · Baog {pBaog}%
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
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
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
    fontSize: 20,
  },
  tallyLabel: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    letterSpacing: 0.8,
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
    fontSize: 13,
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
