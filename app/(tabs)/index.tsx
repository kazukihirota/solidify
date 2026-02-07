import { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  useColorScheme,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { createEntry, getEntries } from '../../lib/api';
import type { Entry, SourceType } from '../../types';
import { EntryCard } from '../../components/EntryCard';
import { SourcePicker } from '../../components/SourcePicker';

export default function CaptureScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [content, setContent] = useState('');
  const [sourceType, setSourceType] = useState<SourceType>('course');
  const [sourceName, setSourceName] = useState('');
  const [tags, setTags] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [recentEntries, setRecentEntries] = useState<Entry[]>([]);

  const loadRecentEntries = useCallback(async () => {
    try {
      const entries = await getEntries({ limit: 3 });
      setRecentEntries(entries);
    } catch (error) {
      // User might not be logged in yet
      console.log('Could not load entries:', error);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadRecentEntries();
    }, [loadRecentEntries])
  );

  const handleSubmit = async () => {
    if (!content.trim()) {
      Alert.alert('Empty Entry', 'Please write something you learned today.');
      return;
    }

    setIsSubmitting(true);
    try {
      const tagNames = tags
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t.length > 0);

      await createEntry({
        content: content.trim(),
        source_type: sourceType,
        source_name: sourceName.trim() || undefined,
        tag_names: tagNames,
      });

      // Reset form
      setContent('');
      setSourceName('');
      setTags('');
      
      // Refresh recent entries
      loadRecentEntries();
      
      Alert.alert('Saved!', 'Your learning has been captured.');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save entry');
    } finally {
      setIsSubmitting(false);
    }
  };

  const styles = createStyles(isDark);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Main Input */}
        <View style={styles.inputCard}>
          <TextInput
            style={styles.mainInput}
            placeholder="What did you learn today? Explain it in your own words..."
            placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
            multiline
            value={content}
            onChangeText={setContent}
            textAlignVertical="top"
          />

          {/* Source Type Picker */}
          <SourcePicker
            selected={sourceType}
            onSelect={setSourceType}
            isDark={isDark}
          />

          {/* Source Name */}
          <TextInput
            style={styles.secondaryInput}
            placeholder="Source name (e.g., React Course, Clean Code)"
            placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
            value={sourceName}
            onChangeText={setSourceName}
          />

          {/* Tags */}
          <TextInput
            style={styles.secondaryInput}
            placeholder="Tags (comma separated: react, hooks, state)"
            placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
            value={tags}
            onChangeText={setTags}
          />

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={isSubmitting}
          >
            <Text style={styles.submitButtonText}>
              {isSubmitting ? 'Saving...' : 'Solidify This Learning'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Recent Entries */}
        {recentEntries.length > 0 && (
          <View style={styles.recentSection}>
            <Text style={styles.sectionTitle}>Recent Entries</Text>
            {recentEntries.map((entry) => (
              <EntryCard key={entry.id} entry={entry} isDark={isDark} />
            ))}
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const createStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDark ? '#0f0f23' : '#f5f5f7',
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      padding: 16,
      paddingBottom: 32,
    },
    inputCard: {
      backgroundColor: isDark ? '#1a1a2e' : '#ffffff',
      borderRadius: 16,
      padding: 16,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: isDark ? 0.3 : 0.1,
      shadowRadius: 8,
      elevation: 4,
    },
    mainInput: {
      fontSize: 16,
      lineHeight: 24,
      color: isDark ? '#ffffff' : '#1f2937',
      minHeight: 120,
      marginBottom: 16,
    },
    secondaryInput: {
      fontSize: 14,
      color: isDark ? '#ffffff' : '#1f2937',
      backgroundColor: isDark ? '#0f0f23' : '#f5f5f7',
      borderRadius: 8,
      padding: 12,
      marginBottom: 12,
    },
    submitButton: {
      backgroundColor: '#6366f1',
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
      marginTop: 8,
    },
    submitButtonDisabled: {
      opacity: 0.6,
    },
    submitButtonText: {
      color: '#ffffff',
      fontSize: 16,
      fontWeight: '600',
    },
    recentSection: {
      marginTop: 24,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: isDark ? '#ffffff' : '#1f2937',
      marginBottom: 12,
    },
  });
