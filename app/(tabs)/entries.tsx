import { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  useColorScheme,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { getEntries } from '../../lib/api';
import type { Entry, SourceType } from '../../types';
import { EntryCard } from '../../components/EntryCard';
import { SourcePicker } from '../../components/SourcePicker';

export default function EntriesScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const router = useRouter();

  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSource, setFilterSource] = useState<SourceType | null>(null);

  const loadEntries = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getEntries({
        sourceType: filterSource || undefined,
      });
      setEntries(data);
    } catch (error) {
      console.log('Could not load entries:', error);
    } finally {
      setLoading(false);
    }
  }, [filterSource]);

  useFocusEffect(
    useCallback(() => {
      loadEntries();
    }, [loadEntries])
  );

  // Filter entries by search query
  const filteredEntries = entries.filter((entry) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      entry.content.toLowerCase().includes(query) ||
      entry.source_name?.toLowerCase().includes(query) ||
      entry.tags?.some((tag) => tag.name.toLowerCase().includes(query))
    );
  });

  const styles = createStyles(isDark);

  return (
    <View style={styles.container}>
      {/* Search */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search entries..."
          placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Filter by source */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[
            styles.filterChip,
            filterSource === null && styles.filterChipActive,
          ]}
          onPress={() => setFilterSource(null)}
        >
          <Text
            style={[
              styles.filterChipText,
              filterSource === null && styles.filterChipTextActive,
            ]}
          >
            All
          </Text>
        </TouchableOpacity>
        {(['course', 'book', 'work', 'other'] as SourceType[]).map((source) => (
          <TouchableOpacity
            key={source}
            style={[
              styles.filterChip,
              filterSource === source && styles.filterChipActive,
            ]}
            onPress={() => setFilterSource(source)}
          >
            <Text
              style={[
                styles.filterChipText,
                filterSource === source && styles.filterChipTextActive,
              ]}
            >
              {source.charAt(0).toUpperCase() + source.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Entries List */}
      <FlatList
        data={filteredEntries}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => router.push(`/entry/${item.id}`)}
            activeOpacity={0.7}
          >
            <EntryCard entry={item} isDark={isDark} />
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              {loading ? 'Loading...' : 'No entries yet. Start capturing your learnings!'}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const createStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDark ? '#0f0f23' : '#f5f5f7',
    },
    searchContainer: {
      padding: 16,
      paddingBottom: 8,
    },
    searchInput: {
      backgroundColor: isDark ? '#1a1a2e' : '#ffffff',
      borderRadius: 12,
      padding: 12,
      fontSize: 14,
      color: isDark ? '#ffffff' : '#1f2937',
    },
    filterContainer: {
      flexDirection: 'row',
      paddingHorizontal: 16,
      paddingBottom: 12,
      gap: 8,
    },
    filterChip: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
      backgroundColor: isDark ? '#1a1a2e' : '#e5e5e5',
    },
    filterChipActive: {
      backgroundColor: '#6366f1',
    },
    filterChipText: {
      fontSize: 12,
      color: isDark ? '#9ca3af' : '#6b7280',
    },
    filterChipTextActive: {
      color: '#ffffff',
      fontWeight: '600',
    },
    listContent: {
      padding: 16,
      paddingTop: 0,
    },
    emptyState: {
      padding: 32,
      alignItems: 'center',
    },
    emptyStateText: {
      fontSize: 14,
      color: isDark ? '#6b7280' : '#9ca3af',
      textAlign: 'center',
    },
  });
