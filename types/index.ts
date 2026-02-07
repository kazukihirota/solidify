export type SourceType = 'course' | 'book' | 'work' | 'other';

export interface Tag {
  id: string;
  user_id: string;
  name: string;
}

export interface Entry {
  id: string;
  user_id: string;
  content: string;
  source_type: SourceType;
  source_name: string | null;
  created_at: string;
  last_reviewed_at: string | null;
  review_count: number;
  tags?: Tag[];
}

export interface EntryTag {
  entry_id: string;
  tag_id: string;
}

export interface Profile {
  id: string;
  created_at: string;
  display_name: string | null;
}

export interface CreateEntryInput {
  content: string;
  source_type: SourceType;
  source_name?: string;
  tag_names?: string[];
}
