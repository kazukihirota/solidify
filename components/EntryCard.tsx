import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import type { Entry } from '../types';

interface EntryCardProps {
  entry: Entry;
  isDark: boolean;
  compact?: boolean;
}

export function EntryCard({ entry, isDark, compact }: EntryCardProps) {
  const styles = createStyles(isDark, compact);

  const formattedDate = new Date(entry.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  const sourceEmoji = {
    course: '📚',
    book: '📖',
    work: '💼',
    other: '📝',
  }[entry.source_type];

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.sourceContainer}>
          <Text style={styles.sourceEmoji}>{sourceEmoji}</Text>
          <Text style={styles.sourceType}>
            {entry.source_type.charAt(0).toUpperCase() + entry.source_type.slice(1)}
          </Text>
          {entry.source_name && (
            <Text style={styles.sourceName} numberOfLines={1}>
              • {entry.source_name}
            </Text>
          )}
        </View>
        <Text style={styles.date}>{formattedDate}</Text>
      </View>

      <Text style={styles.content} numberOfLines={compact ? 2 : 4}>
        {entry.content}
      </Text>

      {entry.tags && entry.tags.length > 0 && (
        <View style={styles.tagsContainer}>
          {entry.tags.slice(0, 3).map((tag) => (
            <View key={tag.id} style={styles.tag}>
              <Text style={styles.tagText}>#{tag.name}</Text>
            </View>
          ))}
          {entry.tags.length > 3 && (
            <Text style={styles.moreTagsText}>+{entry.tags.length - 3}</Text>
          )}
        </View>
      )}
    </View>
  );
}

const createStyles = (isDark: boolean, compact?: boolean) =>
  StyleSheet.create({
    card: {
      backgroundColor: isDark ? '#1a1a2e' : '#ffffff',
      borderRadius: 12,
      padding: compact ? 12 : 16,
      marginBottom: 12,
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
    sourceType: {
      fontSize: 12,
      fontWeight: '600',
      color: '#6366f1',
    },
    sourceName: {
      fontSize: 12,
      color: isDark ? '#6b7280' : '#9ca3af',
      marginLeft: 4,
      flex: 1,
    },
    date: {
      fontSize: 12,
      color: isDark ? '#6b7280' : '#9ca3af',
    },
    content: {
      fontSize: 14,
      lineHeight: 20,
      color: isDark ? '#e5e5e5' : '#374151',
    },
    tagsContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginTop: 10,
      gap: 6,
    },
    tag: {
      backgroundColor: isDark ? '#2d2d4a' : '#f3f4f6',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
    },
    tagText: {
      fontSize: 11,
      color: isDark ? '#a5b4fc' : '#6366f1',
    },
    moreTagsText: {
      fontSize: 11,
      color: isDark ? '#6b7280' : '#9ca3af',
      alignSelf: 'center',
    },
  });
