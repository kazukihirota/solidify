import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  useColorScheme,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { getEntry, updateEntry, deleteEntry } from '../../lib/api';
import type { Entry } from '../../types';
import { SourcePicker } from '../../components/SourcePicker';

export default function EntryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [entry, setEntry] = useState<Entry | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  // Edit fields
  const [content, setContent] = useState('');
  const [sourceType, setSourceType] = useState(entry?.source_type || 'course');
  const [sourceName, setSourceName] = useState('');

  useEffect(() => {
    loadEntry();
  }, [id]);

  const loadEntry = async () => {
    if (!id) return;
    try {
      const data = await getEntry(id);
      setEntry(data);
      if (data) {
        setContent(data.content);
        setSourceType(data.source_type);
        setSourceName(data.source_name || '');
      }
    } catch (error) {
      console.log('Failed to load entry:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!entry || !content.trim()) return;
    
    setSaving(true);
    try {
      await updateEntry(entry.id, {
        content: content.trim(),
        source_type: sourceType,
        source_name: sourceName.trim() || null,
      });
      setEditing(false);
      loadEntry();
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Entry',
      'Are you sure you want to delete this entry? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteEntry(entry!.id);
              router.back();
            } catch (error: any) {
              Alert.alert('Error', error.message);
            }
          },
        },
      ]
    );
  };

  const styles = createStyles(isDark);

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!entry) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Entry not found</Text>
      </View>
    );
  }

  const formattedDate = new Date(entry.created_at).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <>
      <Stack.Screen
        options={{
          title: editing ? 'Edit Entry' : 'Entry',
          headerRight: () => (
            <View style={styles.headerButtons}>
              {editing ? (
                <>
                  <TouchableOpacity onPress={() => setEditing(false)}>
                    <Text style={styles.cancelButton}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={handleSave} disabled={saving}>
                    <Text style={styles.saveButton}>
                      {saving ? 'Saving...' : 'Save'}
                    </Text>
                  </TouchableOpacity>
                </>
              ) : (
                <TouchableOpacity onPress={() => setEditing(true)}>
                  <Text style={styles.editButton}>Edit</Text>
                </TouchableOpacity>
              )}
            </View>
          ),
        }}
      />
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {/* Date */}
        <Text style={styles.date}>{formattedDate}</Text>

        {editing ? (
          <>
            {/* Edit Mode */}
            <View style={styles.editCard}>
              <SourcePicker
                selected={sourceType}
                onSelect={setSourceType}
                isDark={isDark}
              />

              <TextInput
                style={styles.sourceInput}
                placeholder="Source name"
                placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
                value={sourceName}
                onChangeText={setSourceName}
              />

              <TextInput
                style={styles.contentInput}
                multiline
                value={content}
                onChangeText={setContent}
                textAlignVertical="top"
              />
            </View>

            <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
              <Text style={styles.deleteButtonText}>Delete Entry</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            {/* View Mode */}
            <View style={styles.metaRow}>
              <View style={styles.sourceTag}>
                <Text style={styles.sourceEmoji}>
                  {{ course: '📚', book: '📖', work: '💼', other: '📝' }[entry.source_type]}
                </Text>
                <Text style={styles.sourceText}>
                  {entry.source_type.charAt(0).toUpperCase() + entry.source_type.slice(1)}
                </Text>
              </View>
              {entry.source_name && (
                <Text style={styles.sourceName}>{entry.source_name}</Text>
              )}
            </View>

            <Text style={styles.contentText}>{entry.content}</Text>

            {entry.tags && entry.tags.length > 0 && (
              <View style={styles.tagsContainer}>
                {entry.tags.map((tag) => (
                  <View key={tag.id} style={styles.tag}>
                    <Text style={styles.tagText}>#{tag.name}</Text>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.statsRow}>
              <Text style={styles.statsText}>
                Reviewed {entry.review_count} {entry.review_count === 1 ? 'time' : 'times'}
              </Text>
              {entry.last_reviewed_at && (
                <Text style={styles.statsText}>
                  Last: {new Date(entry.last_reviewed_at).toLocaleDateString()}
                </Text>
              )}
            </View>
          </>
        )}
      </ScrollView>
    </>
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
    loadingText: {
      textAlign: 'center',
      marginTop: 40,
      color: isDark ? '#6b7280' : '#9ca3af',
    },
    headerButtons: {
      flexDirection: 'row',
      gap: 16,
    },
    editButton: {
      color: '#6366f1',
      fontSize: 16,
      fontWeight: '500',
    },
    cancelButton: {
      color: isDark ? '#9ca3af' : '#6b7280',
      fontSize: 16,
    },
    saveButton: {
      color: '#6366f1',
      fontSize: 16,
      fontWeight: '600',
    },
    date: {
      fontSize: 14,
      color: isDark ? '#6b7280' : '#9ca3af',
      marginBottom: 16,
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 16,
      gap: 8,
    },
    sourceTag: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: isDark ? '#1a1a2e' : '#ffffff',
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 8,
    },
    sourceEmoji: {
      fontSize: 14,
      marginRight: 4,
    },
    sourceText: {
      fontSize: 13,
      fontWeight: '500',
      color: '#6366f1',
    },
    sourceName: {
      fontSize: 14,
      color: isDark ? '#e5e5e5' : '#374151',
      fontWeight: '500',
    },
    contentText: {
      fontSize: 16,
      lineHeight: 26,
      color: isDark ? '#e5e5e5' : '#1f2937',
    },
    tagsContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginTop: 20,
      gap: 8,
    },
    tag: {
      backgroundColor: isDark ? '#1a1a2e' : '#eef2ff',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
    },
    tagText: {
      fontSize: 13,
      color: '#6366f1',
    },
    statsRow: {
      marginTop: 24,
      paddingTop: 16,
      borderTopWidth: 1,
      borderTopColor: isDark ? '#1a1a2e' : '#e5e5e5',
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    statsText: {
      fontSize: 12,
      color: isDark ? '#6b7280' : '#9ca3af',
    },
    editCard: {
      backgroundColor: isDark ? '#1a1a2e' : '#ffffff',
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
    },
    sourceInput: {
      backgroundColor: isDark ? '#0f0f23' : '#f5f5f7',
      borderRadius: 8,
      padding: 12,
      fontSize: 14,
      color: isDark ? '#ffffff' : '#1f2937',
      marginBottom: 12,
    },
    contentInput: {
      fontSize: 16,
      lineHeight: 24,
      color: isDark ? '#ffffff' : '#1f2937',
      minHeight: 200,
    },
    deleteButton: {
      backgroundColor: isDark ? '#1a1a2e' : '#ffffff',
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
    },
    deleteButtonText: {
      color: '#ef4444',
      fontSize: 14,
      fontWeight: '500',
    },
  });
