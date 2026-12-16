'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Archive,
  ArrowDown,
  ArrowUp,
  Hash,
  LoaderCircle,
  MoreHorizontal,
  Pencil,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { DashboardPageComposition } from '@/components/dashboard-shell/DashboardPageComposition';
import { DashboardPageContentScroller } from '@/components/dashboard-shell/DashboardPageContentScroller';
import { DashboardContentReveal } from '@/components/dashboard-shell/DashboardContentReveal';
import { DestructiveConfirmationDialog } from '@/components/shared/DestructiveConfirmationDialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useDashboardViewAccess } from '@/components/dashboard-shell/DashboardViewAccessBoundary';
import { useAuthorization } from '@/features/auth';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useAppSelector } from '@/hooks/useAppSelector';
import {
  acknowledgeChannel,
  changeChannelStatus,
  loadChannels,
  loadMoreChannels,
  loadEntryWindow,
  loadUnreadCounts,
  loadNotifications,
} from '@/features/in-app-channels/inAppChannelsThunks';
import { clearChannelWindow } from '@/features/in-app-channels/inAppChannelsSlice';
import type { InAppEntry } from '@/features/in-app-channels/types';
import { BadgeCell } from '@/components/data-table/cells/BadgeCell';
import { ChannelFormDialog } from './ChannelFormDialog';
import { showToast } from '@/components/toast';
import ReactMarkdown from 'react-markdown';
import styles from './ChannelWorkspace.module.css';

