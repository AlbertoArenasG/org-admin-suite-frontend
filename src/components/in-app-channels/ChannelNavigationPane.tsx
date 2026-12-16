'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Archive, Hash, LoaderCircle, Plus, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuthorization } from '@/features/auth';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useAppSelector } from '@/hooks/useAppSelector';
import {
  loadChannels,
  loadMoreChannels,
  loadUnreadCounts,
} from '@/features/in-app-channels/inAppChannelsThunks';
import type { InAppChannel } from '@/features/in-app-channels/types';
import { ChannelFormDialog } from './ChannelFormDialog';

export function ChannelNavigationPane({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslation('inAppChannels');
  const dispatch = useAppDispatch();
  const pathname = usePathname();
  const { hasPermission } = useAuthorization();
  const { lists, listStatus, listPage, listHasMore, listLoadingMore, unreadCounts } =
    useAppSelector((state) => state.inAppChannels);
  const [search, setSearch] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const canViewAll = hasPermission('IN_APP_CHANNELS', 'VIEW_ALL');
  const canViewArchived = hasPermission('IN_APP_CHANNELS', 'VIEW_ARCHIVED');
  const canCreate = hasPermission('IN_APP_CHANNELS', 'CREATE');

  useEffect(() => {
    const requests: Array<{ abort: () => void }> = [
      dispatch(loadChannels('member')),
      dispatch(loadUnreadCounts()),
    ];
    if (canViewAll) requests.push(dispatch(loadChannels('all')));
    if (canViewArchived) requests.push(dispatch(loadChannels('archived')));
    return () => requests.forEach((request) => request.abort());
  }, [dispatch, canViewAll, canViewArchived]);

  const active = useMemo(() => {
    const map = new Map<string, InAppChannel>();
    for (const channel of [...lists.member, ...(canViewAll ? lists.all : [])]) {
      map.set(channel.id, channel);
    }
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [lists.member, lists.all, canViewAll]);
  const term = search.trim().toLocaleLowerCase();
  const matching = (channels: InAppChannel[]) =>
    channels.filter((channel) => channel.name.toLocaleLowerCase().includes(term));
  const archived = canViewArchived ? matching(lists.archived) : [];
  const more = (mode: 'member' | 'all' | 'archived') => {
    if (!listLoadingMore[mode] && listHasMore[mode])
      void dispatch(loadMoreChannels({ mode, page: listPage[mode] + 1 }));
  };

  return (
    <nav aria-label={t('channels')} className="min-w-0 px-1">
      <div className="flex items-center justify-between px-3 pt-3 pb-2">
        <p className="text-xs font-medium tracking-wide text-[var(--dashboard-navigation-section-label-foreground)]">
          {t('channels')}
        </p>
        {canCreate ? (
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            aria-label={t('createChannel')}
            className="dashboard-navigation-item flex size-8 items-center justify-center rounded-lg text-[var(--dashboard-navigation-item-foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
          >
            <Plus className="size-4" />
          </button>
        ) : null}
      </div>
      <label className="mb-3 flex h-9 items-center gap-2 rounded-lg border border-[var(--control-border)] bg-[var(--control-surface)] px-2 text-[var(--control-foreground)]">
        <Search className="size-4 shrink-0" />
        <span className="sr-only">{t('searchChannels')}</span>
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t('searchChannels')}
          className="min-w-0 flex-1 bg-transparent text-sm placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-[var(--ring)]"
        />
      </label>
      {listStatus.member === 'loading' && active.length === 0 ? (
        <p className="px-3 py-3 text-sm text-muted-foreground">
          <LoaderCircle className="mr-2 inline size-4 animate-spin" />
          {t('loading')}
        </p>
      ) : null}
      {listStatus.member === 'failed' ? (
        <button
          type="button"
          onClick={() => dispatch(loadChannels('member'))}
          className="px-3 text-left text-sm text-[var(--destructive)]"
        >
          {t('retryChannels')}
        </button>
      ) : null}
      <ul className="space-y-1">
        {matching(active).map((channel) => (
          <ChannelLink
            key={channel.id}
            channel={channel}
            active={pathname === `/dashboard/channels/${channel.id}`}
            count={unreadCounts[channel.id] ?? 0}
            onNavigate={onNavigate}
          />
        ))}
      </ul>
      {listHasMore.member ? (
        <button
          type="button"
          disabled={listLoadingMore.member}
          onClick={() => more('member')}
          className="mt-2 min-h-9 w-full rounded-lg text-xs text-[var(--dashboard-navigation-item-muted-foreground)] hover:bg-[var(--control-hover-surface)] disabled:opacity-60"
        >
          {t('loadMore')}
        </button>
      ) : null}
      {canViewAll && listHasMore.all ? (
        <button
          type="button"
          disabled={listLoadingMore.all}
          onClick={() => more('all')}
          className="mt-1 min-h-9 w-full rounded-lg text-xs text-[var(--dashboard-navigation-item-muted-foreground)] hover:bg-[var(--control-hover-surface)] disabled:opacity-60"
        >
          {t('loadMoreChannels')}
        </button>
      ) : null}
      {active.length === 0 &&
      listStatus.member === 'succeeded' &&
      (!canViewAll || listStatus.all === 'succeeded') ? (
        <p className="px-3 py-3 text-sm text-[var(--dashboard-navigation-item-muted-foreground)]">
          {t('noChannels')}
        </p>
      ) : null}
      {canViewArchived ? (
        <div className="mt-4 border-t border-[var(--dashboard-navigation-subtree-border)] pt-2">
          <button
            type="button"
            onClick={() => setShowArchived(!showArchived)}
            aria-expanded={showArchived}
            className="dashboard-navigation-item flex min-h-10 w-full items-center gap-2 rounded-lg px-3 text-left text-sm text-[var(--dashboard-navigation-item-foreground)]"
          >
            <Archive className="size-4" />
            <span className="flex-1">{t('archivedChannels')}</span>
          </button>
          {showArchived ? (
            <ul className="mt-1 space-y-1">
              {archived.map((channel) => (
                <ChannelLink
                  key={channel.id}
                  channel={channel}
                  active={pathname === `/dashboard/channels/${channel.id}`}
                  archived
                  onNavigate={onNavigate}
                />
              ))}
            </ul>
          ) : null}
          {showArchived && listHasMore.archived ? (
            <button
              type="button"
              disabled={listLoadingMore.archived}
              onClick={() => more('archived')}
              className="min-h-9 w-full rounded-lg text-xs text-[var(--dashboard-navigation-item-muted-foreground)] hover:bg-[var(--control-hover-surface)] disabled:opacity-60"
            >
              {t('loadMore')}
            </button>
          ) : null}
        </div>
      ) : null}
      <ChannelFormDialog open={createOpen} onOpenChange={setCreateOpen} />
    </nav>
  );
}

function ChannelLink({
  channel,
  count = 0,
  active,
  archived = false,
  onNavigate,
}: {
  channel: InAppChannel;
  count?: number;
  active: boolean;
  archived?: boolean;
  onNavigate?: () => void;
}) {
  const Icon = archived ? Archive : Hash;
  return (
    <li>
      <Link
        href={`/dashboard/channels/${encodeURIComponent(channel.id)}`}
        onClick={onNavigate}
        aria-current={active ? 'page' : undefined}
        className={`dashboard-navigation-item flex min-h-10 min-w-0 items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--dashboard-navigation-item-muted-foreground)] ${active ? 'dashboard-navigation-item--active text-sidebar-accent-foreground' : ''}`}
      >
        <Icon className="size-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">{channel.name}</span>
        {count > 0 ? (
          <span className="rounded-full bg-[var(--sidebar-accent)] px-1.5 text-xs font-semibold tabular-nums text-[var(--sidebar-accent-foreground)]">
            {count > 99 ? '99+' : count}
          </span>
        ) : null}
      </Link>
    </li>
  );
}
