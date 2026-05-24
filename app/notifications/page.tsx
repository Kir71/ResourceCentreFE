'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { mockNotifications, type Notification } from '@/data/notificationsData';
import { Button } from '@/components/ui/button';

type Filter = 'all' | 'unread' | 'approval' | 'update' | 'alert' | 'info' | 'system';

const FILTER_LABELS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread' },
  { key: 'approval', label: 'Approvals' },
  { key: 'update', label: 'Updates' },
  { key: 'alert', label: 'Alerts' },
  { key: 'info', label: 'Info' },
  { key: 'system', label: 'System' },
];

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);
  const [activeFilter, setActiveFilter] = useState<Filter>('all');

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered = notifications.filter((n) => {
    if (activeFilter === 'unread') return !n.read;
    if (activeFilter === 'all') return true;
    return n.category === activeFilter;
  });

  const markAllRead = () =>
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));

  const markRead = (id: number) =>
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );

  const dismiss = (id: number) =>
    setNotifications((prev) => prev.filter((n) => n.id !== id));

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {/* Page header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#dc2626]/10">
            <Bell className="h-5 w-5 text-[#dc2626]" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Notifications</h1>
            <p className="text-sm text-slate-500">
              {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
            </p>
          </div>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={markAllRead} className="gap-1.5 text-xs">
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all as read
          </Button>
        )}
      </div>

      {/* Filter tabs */}
      <div className="mb-4 flex gap-1 overflow-x-auto pb-1">
        {FILTER_LABELS.map(({ key, label }) => {
          const count =
            key === 'all'
              ? notifications.length
              : key === 'unread'
              ? unreadCount
              : notifications.filter((n) => n.category === key).length;
          return (
            <button
              key={key}
              onClick={() => setActiveFilter(key)}
              className={cn(
                'whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium transition-colors',
                activeFilter === key
                  ? 'bg-[#dc2626] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              )}
            >
              {label}
              {count > 0 && (
                <span className={cn('ml-1.5 rounded-full px-1.5 py-0.5 text-[10px]', activeFilter === key ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-500')}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Notification list */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-16 text-slate-400">
          <Bell className="mb-3 h-8 w-8 opacity-30" />
          <p className="text-sm font-medium">No notifications here</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white divide-y divide-[var(--color-border)]">
          {filtered.map((n) => (
            <NotificationRow
              key={n.id}
              notification={n}
              onRead={markRead}
              onDismiss={dismiss}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function NotificationRow({
  notification: n,
  onRead,
  onDismiss,
}: {
  notification: Notification;
  onRead: (id: number) => void;
  onDismiss: (id: number) => void;
}) {
  return (
    <div
      className={cn(
        'group flex items-start gap-4 px-5 py-4 transition-colors hover:bg-slate-50',
        !n.read && 'bg-blue-50/40'
      )}
      onClick={() => !n.read && onRead(n.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && !n.read && onRead(n.id)}
    >
      {/* Icon */}
      <span
        className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-base select-none"
        style={{ backgroundColor: n.iconBg }}
      >
        {n.icon}
      </span>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className={cn('text-sm leading-snug', !n.read ? 'font-semibold text-slate-900' : 'font-normal text-slate-700')}>
            {n.title}
          </p>
          {!n.read && (
            <span className="h-2 w-2 shrink-0 rounded-full bg-blue-500" />
          )}
        </div>
        <p className="mt-0.5 text-sm text-slate-500 leading-relaxed">{n.body}</p>
        <p className="mt-1.5 text-xs text-slate-400">{n.time}</p>
      </div>

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
        {!n.read && (
          <button
            onClick={(e) => { e.stopPropagation(); onRead(n.id); }}
            title="Mark as read"
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <CheckCheck className="h-4 w-4" />
          </button>
        )}
        <button
          onClick={(e) => { e.stopPropagation(); onDismiss(n.id); }}
          title="Dismiss"
          className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-500"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
