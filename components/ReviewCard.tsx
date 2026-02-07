import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import type { Entry } from '../types';

interface ReviewCardProps {
  entry: Entry;
  isDark: boolean;
  onMarkReviewed: () => void;
  onPress: () => void;
}

export function ReviewCard({ entry, isDark, onMarkReviewed, onPress }: ReviewCardProps) {
  const styles = createStyles(isDark);

  const daysSinceCreated = Math.floor(
    (Date.now() - new Date(entry.created_at).getTime()) / (1000 * 60 * 60 * 24)
  );

  const sourceEmoji = {
    course: '📚',
    book: '📖',
    work: '💼',
    other: '📝',
  }[entry.source_type];

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.header}>
        <View style={styles.sourceContainer}>
          <Text style={styles.sourceEmoji}>{sourceEmoji}</Text>
          {entry.source_name && (
            <Text style={styles.sourceName} numberOfLines={1}>
              {entry.source_name}
            </Text>
          )}
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {daysSinceCreated === 0 ? 'Today' : `${daysSinceCreated}d ago`}
          </Text>
        </View>
      </View>

      <Text style={styles.content} numberOfLines={3}>
        {entry.content}
      </Text>

      <View style={styles.footer}>
        <Text style={styles.reviewCount}>
          Reviewed {entry.review_count} {entry.review_count === 1 ? 'time' : 'times'}
        </Text>
        <TouchableOpacity
          style={styles.reviewButton}
          onPress={(e) => {
            e.stopPropagation?.();
            onMarkReviewed();
          }}
        >
          <Text style={styles.reviewButtonText}>✓ Mark Reviewed</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const createStyles = (isDark: boolean) =>
  StyleSheet.create({
    card: {
      backgroundColor: isDark ? '#1a1a2e' : '#ffffff',
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      borderLeftWidth: 4,
      borderLeftColor: '#f59e0b', // Amber for "needs attention"
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: isDark ? 0.2 : 0.05,
      shadowRadius: 4,
      elevation: 2,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    sourceContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    sourceEmoji: {
      fontSize: 14,
      marginRight: 6,
    },
    sourceName: {
      fontSize: 13,
      fontWeight: '500',
      color: isDark ? '#e5e5e5' : '#374151',
      flex: 1,
    },
    badge: {
      backgroundColor: '#fef3c7',
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 8,
    },
    badgeText: {
      fontSize: 11,
      color: '#92400e',
      fontWeight: '600',
    },
    content: {
      fontSize: 14,
      lineHeight: 20,
      color: isDark ? '#d1d5db' : '#4b5563',
      marginBottom: 12,
    },
    footer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    reviewCount: {
      fontSize: 12,
      color: isDark ? '#6b7280' : '#9ca3af',
    },
    reviewButton: {
      backgroundColor: '#10b981',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 8,
    },
    reviewButtonText: {
      fontSize: 12,
      fontWeight: '600',
      color: '#ffffff',
    },
  });