export function ChannelWorkspace({ channelId }: { channelId?: string }) {
  const { t, i18n } = useTranslation('inAppChannels');
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const { can } = useDashboardViewAccess();
  const { hasPermission } = useAuthorization();
  const authUserId = useAppSelector((state) => state.auth.user?.id);
  const { lists, listStatus, listPage, listHasMore, listLoadingMore, windows } = useAppSelector(
    (state) => state.inAppChannels
  );
  const channel = useMemo(
    () => [...lists.member, ...lists.all, ...lists.archived].find((item) => item.id === channelId),
    [channelId, lists]
  );
  const window = channelId ? windows[channelId] : undefined;
  const anchor = searchParams.get('entry');
  const viewportRef = useRef<HTMLDivElement>(null);
  const previousHeightRef = useRef<number | null>(null);
  const initialScrollRef = useRef<string | null>(null);
  const highlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [highlightedEntryId, setHighlightedEntryId] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<'archive' | 'reactivate' | 'delete' | null>(
    null
  );
  const [acting, setActing] = useState(false);

  useEffect(() => {
    if (!channelId || channel) return;
    for (const mode of ['member', 'all', 'archived'] as const) {
      if (mode === 'all' && !can('VIEW_ALL')) continue;
      if (mode === 'archived' && !can('VIEW_ARCHIVED')) continue;
      if (listStatus[mode] !== 'succeeded' || !listHasMore[mode] || listLoadingMore[mode]) continue;
      void dispatch(loadMoreChannels({ mode, page: listPage[mode] + 1 }));
      break;
    }
  }, [channelId, channel, can, dispatch, listStatus, listHasMore, listLoadingMore, listPage]);

  useEffect(() => {
    if (!channelId) return;
    previousHeightRef.current = null;
    initialScrollRef.current = null;
    if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    setHighlightedEntryId(null);
    dispatch(clearChannelWindow(channelId));
    const request = dispatch(loadEntryWindow({ channelId, anchor: anchor ?? undefined }));
    return () => request.abort();
  }, [channelId, anchor, dispatch]);

  useEffect(
    () => () => {
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    },
    []
  );

  useEffect(() => {
    if (
      !channelId ||
      !channel ||
      channel.status !== 'ACTIVE' ||
      !channel.members.some((member) => member.user_id === authUserId)
    )
      return;
    void dispatch(acknowledgeChannel(channelId)).then(() => {
      dispatch(loadUnreadCounts());
      dispatch(loadNotifications());
    });
  }, [channelId, channel, authUserId, dispatch]);

  useLayoutEffect(() => {
    if (!viewportRef.current || !window || window.status !== 'succeeded') return;
    const viewport = viewportRef.current;
    if (previousHeightRef.current !== null) {
      viewport.scrollTop += viewport.scrollHeight - previousHeightRef.current;
      previousHeightRef.current = null;
    } else if (initialScrollRef.current !== `${channelId}:${anchor ?? ''}`) {
      if (anchor && window.target_entry_id !== anchor) return;
      const target = anchor ? document.getElementById(`channel-entry-${anchor}`) : null;
      if (target) {
        const targetTop =
          target.getBoundingClientRect().top -
          viewport.getBoundingClientRect().top +
          viewport.scrollTop;
        viewport.scrollTop = targetTop - (viewport.clientHeight - target.clientHeight) / 2;
        target.focus({ preventScroll: true });
        setHighlightedEntryId(anchor);
        if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
        highlightTimerRef.current = setTimeout(() => setHighlightedEntryId(null), 3600);
      } else if (!anchor) {
        viewport.scrollTop = viewport.scrollHeight;
        setHighlightedEntryId(null);
      } else return;
      initialScrollRef.current = `${channelId}:${anchor ?? ''}`;
    }
  }, [channelId, anchor, window]);

  const loadEdge = useCallback(
    (direction: 'older' | 'newer') => {
      if (!channelId || !window || window.loadingEdge) return;
      const cursor = direction === 'older' ? window.older_cursor : window.newer_cursor;
      if (!cursor || !(direction === 'older' ? window.has_older : window.has_newer)) return;
      if (direction === 'older' && viewportRef.current)
        previousHeightRef.current = viewportRef.current.scrollHeight;
      void dispatch(loadEntryWindow({ channelId, direction, cursor }));
    },
    [channelId, window, dispatch]
  );

  const onScroll = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport || !window || window.status !== 'succeeded') return;
    if (viewport.scrollTop < 100 && window.has_older) loadEdge('older');
    else if (
      viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight < 100 &&
      window.has_newer
    )
      loadEdge('newer');
  }, [window, loadEdge]);

  async function confirmAction() {
    if (!pendingAction || !channelId) return;
    setActing(true);
    try {
      await dispatch(changeChannelStatus({ channelId, action: pendingAction })).unwrap();
      await Promise.all([
        dispatch(loadChannels('member')),
        ...(can('VIEW_ALL') ? [dispatch(loadChannels('all'))] : []),
        ...(can('VIEW_ARCHIVED') ? [dispatch(loadChannels('archived'))] : []),
      ]);
      if (pendingAction === 'delete' || (pendingAction === 'archive' && !can('VIEW_ARCHIVED')))
        router.replace('/dashboard/channels');
      showToast({
        type: 'success',
        title: t(
          pendingAction === 'delete'
            ? 'channelDeleted'
            : pendingAction === 'archive'
              ? 'channelArchived'
              : 'channelReactivated'
        ),
        duration: 4000,
      });
      setPendingAction(null);
    } catch (reason) {
      showToast({
        type: 'error',
        title: reason instanceof Error ? reason.message : t('actionError'),
        duration: 5000,
      });
    } finally {
      setActing(false);
    }
  }

  const locale = i18n.language.startsWith('en') ? 'en' : 'es-MX';

  return (
    <DashboardPageComposition>
      <DashboardPageContentScroller padding="none" className="min-h-0">
        <DashboardContentReveal className="flex min-h-0 flex-1 flex-col md:overflow-hidden">
          {!channelId ? (
            <div className="flex min-h-[320px] flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
              <div className="flex size-14 items-center justify-center rounded-2xl border border-[var(--module-surface-border)] bg-[var(--module-surface)]">
                <Hash className="size-6 text-muted-foreground" />
              </div>
              <h1 className="text-lg font-semibold text-foreground">{t('selectChannel')}</h1>
              <p className="max-w-sm text-sm text-muted-foreground">{t('selectChannelHint')}</p>
            </div>
          ) : (
            <>
              <div className="flex min-h-16 shrink-0 items-center gap-3 border-b border-[var(--module-surface-border)] px-4 py-3 sm:px-6">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--module-surface-border)] bg-[var(--module-surface)]">
                  <Hash className="size-5 text-muted-foreground" />
                </div>
                <div className="min-w-0 flex-1">
                  <h1 className="truncate text-base font-semibold text-foreground">
                    {channel?.name ?? t('channel')}
                  </h1>
                  <p className="truncate text-xs text-muted-foreground">
                    {channel?.description || t('channelTimeline')}
                  </p>
                </div>
                {channel?.status === 'ARCHIVED' ? (
                  <span className="hidden items-center gap-1 rounded-full border border-[var(--module-surface-border)] px-2 py-1 text-xs text-muted-foreground sm:flex">
                    <Archive className="size-3" />
                    {t('archived')}
                  </span>
                ) : null}
                {channel && (can('UPDATE') || can('ARCHIVE') || can('DELETE')) ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      type="button"
                      aria-label={t('channelActions')}
                      className="inline-flex size-9 items-center justify-center rounded-lg border border-[var(--control-border)] bg-[var(--control-surface)] text-[var(--control-foreground)] hover:bg-[var(--control-hover-surface)] focus-visible:outline-2 focus-visible:outline-[var(--ring)]"
                    >
                      <MoreHorizontal className="size-5" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44 rounded-xl">
                      {can('UPDATE') && channel.status === 'ACTIVE' ? (
                        <DropdownMenuItem onSelect={() => setEditOpen(true)}>
                          <Pencil className="size-4" />
                          {t('editChannel')}
                        </DropdownMenuItem>
                      ) : null}
                      {can('ARCHIVE') ? (
                        <DropdownMenuItem
                          onSelect={() =>
                            setPendingAction(
                              channel.status === 'ARCHIVED' ? 'reactivate' : 'archive'
                            )
                          }
                        >
                          {channel.status === 'ARCHIVED' ? (
                            <RotateCcw className="size-4" />
                          ) : (
                            <Archive className="size-4" />
                          )}
                          {channel.status === 'ARCHIVED' ? t('reactivate') : t('archive')}
                        </DropdownMenuItem>
                      ) : null}
                      {can('DELETE') ? (
                        <DropdownMenuItem
                          variant="destructive"
                          onSelect={() => setPendingAction('delete')}
                        >
                          <Trash2 className="size-4" />
                          {t('delete')}
                        </DropdownMenuItem>
                      ) : null}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : null}
              </div>
              <div
                ref={viewportRef}
                onScroll={onScroll}
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-6 sm:px-8"
                aria-label={t('channelTimeline')}
              >
                <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
                  {window?.status === 'loading' || !window ? (
                    <div className="flex justify-center py-20 text-sm text-muted-foreground">
                      <LoaderCircle className="mr-2 size-4 animate-spin" />
                      {t('loadingEntries')}
                    </div>
                  ) : null}
                  {window?.status === 'failed' ? (
                    <div
                      role="alert"
                      className="py-20 text-center text-sm text-[var(--destructive)]"
                    >
                      {t('entriesError')}{' '}
                      <button
                        type="button"
                        className="underline"
                        onClick={() =>
                          dispatch(loadEntryWindow({ channelId, anchor: anchor ?? undefined }))
                        }
                      >
                        {t('retry')}
                      </button>
                    </div>
                  ) : null}
                  {window?.status === 'succeeded' && window.entries.length === 0 ? (
                    <div className="py-20 text-center text-sm text-muted-foreground">
                      {t('noEntries')}
                    </div>
                  ) : null}
                  {window?.has_older ? (
                    <EdgeButton
                      direction="older"
                      loading={window.loadingEdge === 'older'}
                      onClick={() => loadEdge('older')}
                      label={t('loadOlder')}
                    />
                  ) : null}
                  {window?.entries.map((entry) => (
                    <EntryCard
                      key={entry.id}
                      entry={entry}
                      selected={entry.id === highlightedEntryId}
                      locale={locale}
                      sourceBase={
                        hasPermission('CUSTOMER_SERVICE_RECORDS', 'READ')
                          ? '/dashboard/customer-service-records'
                          : hasPermission('BILLING_CUSTOMER_SERVICE_RECORDS', 'READ')
                            ? '/dashboard/billing/customer-service-records'
                            : hasPermission('CUSTOMER_SERVICE_RECORDS_CLIENT_ACCESS', 'READ')
                              ? '/dashboard/portal/services'
                              : null
                      }
                    />
                  ))}
                  {window?.has_newer ? (
                    <EdgeButton
                      direction="newer"
                      loading={window.loadingEdge === 'newer'}
                      onClick={() => loadEdge('newer')}
                      label={t('loadNewer')}
                    />
                  ) : null}
                  {window?.error && window.status === 'succeeded' ? (
                    <p role="alert" className="text-center text-xs text-[var(--destructive)]">
                      {t('entriesError')}
                    </p>
                  ) : null}
                </div>
              </div>
            </>
          )}
        </DashboardContentReveal>
      </DashboardPageContentScroller>
      {channel ? (
        <ChannelFormDialog open={editOpen} onOpenChange={setEditOpen} channel={channel} />
      ) : null}
      <DestructiveConfirmationDialog
        open={pendingAction !== null}
        onOpenChange={(open) => {
          if (!open) setPendingAction(null);
        }}
        title={t(pendingAction ?? 'archive')}
        description={t('confirmAction')}
        subject={channel?.name}
        cancelLabel={t('cancel')}
        confirmLabel={t('confirm')}
        isPending={acting}
        onConfirm={confirmAction}
      />
    </DashboardPageComposition>
  );
}

