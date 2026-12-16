export interface InAppChannel {
  id: string;
  name: string;
  description: string | null;
  event_types: string[];
  notifications_enabled: boolean;
  status: 'ACTIVE' | 'ARCHIVED' | 'DELETED';
  members: Array<{ user_id: string; visible_from: string }>;
  created_at: string;
  updated_at: string;
}

export interface InAppEntry {
  id: string;
  channel_id: string;
  occurrence_id: string;
  content: string;
  formatted_content: string | null;
  event_type: string | null;
  actor_user_id: string | null;
  author_user_id: string | null;
  origin: unknown;
  metadata: Record<string, unknown> | null;
  created_at: string;
  read_at: string | null;
}

export interface EntryWindow {
  entries: InAppEntry[];
  target_entry_id: string | null;
  older_cursor: string | null;
  newer_cursor: string | null;
  has_older: boolean;
  has_newer: boolean;
}

export interface InAppNotification {
  id: string;
  occurrence_id: string;
  read_at: string | null;
  created_at: string;
  entries: Array<InAppEntry & { channel_name: string }>;
}

export interface InAppUserOption {
  id: string;
  full_name: string;
  email: string;
}

export interface InAppEventOption {
  code: string;
  name_key: string;
}
