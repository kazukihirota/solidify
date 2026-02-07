import { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  useColorScheme,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { getThisWeeksEntries, getEntriesToRevisit, markAsReviewed } from '../../lib/api';
import type { Entry } from '../../types';
import { EntryCard } from '../../components/EntryCard';
import { ReviewCard } from '../../components/ReviewCard';

export default function ReviewScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const router = useRouter();

  const [weekEntries, setWeekEntries] = useState<Entry[]>([]);
  const [revisitEntries, setRevisitEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [week, revisit] = await Promise.all([
        getThisWeeksEntries(),
        getEntriesToRevisit(5),
      ]);
      setWeekEntries(week);
      setRevisitEntries(revisit);
    } catch (error) {
      console.log('Could not load review data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleMarkReviewed = async (id: string) => {
    try {
      await markAsReviewed(id);
      // Remove from revisit list
      setRevisitEntries((prev) => prev.filter((e) => e.id !== id));
    } catch (error) {
      console.log('Failed to mark as reviewed:', error);
    }
  };

  const styles = createStyles(isDark);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          tintColor={isDark ? '#6366f1' : '#6366f1'}
        />
      }
    >
      {/* This Week's Summary */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>This Week</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{weekEntries.length} entries</Text>
          </View>
        </View>

        {weekEntries.length > 0 ? (
          weekEntries.slice(0, 5).map((entry) => (
            <TouchableOpacity
              key={entry.id}
              onPress={() => router.push(`/entry/${entry.id}`)}
              activeOpacity={0.7}
            >
              <EntryCard entry={entry} isDark={isDark} compact />
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              {loading ? 'Loading...' : 'No entries this week yet. Start learning!'}
            </Text>
          </View>
        )}

        {weekEntries.length > 5 && (
          <TouchableOpacity
            style={styles.showMoreButton}
            onPress={() => router.push('/entries')}
          >
            <Text style={styles.showMoreText}>
              View all {weekEntries.length} entries →
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Entries to Revisit */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Time to Review</Text>
          <Text style={styles.sectionSubtitle}>Spaced repetition</Text>
        </View>

        {revisitEntries.length > 0 ? (
          revisitEntries.map((entry) => (
            <ReviewCard
              key={entry.id}
              entry={entry}
              isDark={isDark}
              onMarkReviewed={() => handleMarkReviewed(entry.id)}
              onPress={() => router.push(`/entry/${entry.id}`)}
            />
          ))
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              {loading ? 'Loading...' : 'No entries due for review. Keep learning!'}
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const createStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDark ? '#0f0f23' : '#f5f5f7',
    },
    content: {
      padding: 16,
    },
    section: {
      marginBottom: 24,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    sectionTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: isDark ? '#ffffff' : '#1f2937',
    },
    sectionSubtitle: {
      fontSize: 12,
      color: isDark ? '#6b7280' : '#9ca3af',
    },
    badge: {
      backgroundColor: '#6366f1',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
    },
    badgeText: {
      color: '#ffffff',
      fontSize: 12,
      fontWeight: '600',
    },
    emptyCard: {
      backgroundColor: isDark ? '#1a1a2e' : '#ffffff',
      borderRadius: 12,
      padding: 24,
      alignItems: 'center',
    },
    emptyText: {
      fontSize: 14,
      color: isDark ? '#6b7280' : '#9ca3af',
      textAlign: 'center',
    },
    showMoreButton: {
      marginTop: 12,
      alignItems: 'center',
    },
    showMoreText: {
      color: '#6366f1',
      fontSize: 14,
      fontWeight: '500',
    },
  });