function EdgeButton({
  direction,
  loading,
  onClick,
  label,
}: {
  direction: 'older' | 'newer';
  loading: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      disabled={loading}
      onClick={onClick}
      className="mx-auto flex min-h-9 items-center gap-2 rounded-full border border-[var(--control-border)] bg-[var(--control-surface)] px-4 text-xs text-[var(--control-foreground)] hover:bg-[var(--control-hover-surface)] disabled:opacity-60"
    >
      {loading ? (
        <LoaderCircle className="size-4 animate-spin" />
      ) : direction === 'older' ? (
        <ArrowUp className="size-4" />
      ) : (
        <ArrowDown className="size-4" />
      )}
      {label}
    </button>
  );
}

function EntryCard({
  entry,
  selected,
  locale,
  sourceBase,
}: {
  entry: InAppEntry;
  selected: boolean;
  locale: string;
  sourceBase: string | null;
}) {
  const { t } = useTranslation('inAppChannels');
  const origin = entry.origin as { type?: string; id?: string } | null;
  const sourceHref =
    sourceBase && origin?.type === 'CUSTOMER_SERVICE_RECORD' && origin.id
      ? `${sourceBase}/${encodeURIComponent(origin.id)}`
      : null;
  const followUpStatus = getFollowUpStatus(entry.metadata);
  return (
    <article
      id={`channel-entry-${entry.id}`}
      tabIndex={-1}
      className={`scroll-mt-24 rounded-2xl border p-4 shadow-sm transition-colors sm:p-5 ${selected ? styles.targetedEntry : 'border-[var(--module-surface-border)] bg-[var(--module-surface)]'}`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="font-medium">
          {entry.event_type
            ? t(entry.event_type, { defaultValue: entry.event_type })
            : t('systemEntry')}
        </span>
        <time dateTime={entry.created_at}>
          {new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(
            new Date(entry.created_at)
          )}
        </time>
      </div>
      {followUpStatus ? (
        <div className="mb-3">
          <BadgeCell
            label={followUpStatus.label}
            color={followUpStatus.colorHex}
            variant="subtle"
          />
        </div>
      ) : null}
      <p className="whitespace-pre-wrap break-words text-sm leading-6 text-foreground">
        {entry.content}
      </p>
      {entry.formatted_content ? (
        <div className="mt-3 space-y-2 break-words border-t border-[var(--module-surface-border)] pt-3 text-sm leading-6 text-muted-foreground">
          <ReactMarkdown
            components={{
              p: ({ children }) => <p>{children}</p>,
              strong: ({ children }) => (
                <strong className="font-semibold text-foreground">{children}</strong>
              ),
              code: ({ children }) => (
                <code className="rounded bg-[var(--control-hover-surface)] px-1.5 py-0.5 font-mono text-xs font-semibold text-foreground">
                  {children}
                </code>
              ),
            }}
          >
            {entry.formatted_content}
          </ReactMarkdown>
        </div>
      ) : null}
      {sourceHref ? (
        <Link
          href={sourceHref}
          className="mt-4 inline-flex min-h-9 items-center text-sm font-medium text-[var(--primary)] underline-offset-4 hover:underline"
        >
          {t('viewSource')}
        </Link>
      ) : null}
    </article>
  );
}

function getFollowUpStatus(metadata: Record<string, unknown> | null) {
  const value = metadata?.follow_up_status;
  if (!value || typeof value !== 'object') return null;
  const status = value as Record<string, unknown>;
  if (typeof status.label !== 'string' || !status.label.trim()) return null;
  return {
    label: status.label,
    colorHex:
      typeof status.color_hex === 'string' && /^#[\da-fA-F]{6}$/.test(status.color_hex)
        ? status.color_hex
        : null,
  };
}
