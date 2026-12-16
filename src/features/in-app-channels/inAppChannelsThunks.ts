import { createAsyncThunk } from '@reduxjs/toolkit';
import { jsonRequest } from '@/lib/api-client';
import type { RootState } from '@/store';
import type {
  EntryWindow,
  InAppChannel,
  InAppNotification,
  InAppUserOption,
  InAppEventOption,
} from './types';

type StateConfig = { state: RootState };
type ChannelMode = 'member' | 'all' | 'archived';
type Paged = { pagination: { page: number; total: number; per_page: number } };

function token(state: RootState) {
  return state.auth.token;
}

async function allPages<T>(path: string, authToken: string | null, signal: AbortSignal) {
  const items: T[] = [];
  let page = 1;
  while (true) {
    const join = path.includes('?') ? '&' : '?';
    const response = await jsonRequest<T[], Paged>(`${path}${join}page=${page}&limit=100`, {
      token: authToken,
      signal,
    });
    items.push(...response.data);
    const pagination = response.meta?.pagination;
    if (!pagination || items.length >= pagination.total || response.data.length === 0) return items;
    page += 1;
  }
}

export const loadChannels = createAsyncThunk<
  { mode: ChannelMode; items: InAppChannel[]; hasMore: boolean },
  ChannelMode,
  StateConfig
>('inAppChannels/load', async (mode, api) => {
  const suffix = mode === 'member' ? '' : `/${mode === 'all' ? 'all' : 'archived'}`;
  const response = await jsonRequest<InAppChannel[], Paged>(
    `/v1/in-app-channels${suffix}?page=1&limit=50`,
    { token: token(api.getState()), signal: api.signal }
  );
  return {
    mode,
    items: response.data,
    hasMore: response.meta ? response.meta.pagination.total > response.data.length : false,
  };
});

export const loadMoreChannels = createAsyncThunk<
  { mode: ChannelMode; items: InAppChannel[]; page: number; hasMore: boolean },
  { mode: ChannelMode; page: number },
  StateConfig
>('inAppChannels/loadMore', async ({ mode, page }, api) => {
  const suffix = mode === 'member' ? '' : `/${mode === 'all' ? 'all' : 'archived'}`;
  const response = await jsonRequest<InAppChannel[], Paged>(
    `/v1/in-app-channels${suffix}?page=${page}&limit=50`,
    { token: token(api.getState()), signal: api.signal }
  );
  return {
    mode,
    page,
    items: response.data,
    hasMore: response.meta
      ? page * response.meta.pagination.per_page < response.meta.pagination.total
      : false,
  };
});

export const loadUnreadCounts = createAsyncThunk<
  Array<{ channel_id: string; count: number }>,
  void,
  StateConfig
>('inAppChannels/unread', async (_, api) => {
  const response = await jsonRequest<Array<{ channel_id: string; count: number }>>(
    '/v1/in-app-channels/unread-counts',
    { token: token(api.getState()), signal: api.signal }
  );
  return response.data;
});

export const loadEntryWindow = createAsyncThunk<
  { channelId: string; direction: 'initial' | 'older' | 'newer'; window: EntryWindow },
  {
    channelId: string;
    direction?: 'initial' | 'older' | 'newer';
    cursor?: string;
    anchor?: string;
  },
  StateConfig
>('inAppChannels/window', async ({ channelId, direction = 'initial', cursor, anchor }, api) => {
  const query = new URLSearchParams({ limit: '30' });
  if (anchor) query.set('anchor_entry_id', anchor);
  if (cursor && direction === 'older') query.set('older_than', cursor);
  if (cursor && direction === 'newer') query.set('newer_than', cursor);
  const response = await jsonRequest<EntryWindow>(
    `/v1/in-app-channels/${encodeURIComponent(channelId)}/entries/window?${query}`,
    { token: token(api.getState()), signal: api.signal }
  );
  return { channelId, direction, window: response.data };
});

export const acknowledgeChannel = createAsyncThunk<
  { channelId: string; readAt: string },
  string,
  StateConfig
>('inAppChannels/acknowledge', async (channelId, api) => {
  const response = await jsonRequest<{ channel_id: string; read_at: string }>(
    `/v1/in-app-channels/${encodeURIComponent(channelId)}/read`,
    {
      method: 'PATCH',
      token: token(api.getState()),
    }
  );
  return { channelId, readAt: response.data.read_at };
});

export const loadNotifications = createAsyncThunk<
  { page: number; items: InAppNotification[]; hasMore: boolean },
  number | undefined,
  StateConfig
>('inAppChannels/notifications', async (requestedPage, api) => {
  const page = requestedPage ?? 1;
  const response = await jsonRequest<InAppNotification[], Paged>(
    `/v1/in-app-notifications?page=${page}&limit=20`,
    { token: token(api.getState()), signal: api.signal }
  );
  const pagination = response.meta?.pagination;
  return {
    page,
    items: response.data,
    hasMore: pagination ? page * pagination.per_page < pagination.total : false,
  };
});

export const acknowledgeNotification = createAsyncThunk<
  { id: string; readAt: string | null },
  string,
  StateConfig
>('inAppChannels/acknowledgeNotification', async (id, api) => {
  const response = await jsonRequest<{ read_at: string }>(
    `/v1/in-app-notifications/${encodeURIComponent(id)}/read`,
    {
      method: 'PATCH',
      token: token(api.getState()),
    }
  );
  return { id, readAt: response.data?.read_at ?? null };
});

export const loadChannelOptions = createAsyncThunk<
  { users: InAppUserOption[]; events: InAppEventOption[] },
  void,
  StateConfig
>('inAppChannels/options', async (_, api) => {
  const authToken = token(api.getState());
  const [users, events] = await Promise.all([
    allPages<InAppUserOption>('/v1/users/options?is_internal_staff=true', authToken, api.signal),
    jsonRequest<InAppEventOption[]>('/v1/in-app-event-types/options', {
      token: authToken,
      signal: api.signal,
    }),
  ]);
  return { users, events: events.data };
});

export interface ChannelFormPayload {
  name?: string;
  description: string | null;
  event_types: string[];
  member_user_ids: string[];
  notifications_enabled: boolean;
}

export const saveChannel = createAsyncThunk<
  InAppChannel,
  { channelId?: string; payload: ChannelFormPayload },
  StateConfig
>('inAppChannels/save', async ({ channelId, payload }, api) => {
  const response = await jsonRequest<InAppChannel>(
    channelId ? `/v1/in-app-channels/${encodeURIComponent(channelId)}` : '/v1/in-app-channels',
    {
      method: channelId ? 'PATCH' : 'POST',
      token: token(api.getState()),
      body: payload,
    }
  );
  return response.data;
});

export const changeChannelStatus = createAsyncThunk<
  { channelId: string; action: 'archive' | 'reactivate' | 'delete' },
  { channelId: string; action: 'archive' | 'reactivate' | 'delete' },
  StateConfig
>('inAppChannels/status', async ({ channelId, action }, api) => {
  await jsonRequest(
    `/v1/in-app-channels/${encodeURIComponent(channelId)}${action === 'delete' ? '' : `/${action}`}`,
    { method: action === 'delete' ? 'DELETE' : 'POST', token: token(api.getState()) }
  );
  return { channelId, action };
});
