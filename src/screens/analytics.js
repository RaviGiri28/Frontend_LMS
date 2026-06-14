import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../theme/colors';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { getAnalytics } from '../data/apiFunctions';

// ─── Helpers ───────────────────────────────────────────────────────────────

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function formatWeeklyData(raw) {
  return raw.map(item => ({
    day: DAY_LABELS[new Date(item.day).getDay()],
    count: Number(item.count),
  }));
}

function buildSourceBreakdown(metaLeads, googleLeads, websiteLeads, total) {
  const calc = count => (total > 0 ? Number(((count / total) * 100).toFixed(0)) : 0);

  return [
    { source: 'Meta Ads', count: metaLeads, percentage: calc(metaLeads), color: COLORS.primary },
    { source: 'Website', count: websiteLeads, percentage: calc(websiteLeads), color: COLORS.success },
    { source: 'Google Ads', count: googleLeads, percentage: calc(googleLeads), color: COLORS.danger },
  ];
}

// ─── Component ─────────────────────────────────────────────────────────────

export default function AnalyticsScreen() {
  const insets = useSafeAreaInsets();

  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

 const fetchAnalytics = async () => {
  try {
    setLoading(true);
    setError(null);

    const json = await getAnalytics(); // ✅ just call it directly

    if (!json.success) throw new Error(json.message || 'Failed to fetch');

    const { data } = json;
    const { sourceWise, statusWise } = data;

    const sourceTotal = sourceWise.metaLeads + sourceWise.googleLeads + sourceWise.websiteLeads;

    setAnalytics({
      totalLeads:      data.totalLeads,
      conversionRate:  data.conversionRate,
      newToday:        data.newToday,
      converted:       statusWise.convertedLeads,
      sourceBreakdown: buildSourceBreakdown(
        sourceWise.metaLeads,
        sourceWise.googleLeads,
        sourceWise.websiteLeads,
        sourceTotal
      ),
      weeklyData: formatWeeklyData(data.weeklyData),
    });
  } catch (err) {
    setError(err.message || 'Something went wrong');
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleExport = type => {
    Alert.alert(`Export ${type}`, `Your ${type} report is being generated...`, [{ text: 'OK' }]);
  };

  // ── Loading ───────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <View style={[styles.container, styles.centered, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={COLORS.white} />
        <Text style={styles.loadingText}>Loading analytics...</Text>
      </View>
    );
  }

  // ── Error ─────────────────────────────────────────────────────────────────
  if (error || !analytics) {
    return (
      <View style={[styles.container, styles.centered, { paddingTop: insets.top }]}>
        <Text style={styles.errorText}>{error || 'No data available'}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={fetchAnalytics}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const maxCount = Math.max(...analytics.weeklyData.map(d => d.count), 1);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Analytics & reports</Text>
        <Text style={styles.headerSub}>June 2026</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>

        {/* Stats Row 1 */}
        <Animated.View entering={FadeInDown.duration(400)} style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Total leads</Text>
            <Text style={styles.statNum}>{analytics.totalLeads}</Text>
            <Text style={styles.statGrowth}>↑ 18% this month</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Conversion rate</Text>
            <Text style={styles.statNum}>{analytics.conversionRate}%</Text>
            <Text style={[styles.statGrowth, { color: COLORS.danger }]}>↓ 2% this month</Text>
          </View>
        </Animated.View>

        {/* Stats Row 2 */}
        <Animated.View entering={FadeInDown.duration(400)} style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>New today</Text>
            <Text style={styles.statNum}>{analytics.newToday}</Text>
            <Text style={styles.statGrowth}>↑ 5 from yesterday</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Converted</Text>
            <Text style={styles.statNum}>{analytics.converted}</Text>
            <Text style={styles.statGrowth}>↑ 3 this week</Text>
          </View>
        </Animated.View>

        {/* Source Breakdown */}
        <Animated.View entering={FadeInDown.duration(400).delay(100)} style={styles.card}>
          <Text style={styles.cardTitle}>Leads by source</Text>
          {analytics.sourceBreakdown.map(item => (
            <View key={item.source} style={styles.sourceRow}>
              <View style={styles.sourceMeta}>
                <Text style={styles.sourceName}>{item.source}</Text>
                <Text style={styles.sourceCount}>{item.count} ({item.percentage}%)</Text>
              </View>
              <View style={styles.progressBg}>
                <Animated.View
                  style={[
                    styles.progressFill,
                    { width: `${item.percentage}%`, backgroundColor: item.color },
                  ]}
                />
              </View>
            </View>
          ))}
        </Animated.View>

        {/* Weekly Bar Chart */}
        <Animated.View entering={FadeInDown.duration(400).delay(200)} style={styles.card}>
          <Text style={styles.cardTitle}>Weekly leads</Text>
          <View style={styles.chartContainer}>
            {analytics.weeklyData.map((item, index) => {
              const barHeight = (item.count / maxCount) * 100;
              const isToday = index === analytics.weeklyData.length - 1;
              return (
                <View key={item.day} style={styles.barGroup}>
                  <Text style={styles.barValue}>{item.count}</Text>
                  <View style={styles.barWrapper}>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: barHeight,
                          backgroundColor: isToday ? COLORS.primary : COLORS.primaryLight,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.barLabel}>{item.day}</Text>
                </View>
              );
            })}
          </View>
        </Animated.View>

        {/* Export Buttons */}
        <Animated.View entering={FadeInDown.duration(400).delay(300)} style={styles.exportRow}>
          <TouchableOpacity style={styles.exportBtn} onPress={() => handleExport('Excel')}>
            <MaterialCommunityIcons name="file-excel" size={24} color="#217346" />
            <Text style={styles.exportText}>Export Excel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.exportBtn} onPress={() => handleExport('PDF')}>
            <MaterialCommunityIcons name="file-pdf-box" size={24} color="#E53935" />
            <Text style={styles.exportText}>Export PDF</Text>
          </TouchableOpacity>
        </Animated.View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: COLORS.white,
    marginTop: wp(3),
    fontSize: wp(3.5),
  },
  errorText: {
    color: COLORS.white,
    fontSize: wp(3.5),
    marginBottom: wp(4),
    textAlign: 'center',
    paddingHorizontal: wp(6),
  },
  retryBtn: {
    backgroundColor: COLORS.white,
    paddingHorizontal: wp(8),
    paddingVertical: wp(3),
    borderRadius: wp(2),
  },
  retryText: {
    color: COLORS.primary,
    fontWeight: '600',
    fontSize: wp(3.5),
  },
  header: {
    paddingHorizontal: wp(5),
    paddingTop: wp(3),
    paddingBottom: wp(4),
  },
  headerTitle: {
    fontSize: wp(5),
    fontWeight: '700',
    color: COLORS.white,
  },
  headerSub: {
    fontSize: wp(3),
    color: 'rgba(255,255,255,0.7)',
    marginTop: wp(1),
  },
  scroll: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  scrollContent: {
    padding: wp(4),
    paddingBottom: wp(25),
  },
  statsRow: {
    flexDirection: 'row',
    gap: wp(3),
    marginBottom: wp(3),
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: wp(3.5),
    padding: wp(3.5),
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statLabel: {
    fontSize: wp(3),
    color: COLORS.textSecondary,
    marginBottom: wp(1),
  },
  statNum: {
    fontSize: wp(6),
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  statGrowth: {
    fontSize: wp(2.8),
    color: COLORS.success,
    marginTop: wp(1),
    fontWeight: '500',
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: wp(4),
    padding: wp(4),
    marginBottom: wp(3),
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTitle: {
    fontSize: wp(3.5),
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: wp(3.5),
  },
  sourceRow: {
    marginBottom: wp(3.5),
  },
  sourceMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: wp(1.5),
  },
  sourceName: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  sourceCount: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  progressBg: {
    height: wp(2),
    backgroundColor: COLORS.background,
    borderRadius: wp(2.5),
    overflow: 'hidden',
  },
  progressFill: {
    height: wp(2),
    borderRadius: wp(2.5),
  },
  chartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: wp(2),
    height: wp(43),
  },
  barGroup: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
  },
  barValue: {
    fontSize: wp(2.5),
    color: COLORS.textTertiary,
  },
  barWrapper: {
    width: '100%',
    height: wp(35),
    justifyContent: 'flex-end',
  },
  bar: {
    width: '100%',
    borderRadius: 4,
    minHeight: 6,
  },
  barLabel: {
    fontSize: wp(2.5),
    color: COLORS.textTertiary,
    marginTop: wp(1),
  },
  exportRow: {
    flexDirection: 'row',
    gap: wp(3),
  },
  exportBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(2),
    backgroundColor: COLORS.white,
    borderRadius: wp(3),
    paddingVertical: wp(3.5),
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  exportText: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
});