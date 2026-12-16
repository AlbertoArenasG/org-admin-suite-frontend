'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell, LoaderCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useAppSelector } from '@/hooks/useAppSelector';
import {
  acknowledgeNotification,
  loadNotifications,
} from '@/features/in-app-channels/inAppChannelsThunks';

export function NotificationBell() {
  const { t, i18n } = useTranslation('inAppChannels');
  const dispatch = useAppDispatch();
  const { notifications, notificationsStatus, notificationPage, notificationHasMore } =
    useAppSelector((state) => state.inAppChannels);
  const [open, setOpen] = useState(false);
  const unread = notifications.filter((notification) => !notification.read_at).length;

  useEffect(() => {
    if (open || notificationsStatus !== 'idle') return;
    void dispatch(loadNotifications());
  }, [dispatch, notificationsStatus, open]);

  function openChanged(next: boolean) {
    setOpen(next);
    if (next) void dispatch(loadNotifications());
  }

  const locale = i18n.language.startsWith('en') ? 'en' : 'es-MX';

  return (
    <Popover open={open} onOpenChange={openChanged}>
      <PopoverTrigger
        type="button"
        aria-label={t('notifications')}
        className="dashboard-workspace-chrome-control relative inline-flex size-9 items-center justify-center rounded-md text-[var(--workspace-chrome-foreground)] hover:bg-[var(--workspace-chrome-control-hover)] focus-visible:outline-2 focus-visible:outline-[var(--ring)]"
      >
        <Bell className="size-[18px]" />
        {unread > 0 ? (
          <span
            className="absolute right-0 top-0 size-2.5 rounded-full border-2 border-[var(--background)] bg-[var(--primary)]"
            aria-label={t('unreadNotifications', { count: unread })}
          />
        ) : null}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="flex max-h-[min(80dvh,520px)] w-[min(92vw,400px)] flex-col overflow-hidden rounded-xl border-[var(--module-surface-border)] bg-[var(--module-surface)] p-0 text-foreground"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-[var(--module-surface-border)] px-4 py-3">
          <h2 className="text-sm font-semibold">{t('notifications')}</h2>
          {unread > 0 ? (
            <span className="rounded-full bg-[var(--control-hover-surface)] px-2 py-0.5 text-xs tabular-nums">
              {unread}
            </span>
          ) : null}
        </div>
        <div className="min-h-0 overflow-y-auto">
          {notificationsStatus === 'loading' && notificationPage === 0 ? (
            <p className="p-5 text-sm text-muted-foreground">
              <LoaderCircle className="mr-2 inline size-4 animate-spin" />
              {t('loading')}
            </p>
          ) : null}
          {notificationsStatus === 'failed' ? (
            <button
              type="button"
              onClick={() => dispatch(loadNotifications(notificationPage || 1))}
              className="p-4 text-left text-sm text-[var(--destructive)]"
            >
              {t('retryNotifications')}
            </button>
          ) : null}
          {notificationsStatus === 'succeeded' && notifications.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted-foreground">{t('noNotifications')}</p>
          ) : null}
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`border-b border-[var(--module-surface-border)] px-4 py-3 last:border-0 ${notification.read_at ? '' : 'bg-[var(--control-hover-surface)]'}`}
            >
              <div className="flex items-start gap-2">
                <span
                  className={`mt-1.5 size-2 shrink-0 rounded-full ${notification.read_at ? 'bg-transparent' : 'bg-[var(--primary)]'}`}
                />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm leading-5 text-foreground">
                    {notification.entries[0]?.content ?? t('notification')}
                  </p>
                  <time
                    dateTime={notification.created_at}
                    className="mt-1 block text-xs text-muted-foreground"
                  >
                    {new Intl.DateTimeFormat(locale, {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    }).format(new Date(notification.created_at))}
                  </time>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {notification.entries.map((entry) => (
                      <Link
                        key={entry.id}
                        href={`/dashboard/channels/${encodeURIComponent(entry.channel_id)}?entry=${encodeURIComponent(entry.id)}`}
                        onClick={() => {
                          void dispatch(acknowledgeNotification(notification.id));
                          setOpen(false);
                        }}
                        className="inline-flex min-h-7 items-center rounded-md border border-[var(--control-border)] bg-[var(--control-surface)] px-2 text-xs text-[var(--control-foreground)] hover:bg-[var(--control-hover-surface)]"
                      >
                        # {entry.channel_name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
          {notificationHasMore ? (
            <button
              type="button"
              disabled={notificationsStatus === 'loading'}
              onClick={() => dispatch(loadNotifications(notificationPage + 1))}
              className="min-h-10 w-full text-sm font-medium text-[var(--primary)] hover:bg-[var(--control-hover-surface)] disabled:opacity-60"
            >
              {notificationsStatus === 'loading' ? t('loading') : t('loadMore')}
            </button>
          ) : null}
        </div>
      </PopoverContent>
    </Popover>
  );
}
