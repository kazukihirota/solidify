import { supabase } from './supabase';
import type { Entry, Tag, CreateEntryInput, SourceType } from '../types';

// ============ ENTRIES ============

export async function createEntry(input: CreateEntryInput): Promise<Entry> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  // Create the entry
  const { data: entry, error: entryError } = await supabase
    .from('entries')
    .insert({
      user_id: user.id,
      content: input.content,
      source_type: input.source_type,
      source_name: input.source_name || null,
      review_count: 0,
    })
    .select()
    .single();

  if (entryError) throw entryError;

  // Handle tags if provided
  if (input.tag_names && input.tag_names.length > 0) {
    for (const tagName of input.tag_names) {
      // Get or create tag
      let { data: tag } = await supabase
        .from('tags')
        .select()
        .eq('user_id', user.id)
        .eq('name', tagName.toLowerCase().trim())
        .single();

      if (!tag) {
        const { data: newTag } = await supabase
          .from('tags')
          .insert({ user_id: user.id, name: tagName.toLowerCase().trim() })
          .select()
          .single();
        tag = newTag;
      }

      if (tag) {
        await supabase
          .from('entry_tags')
          .insert({ entry_id: entry.id, tag_id: tag.id });
      }
    }
  }

  return entry;
}

export async function getEntries(options?: {
  sourceType?: SourceType;
  tagName?: string;
  limit?: number;
  offset?: number;
}): Promise<Entry[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  let query = supabase
    .from('entries')
    .select(`
      *,
      tags:entry_tags(tag:tags(*))
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (options?.sourceType) {
    query = query.eq('source_type', options.sourceType);
  }

  if (options?.limit) {
    query = query.limit(options.limit);
  }

  if (options?.offset) {
    query = query.range(options.offset, options.offset + (options.limit || 20) - 1);
  }

  const { data, error } = await query;
  if (error) throw error;

  // Transform tags from nested structure
  return (data || []).map((entry: any) => ({
    ...entry,
    tags: entry.tags?.map((t: any) => t.tag) || [],
  }));
}

export async function getEntry(id: string): Promise<Entry | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('entries')
    .select(`
      *,
      tags:entry_tags(tag:tags(*))
    `)
    .eq('id', id)
    .eq('user_id', user.id)
    .single();

  if (error) return null;

  return {
    ...data,
    tags: data.tags?.map((t: any) => t.tag) || [],
  };
}

export async function updateEntry(id: string, updates: Partial<Pick<Entry, 'content' | 'source_type' | 'source_name'>>): Promise<Entry> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('entries')
    .update(updates)
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteEntry(id: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase
    .from('entries')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);

  if (error) throw error;
}

export async function markAsReviewed(id: string): Promise<Entry> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  // Get current review count
  const { data: current } = await supabase
    .from('entries')
    .select('review_count')
    .eq('id', id)
    .single();

  const { data, error } = await supabase
    .from('entries')
    .update({
      last_reviewed_at: new Date().toISOString(),
      review_count: (current?.review_count || 0) + 1,
    })
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ============ ENTRIES TO REVISIT (Spaced Repetition) ============

export async function getEntriesToRevisit(limit = 5): Promise<Entry[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  // Get entries where it's time to review based on spaced repetition
  // Formula: next_review = created_at + (2 ^ review_count) days
  const { data, error } = await supabase
    .from('entries')
    .select(`
      *,
      tags:entry_tags(tag:tags(*))
    `)
    .eq('user_id', user.id)
    .order('last_reviewed_at', { ascending: true, nullsFirst: true })
    .limit(limit);

  if (error) throw error;

  const now = new Date();
  
  // Filter entries that are due for review
  const dueEntries = (data || []).filter((entry: any) => {
    const createdAt = new Date(entry.created_at);
    const daysSinceCreation = Math.floor((now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24));
    const reviewInterval = Math.pow(2, entry.review_count); // 1, 2, 4, 8, 16... days
    return daysSinceCreation >= reviewInterval;
  });

  return dueEntries.map((entry: any) => ({
    ...entry,
    tags: entry.tags?.map((t: any) => t.tag) || [],
  }));
}

// ============ THIS WEEK'S ENTRIES ============

export async function getThisWeeksEntries(): Promise<Entry[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay()); // Sunday
  startOfWeek.setHours(0, 0, 0, 0);

  const { data, error } = await supabase
    .from('entries')
    .select(`
      *,
      tags:entry_tags(tag:tags(*))
    `)
    .eq('user_id', user.id)
    .gte('created_at', startOfWeek.toISOString())
    .order('created_at', { ascending: false });

  if (error) throw error;

  return (data || []).map((entry: any) => ({
    ...entry,
    tags: entry.tags?.map((t: any) => t.tag) || [],
  }));
}

// ============ TAGS ============

export async function getTags(): Promise<Tag[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('tags')
    .select()
    .eq('user_id', user.id)
    .order('name');

  if (error) throw error;
  return data || [];
}
