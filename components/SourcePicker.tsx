import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import type { SourceType } from '../types';

interface SourcePickerProps {
  selected: SourceType;
  onSelect: (source: SourceType) => void;
  isDark: boolean;
}

const sources: { type: SourceType; label: string; emoji: string }[] = [
  { type: 'course', label: 'Course', emoji: '📚' },
  { type: 'book', label: 'Book', emoji: '📖' },
  { type: 'work', label: 'Work', emoji: '💼' },
  { type: 'other', label: 'Other', emoji: '📝' },
];

export function SourcePicker({ selected, onSelect, isDark }: SourcePickerProps) {
  const styles = createStyles(isDark);

  return (
    <View style={styles.container}>
      {sources.map((source) => (
        <TouchableOpacity
          key={source.type}
          style={[
            styles.option,
            selected === source.type && styles.optionSelected,
          ]}
          onPress={() => onSelect(source.type)}
        >
          <Text style={styles.emoji}>{source.emoji}</Text>
          <Text
            style={[
              styles.label,
              selected === source.type && styles.labelSelected,
            ]}
          >
            {source.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const createStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 12,
    },
    option: {
      flex: 1,
      flexDirection: 'column',
      alignItems: 'center',
      paddingVertical: 10,
      paddingHorizontal: 8,
      borderRadius: 10,
      backgroundColor: isDark ? '#0f0f23' : '#f5f5f7',
      borderWidth: 2,
      borderColor: 'transparent',
    },
    optionSelected: {
      borderColor: '#6366f1',
      backgroundColor: isDark ? '#1a1a3e' : '#eef2ff',
    },
    emoji: {
      fontSize: 18,
      marginBottom: 4,
    },
    label: {
      fontSize: 11,
      fontWeight: '500',
      color: isDark ? '#9ca3af' : '#6b7280',
    },
    labelSelected: {
      color: '#6366f1',
      fontWeight: '600',
    },
  });
