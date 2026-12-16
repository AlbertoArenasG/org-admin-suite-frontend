'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { DashboardButton } from '@/components/controls/dashboard-button/DashboardButton';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useAppSelector } from '@/hooks/useAppSelector';
import {
  loadChannelOptions,
  loadChannels,
  saveChannel,
} from '@/features/in-app-channels/inAppChannelsThunks';
import { useAuthorization } from '@/features/auth';
import { showToast } from '@/components/toast';
import type { InAppChannel } from '@/features/in-app-channels/types';

const checkboxClassName = 'size-4 shrink-0 accent-[var(--primary)]';

export function ChannelFormDialog({
  open,
  onOpenChange,
  channel,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  channel?: InAppChannel;
}) {
  const { t } = useTranslation('inAppChannels');
  const dispatch = useAppDispatch();
  const { hasPermission } = useAuthorization();
  const currentUserId = useAppSelector((state) => state.auth.user?.id);
  const options = useAppSelector((state) => state.inAppChannels.options);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [events, setEvents] = useState<string[]>([]);
  const [members, setMembers] = useState<string[]>([]);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setName(channel?.name ?? '');
    setDescription(channel?.description ?? '');
    setEvents(channel?.event_types ?? []);
    setMembers(channel?.members.map((member) => member.user_id) ?? []);
    setNotificationsEnabled(channel?.notifications_enabled ?? false);
    setSearch('');
    setError('');
  }, [open, channel]);

  useEffect(() => {
    if (open && options.status === 'idle') void dispatch(loadChannelOptions());
  }, [open, options.status, dispatch]);

  const users = useMemo(
    () =>
      options.users.filter((user) =>
        `${user.full_name} ${user.email}`.toLocaleLowerCase().includes(search.toLocaleLowerCase())
      ),
    [options.users, search]
  );
  const canAddSelf = Boolean(
    currentUserId && options.users.some((user) => user.id === currentUserId)
  );

  const toggle = (list: string[], value: string, setter: (items: string[]) => void) =>
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      await dispatch(
        saveChannel({
          channelId: channel?.id,
          payload: {
            ...(channel ? {} : { name: name.trim() }),
            description: description.trim() || null,
            event_types: events,
            member_user_ids: members,
            notifications_enabled: notificationsEnabled,
          },
        })
      ).unwrap();
      await Promise.all([
        dispatch(loadChannels('member')),
        ...(hasPermission('IN_APP_CHANNELS', 'VIEW_ALL') ? [dispatch(loadChannels('all'))] : []),
        ...(hasPermission('IN_APP_CHANNELS', 'VIEW_ARCHIVED')
          ? [dispatch(loadChannels('archived'))]
          : []),
      ]);
      onOpenChange(false);
      showToast({
        type: 'success',
        title: channel ? t('channelUpdated') : t('channelCreated'),
        duration: 4000,
      });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('saveError'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[min(85dvh,760px)] max-w-xl flex-col overflow-hidden border-[var(--module-surface-border)] bg-[var(--module-surface)] text-[var(--foreground)]">
        <DialogHeader>
          <DialogTitle>{channel ? t('editChannel') : t('createChannel')}</DialogTitle>
          <DialogDescription>{t('channelFormHint')}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex min-h-0 flex-col gap-4">
          <div className="-mx-1 min-h-0 space-y-4 overflow-y-auto px-1 py-1">
            <label className="block text-sm font-medium">
              {t('name')}
              <input
                required
                maxLength={160}
                disabled={Boolean(channel)}
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="mt-1 block h-10 w-full rounded-lg border border-[var(--control-border)] bg-[var(--control-surface)] px-3 text-[var(--control-foreground)] focus-visible:outline-2 focus-visible:outline-[var(--ring)] disabled:opacity-60"
              />
            </label>
            {channel ? <p className="text-xs text-muted-foreground">{t('nameImmutable')}</p> : null}
            <label className="block text-sm font-medium">
              {t('description')}
              <textarea
                maxLength={1000}
                rows={2}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                className="mt-1 block w-full resize-y rounded-lg border border-[var(--control-border)] bg-[var(--control-surface)] p-3 text-[var(--control-foreground)] focus-visible:outline-2 focus-visible:outline-[var(--ring)]"
              />
            </label>
            <fieldset className="space-y-2 border-t border-[var(--module-surface-border)] pt-4">
              <legend className="text-sm font-semibold">{t('eventTypes')}</legend>
              <p className="text-xs text-muted-foreground">{t('eventTypesHint')}</p>
              {options.events.map((option) => (
                <label key={option.code} className="flex min-h-9 items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    checked={events.includes(option.code)}
                    onChange={() => toggle(events, option.code, setEvents)}
                    className={checkboxClassName}
                  />
                  {t(option.code, { defaultValue: option.code })}
                </label>
              ))}
            </fieldset>
            <fieldset className="space-y-2 border-t border-[var(--module-surface-border)] pt-4">
              <legend className="text-sm font-semibold">{t('members')}</legend>
              <p className="text-xs text-muted-foreground">{t('membersHint')}</p>
              {canAddSelf && currentUserId ? (
                <label className="flex min-h-10 items-center gap-3 rounded-lg border border-[var(--module-surface-border)] bg-[var(--control-surface)] px-3 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={members.includes(currentUserId)}
                    onChange={() => toggle(members, currentUserId, setMembers)}
                    className={checkboxClassName}
                  />
                  {t('addMyselfAsMember')}
                </label>
              ) : null}
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t('searchUsers')}
                className="h-9 w-full rounded-lg border border-[var(--control-border)] bg-[var(--control-surface)] px-3 text-sm"
              />
              <div className="max-h-40 space-y-1 overflow-y-auto">
                {users.map((user) => (
                  <label
                    key={user.id}
                    className="flex min-h-10 items-center gap-3 rounded-lg px-2 text-sm hover:bg-[var(--control-hover-surface)]"
                  >
                    <input
                      type="checkbox"
                      checked={members.includes(user.id)}
                      onChange={() => toggle(members, user.id, setMembers)}
                      className={checkboxClassName}
                    />{' '}
                    <span className="min-w-0 truncate">{user.full_name || user.email}</span>
                  </label>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                {t('selectedMembers', { count: members.length })}
              </p>
            </fieldset>
            <label className="flex items-center gap-3 border-t border-[var(--module-surface-border)] pt-4 text-sm">
              <input
                type="checkbox"
                checked={notificationsEnabled}
                onChange={(event) => setNotificationsEnabled(event.target.checked)}
                className={checkboxClassName}
              />
              {t('notificationsEnabled')}
            </label>
            {options.status === 'loading' ? (
              <p className="text-sm text-muted-foreground">{t('loadingOptions')}</p>
            ) : null}
            {options.status === 'failed' ? (
              <button
                type="button"
                onClick={() => dispatch(loadChannelOptions())}
                className="text-sm text-[var(--destructive)]"
              >
                {t('retryOptions')}
              </button>
            ) : null}
            {error ? (
              <p role="alert" className="text-sm text-[var(--destructive)]">
                {error}
              </p>
            ) : null}
          </div>
          <DialogFooter className="shrink-0 border-t border-[var(--module-surface-border)] pt-4">
            <DashboardButton type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t('cancel')}
            </DashboardButton>
            <DashboardButton
              type="submit"
              disabled={saving || options.status !== 'succeeded' || !name.trim()}
            >
              {saving ? t('saving') : t('save')}
            </DashboardButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
