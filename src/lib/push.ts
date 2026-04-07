const SENT_KEY = 'forgefit_sent_push';

function getSent(): Set<string> {
  try { return new Set(JSON.parse(localStorage.getItem(SENT_KEY) || '[]')); } catch { return new Set(); }
}

function markSent(id: string) {
  const sent = getSent();
  sent.add(id);
  // keep last 200 ids
  const arr = Array.from(sent).slice(-200);
  localStorage.setItem(SENT_KEY, JSON.stringify(arr));
}

export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return null;
  try {
    const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    return reg;
  } catch {
    return null;
  }
}

export async function requestPermission(): Promise<NotificationPermission> {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'denied';
  if (Notification.permission === 'granted') return 'granted';
  return Notification.requestPermission();
}

export function getPermission(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

export async function sendPushNotification(id: string, title: string, body: string): Promise<void> {
  if (typeof window === 'undefined') return;
  if (!('Notification' in window) || Notification.permission !== 'granted') return;

  // deduplicate — never send the same notification id twice
  if (getSent().has(id)) return;
  markSent(id);

  // Try via service worker first (works when app is in background)
  if ('serviceWorker' in navigator) {
    const reg = await navigator.serviceWorker.getRegistration('/');
    if (reg?.active) {
      reg.active.postMessage({ type: 'SHOW_NOTIFICATION', title, body, tag: id });
      return;
    }
  }

  // Fallback: direct Notification API (foreground only)
  new Notification(title, { body, icon: '/icon-192.png', tag: id });
}
