"use client";

import { useEffect, useRef, useState } from 'react';
import { useNotifications, type AppNotification } from '@/lib/notifications';
import { requestPermission, getPermission } from '@/lib/push';

const TYPE_COLOR: Record<AppNotification['type'], string> = {
  pr:        'var(--neon)',
  streak:    'var(--orange)',
  calories:  '#4ade80',
  challenge: '#8090ff',
  warning:   '#ff5050',
  info:      'var(--muted)',
};

function timeAgo(ts: number) {
  const diff = Math.floor((Date.now() - ts) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function NotificationCenter() {
  const { notifs, unread, markAllRead, dismiss, clearAll } = useNotifications();
  const [open, setOpen] = useState(false);
  const [permission, setPermission] = useState<string>('default');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPermission(getPermission());
  }, []);

  const handleEnable = async () => {
    const result = await requestPermission();
    setPermission(result);
  };

  // close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const toggle = () => {
    if (!open) markAllRead();
    setOpen(o => !o);
  };

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      {/* Prompt pill — shown when panel is closed and permission not yet granted */}
      {!open && permission === 'default' && (
        <button
          onClick={handleEnable}
          style={{
            position: 'absolute', top: '50%', right: '46px',
            transform: 'translateY(-50%)',
            background: 'rgba(198,241,53,.12)',
            border: '1px solid rgba(198,241,53,.3)',
            borderRadius: '20px',
            padding: '4px 12px',
            fontFamily: 'var(--font-ui)', fontWeight: 700,
            fontSize: '10px', letterSpacing: '1px', textTransform: 'uppercase',
            color: 'var(--neon)',
            whiteSpace: 'nowrap',
            cursor: 'pointer',
            transition: 'all .2s',
            animation: 'pillPulse 2.5s ease-in-out infinite',
          }}
        >
          Enable alerts
        </button>
      )}
      {/* Bell button */}
      <button
        onClick={toggle}
        aria-label="Notifications"
        style={{
          position: 'relative',
          background: open ? 'rgba(198,241,53,.1)' : 'transparent',
          border: `1px solid ${open ? 'rgba(198,241,53,.3)' : 'var(--border)'}`,
          borderRadius: '6px',
          width: '38px', height: '38px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: open ? 'var(--neon)' : 'var(--muted)',
          fontSize: '16px',
          transition: 'all .2s',
          cursor: 'pointer',
        }}
      >
        🔔
        {unread > 0 && (
          <span style={{
            position: 'absolute', top: '-5px', right: '-5px',
            background: '#ff5050',
            color: '#fff',
            fontFamily: 'var(--font-ui)',
            fontWeight: 700,
            fontSize: '10px',
            lineHeight: 1,
            minWidth: '18px', height: '18px',
            borderRadius: '9px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '0 4px',
            border: '2px solid var(--black)',
          }}>
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {/* Dropdown panel */}
      {open && (
        <div
          data-notif-panel
          style={{
          position: 'absolute', top: 'calc(100% + 10px)', right: 0,
          width: '340px',
          background: 'var(--card)',
          border: '1px solid var(--border)',
          borderRadius: '10px',
          boxShadow: '0 24px 60px rgba(0,0,0,.7)',
          zIndex: 2000,
          animation: 'modalIn .2s var(--ease-out) both',
          overflow: 'hidden',
        }}>
          {/* Header */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '16px 18px',
            borderBottom: '1px solid var(--border)',
          }}>
            <div style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: '14px', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Notifications
              {notifs.length > 0 && (
                <span style={{ marginLeft: '8px', fontFamily: 'var(--font-ui)', fontSize: '11px', color: 'var(--muted)', fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>
                  {notifs.length}
                </span>
              )}
            </div>
            {notifs.length > 0 && (
              <button
                onClick={clearAll}
                style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--muted)', background: 'none', transition: 'color .2s' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#ff5050')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--muted)')}
              >
                Clear all
              </button>
            )}
          </div>

          {/* Permission banner */}
          {permission !== 'granted' && permission !== 'unsupported' && (
            <div style={{
              padding: '14px 18px',
              borderBottom: '1px solid var(--border)',
              background: 'rgba(198,241,53,.04)',
              display: 'flex', alignItems: 'center', gap: '12px',
            }}>
              <span style={{ fontSize: '20px', flexShrink: 0 }}>📲</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--white)', marginBottom: '2px' }}>
                  {permission === 'denied' ? 'Notifications blocked' : 'Enable device notifications'}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--muted)', lineHeight: 1.4 }}>
                  {permission === 'denied'
                    ? 'Unblock in your browser site settings to receive alerts.'
                    : 'Get PRs, streak alerts & reminders on your device.'}
                </div>
              </div>
              {permission !== 'denied' && (
                <button
                  onClick={handleEnable}
                  style={{
                    background: 'var(--neon)', color: 'var(--black)',
                    fontFamily: 'var(--font-ui)', fontWeight: 700,
                    fontSize: '11px', letterSpacing: '1px', textTransform: 'uppercase',
                    padding: '7px 14px', borderRadius: '4px',
                    flexShrink: 0, transition: 'background .2s',
                    whiteSpace: 'nowrap',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--white)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'var(--neon)')}
                >
                  Enable
                </button>
              )}
            </div>
          )}

          {/* List */}
          <div style={{ maxHeight: '420px', overflowY: 'auto' }}>
            {notifs.length === 0 ? (
              <div style={{ padding: '40px 20px', textAlign: 'center' }}>
                <div style={{ fontSize: '36px', marginBottom: '10px', opacity: .4 }}>🔔</div>
                <div style={{ fontFamily: 'var(--font-ui)', fontSize: '13px', letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--muted)' }}>All caught up!</div>
              </div>
            ) : (
              notifs.map(n => (
                <div
                  key={n.id}
                  style={{
                    display: 'flex', gap: '12px', alignItems: 'flex-start',
                    padding: '14px 18px',
                    borderBottom: '1px solid rgba(255,255,255,.04)',
                    background: n.read ? 'transparent' : 'rgba(255,255,255,.02)',
                    transition: 'background .2s',
                  }}
                >
                  {/* Accent bar */}
                  <div style={{ width: '3px', borderRadius: '2px', background: TYPE_COLOR[n.type], alignSelf: 'stretch', flexShrink: 0 }} />

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: '3px', color: 'var(--white)' }}>
                      {n.title}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--muted)', lineHeight: 1.5 }}>{n.body}</div>
                    <div style={{ fontFamily: 'var(--font-ui)', fontSize: '10px', letterSpacing: '1px', color: 'var(--muted)', opacity: .5, marginTop: '6px', textTransform: 'uppercase' }}>
                      {timeAgo(n.time)}
                    </div>
                  </div>

                  <button
                    onClick={() => dismiss(n.id)}
                    style={{ background: 'none', color: 'var(--muted)', fontSize: '14px', padding: '2px 4px', borderRadius: '3px', flexShrink: 0, transition: 'color .2s' }}
                    onMouseEnter={e => (e.currentTarget.style.color = '#ff5050')}
                    onMouseLeave={e => (e.currentTarget.style.color = 'var(--muted)')}
                  >✕</button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
