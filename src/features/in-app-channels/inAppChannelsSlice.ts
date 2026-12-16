import { createSlice } from '@reduxjs/toolkit';
import { logout } from '@/features/auth/authSlice';
import {
  acknowledgeChannel,
  acknowledgeNotification,
  loadChannels,
  loadMoreChannels,
  loadEntryWindow,
  loadNotifications,
  loadUnreadCounts,
  loadChannelOptions,
  saveChannel,
  changeChannelStatus,
} from './inAppChannelsThunks';
import type {
  EntryWindow,
  InAppChannel,
  InAppEntry,
  InAppNotification,
  InAppUserOption,
  InAppEventOption,
} from './types';

interface WindowState extends Omit<EntryWindow, 'entries'> {
  entries: InAppEntry[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  loadingEdge: 'older' | 'newer' | null;
}

interface ChannelsState {
  lists: Record<'member' | 'all' | 'archived', InAppChannel[]>;
  listStatus: Record<'member' | 'all' | 'archived', 'idle' | 'loading' | 'succeeded' | 'failed'>;
  listPage: Record<'member' | 'all' | 'archived', number>;
  listHasMore: Record<'member' | 'all' | 'archived', boolean>;
  listLoadingMore: Record<'member' | 'all' | 'archived', boolean>;
  unreadCounts: Record<string, number>;
  windows: Record<string, WindowState>;
  notifications: InAppNotification[];
  notificationsStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  notificationPage: number;
  notificationHasMore: boolean;
  options: {
    users: InAppUserOption[];
    events: InAppEventOption[];
    status: 'idle' | 'loading' | 'succeeded' | 'failed';
  };
}

const initialState: ChannelsState = {
  lists: { member: [], all: [], archived: [] },
  listStatus: { member: 'idle', all: 'idle', archived: 'idle' },
  listPage: { member: 0, all: 0, archived: 0 },
  listHasMore: { member: false, all: false, archived: false },
  listLoadingMore: { member: false, all: false, archived: false },
  unreadCounts: {},
  windows: {},
  notifications: [],
  notificationsStatus: 'idle',
  notificationPage: 0,
  notificationHasMore: false,
  options: { users: [], events: [], status: 'idle' },
};

const emptyWindow = (): WindowState => ({
  entries: [],
  target_entry_id: null,
  older_cursor: null,
  newer_cursor: null,
  has_older: false,
  has_newer: false,
  status: 'idle',
  error: null,
  loadingEdge: null,
});

function unique(entries: InAppEntry[]) {
  const map = new Map(entries.map((entry) => [entry.id, entry]));
  return [...map.values()].sort(
    (a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id)
  );
}

const slice = createSlice({
  name: 'inAppChannels',
  initialState,
  reducers: {
    clearChannelWindow(state, action: { payload: string }) {
      delete state.windows[action.payload];
    },
  },
  extraReducers(builder) {
    builder
      .addCase(loadChannels.pending, (state, action) => {
        state.listStatus[action.meta.arg] = 'loading';
      })
      .addCase(loadChannels.fulfilled, (state, action) => {
        const { mode, items, hasMore } = action.payload;
        state.lists[mode] = items;
        state.listStatus[mode] = 'succeeded';
        state.listPage[mode] = 1;
        state.listHasMore[mode] = hasMore;
      })
      .addCase(loadChannels.rejected, (state, action) => {
        state.listStatus[action.meta.arg] = action.meta.aborted ? 'idle' : 'failed';
      })
      .addCase(loadMoreChannels.pending, (state, action) => {
        state.listLoadingMore[action.meta.arg.mode] = true;
      })
      .addCase(loadMoreChannels.fulfilled, (state, action) => {
        const { mode, page, items, hasMore } = action.payload;
        state.lists[mode] = [
          ...new Map([...state.lists[mode], ...items].map((item) => [item.id, item])).values(),
        ];
        state.listPage[mode] = page;
        state.listHasMore[mode] = hasMore;
        state.listLoadingMore[mode] = false;
      })
      .addCase(loadMoreChannels.rejected, (state, action) => {
        state.listLoadingMore[action.meta.arg.mode] = false;
      })
      .addCase(loadUnreadCounts.fulfilled, (state, action) => {
        state.unreadCounts = Object.fromEntries(
          action.payload.map(({ channel_id, count }) => [channel_id, count])
        );
      })
      .addCase(acknowledgeChannel.fulfilled, (state, action) => {
        state.unreadCounts[action.payload.channelId] = 0;
        for (const entry of state.windows[action.payload.channelId]?.entries ?? []) {
          entry.read_at = action.payload.readAt;
        }
      })
      .addCase(loadEntryWindow.pending, (state, action) => {
        const { channelId, direction = 'initial' } = action.meta.arg;
        const window = (state.windows[channelId] ??= emptyWindow());
        if (direction === 'initial') {
          window.entries = [];
          window.status = 'loading';
        } else window.loadingEdge = direction;
        window.error = null;
      })
      .addCase(loadEntryWindow.fulfilled, (state, action) => {
        const { channelId, direction, window: result } = action.payload;
        const window = (state.windows[channelId] ??= emptyWindow());
        window.entries = unique(
          direction === 'initial' ? result.entries : [...window.entries, ...result.entries]
        );
        window.target_entry_id = result.target_entry_id ?? window.target_entry_id;
        if (direction !== 'newer') {
          window.older_cursor = result.older_cursor;
          window.has_older = result.has_older;
        }
        if (direction !== 'older') {
          window.newer_cursor = result.newer_cursor;
          window.has_newer = result.has_newer;
        }
        window.loadingEdge = null;
        window.status = 'succeeded';
      })
      .addCase(loadEntryWindow.rejected, (state, action) => {
        const { channelId, direction = 'initial' } = action.meta.arg;
        const window = (state.windows[channelId] ??= emptyWindow());
        window.loadingEdge = null;
        if (!action.meta.aborted) {
          if (direction === 'initial') window.status = 'failed';
          window.error = action.error.message ?? 'Error';
        }
      })
      .addCase(loadNotifications.pending, (state) => {
        state.notificationsStatus = 'loading';
      })
      .addCase(loadNotifications.fulfilled, (state, action) => {
        const { page, items, hasMore } = action.payload;
        const existing = page === 1 ? [] : state.notifications;
        state.notifications = [
          ...new Map([...existing, ...items].map((item) => [item.id, item])).values(),
        ];
        state.notificationPage = page;
        state.notificationHasMore = hasMore;
        state.notificationsStatus = 'succeeded';
      })
      .addCase(loadNotifications.rejected, (state, action) => {
        state.notificationsStatus = action.meta.aborted ? 'idle' : 'failed';
      })
      .addCase(acknowledgeNotification.fulfilled, (state, action) => {
        const notification = state.notifications.find((item) => item.id === action.payload.id);
        if (notification) notification.read_at = action.payload.readAt;
      })
      .addCase(loadChannelOptions.pending, (state) => {
        state.options.status = 'loading';
      })
      .addCase(loadChannelOptions.fulfilled, (state, action) => {
        state.options = { ...action.payload, status: 'succeeded' };
      })
      .addCase(loadChannelOptions.rejected, (state, action) => {
        state.options.status = action.meta.aborted ? 'idle' : 'failed';
      })
      .addCase(saveChannel.fulfilled, (state, action) => {
        const item = action.payload;
        for (const mode of ['member', 'all', 'archived'] as const) {
          const index = state.lists[mode].findIndex((channel) => channel.id === item.id);
          if (index >= 0) state.lists[mode][index] = item;
        }
      })
      .addCase(changeChannelStatus.fulfilled, (state, action) => {
        const id = action.payload.channelId;
        for (const mode of ['member', 'all', 'archived'] as const) {
          state.lists[mode] = state.lists[mode].filter((channel) => channel.id !== id);
        }
      })
      .addCase(logout, () => initialState);
  },
});

export const { clearChannelWindow } = slice.actions;
export default slice.reducer;
